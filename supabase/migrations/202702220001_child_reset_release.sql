-- Release a password-reset claim that never finished.
--
-- A managed child's reset is two steps: a guardian claims it, the Auth provider
-- change happens outside the database, then the reset is marked finished. If the
-- provider call fails after the claim, or the browser is closed between the two
-- steps, the row stays 'claimed'. While any row for that child is 'claimed' the
-- database treats the child as mid-credential-change: the child cannot sign in
-- and use their data, the guardian cannot withdraw consent, the guardian cannot
-- unlink, and no new reset can be claimed, because the one-pending index blocks
-- a second row. Nothing in the schema could clear it. That is a permanent lock
-- on a paying family, reachable by an ordinary timeout.
--
-- Releasing does not pretend the reset succeeded. The row is marked abandoned,
-- which is a distinct state from 'completed', so "the reset finished" stays
-- answerable. The credential_not_before watermark moves forward to the release
-- time, so any session minted during the failed attempt is still dead, and that
-- behaviour is unchanged.
--
-- The guardian who claimed it can release it once it is older than the grace
-- window. The window exists so a genuine reset in flight is not cancelled by an
-- impatient retry on a second tab.
begin;

-- 'claimed' and 'completed' keep their meaning. 'abandoned' means the guardian
-- gave up on a claim that never finished; it is never treated as a completed
-- credential change.
alter table academy_private.child_account_password_requests
  drop constraint child_account_password_requests_state_check;
alter table academy_private.child_account_password_requests
  add constraint child_account_password_requests_state_check
  check(state in ('claimed','completed','abandoned'));
alter table academy_private.child_account_password_requests
  add column released_at timestamptz;

-- A released claim is history. Recording the release time once is enough, and a
-- released row must never be moved back to 'claimed' or on to 'completed'.
create function academy_private.child_account_request_release_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.state = 'abandoned' then raise exception 'Immutable'; end if;
  if new.released_at is not null and new.state <> 'abandoned' then raise exception 'Immutable'; end if;
  return new;
end $$;
revoke all on function academy_private.child_account_request_release_guard() from public, anon, authenticated, service_role;
create trigger child_account_request_release_guard before update on academy_private.child_account_password_requests
  for each row execute function academy_private.child_account_request_release_guard();

create function public.child_account_release_reset(p_request uuid, p_parent uuid, p_child uuid)
returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
  item academy_private.child_account_password_requests%rowtype;
  grace constant interval := interval '15 minutes';
  released timestamptz := clock_timestamp();
begin
  if actor is null or p_request is null or p_parent is null or p_child is null then raise exception 'Unavailable'; end if;
  -- A guardian can only release their own claim. An operator's claim is not
  -- theirs to cancel.
  if actor <> p_parent then raise exception 'Unavailable'; end if;

  perform academy_private.lock_parent_student_pair(p_parent, p_child);
  perform academy_private.child_lock_parent(p_parent);

  select * into item from academy_private.child_account_password_requests
    where request_id = p_request and parent_id = p_parent and child_id = p_child
    for update;
  if not found then raise exception 'Unavailable'; end if;

  -- Releasing twice is a no-op that reports the original release time, so a
  -- retried click cannot fail and cannot move the watermark again.
  if item.state = 'abandoned' then return item.released_at; end if;
  if item.state <> 'claimed' then raise exception 'Unavailable'; end if;
  if item.created_at > statement_timestamp() - grace then raise exception 'Too soon'; end if;

  update academy_private.child_account_password_requests
    set state = 'abandoned', released_at = released
    where request_id = p_request;
  -- Sessions from the failed attempt must not survive the release either.
  update academy_private.managed_child_accounts
    set credential_not_before = released
    where child_id = p_child;
  return released;
end $$;
revoke all on function public.child_account_release_reset(uuid,uuid,uuid) from public, anon;
grant execute on function public.child_account_release_reset(uuid,uuid,uuid) to authenticated;

-- The guardian needs to see the claim before deciding to release it. This is the
-- only place the wait state is visible, and it stays scoped to their own claims.
create function public.child_account_pending_reset(p_child uuid)
returns table(request_id uuid, created_at timestamptz, releasable_after timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
begin
  if actor is null or p_child is null then raise exception 'Unavailable'; end if;
  if not exists(select 1 from public.parent_students where parent_id = actor and student_id = p_child) then
    raise exception 'Unavailable';
  end if;
  return query
    select r.request_id, r.created_at, r.created_at + interval '15 minutes'
    from academy_private.child_account_password_requests r
    where r.child_id = p_child and r.parent_id = actor and r.state = 'claimed'
    order by r.created_at;
end $$;
revoke all on function public.child_account_pending_reset(uuid) from public, anon;
grant execute on function public.child_account_pending_reset(uuid) to authenticated;

-- Every existing "is this child mid-reset" check must ignore a released claim.
-- Leaving any of them counting 'abandoned' would keep the lock in place and
-- make the release pointless. Each is replaced with the same body it had, with
-- the state filter narrowed to the one state that still means "in flight".
create or replace function academy_private.managed_child_permitted(p_child uuid) returns boolean
language sql stable security definer set search_path = '' as $$
 select not exists(select 1 from academy_private.managed_child_accounts where child_id = p_child)
 or exists(select 1 from academy_private.managed_child_accounts c where c.child_id = p_child and c.state = 'active' and academy_private.child_account_authorized(c.parent_id, c.child_id) and not exists(select 1 from academy_private.child_account_password_requests r where r.child_id = c.child_id and r.state = 'claimed'));
$$;
revoke all on function academy_private.managed_child_permitted(uuid) from public, anon, authenticated, service_role;

create or replace function public.child_account_login_target(p_username text) returns table(id uuid, internal_email text)
language sql stable security definer set search_path = '' as $$
 select c.child_id, c.internal_email from academy_private.managed_child_accounts c where c.username = p_username and c.state = 'active' and academy_private.child_account_authorized(c.parent_id, c.child_id) and not exists(select 1 from academy_private.child_account_password_requests r where r.child_id = c.child_id and r.state = 'claimed');
$$;

-- The two guard triggers keep refusing credential changes while a reset is in
-- flight, and must now also stop refusing once the claim was released.
create or replace function academy_private.guard_managed_child_auth_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 if (new.email_confirmed_at is distinct from old.email_confirmed_at or new.deleted_at is distinct from old.deleted_at or new.banned_until is distinct from old.banned_until or new.is_anonymous is distinct from old.is_anonymous) and exists(select 1 from academy_private.child_account_password_requests where parent_id = old.id and state = 'claimed') then raise exception 'Unavailable'; end if;
 if exists(select 1 from academy_private.managed_child_accounts where child_id = old.id) and
  (new.email is distinct from old.email or new.email_change is distinct from old.email_change or new.phone is distinct from old.phone or new.phone_change is distinct from old.phone_change or new.is_anonymous is distinct from old.is_anonymous) then raise exception 'Unavailable'; end if;
 return new;
end; $$;
revoke all on function academy_private.guard_managed_child_auth_user() from public, anon, authenticated, service_role;

create or replace function academy_private.child_account_revoke_link() returns trigger
language plpgsql security definer set search_path = '' as $$
declare item academy_private.child_account_consents%rowtype;
begin
 if exists(select 1 from academy_private.child_account_password_requests where parent_id = old.parent_id and child_id = old.student_id and state = 'claimed') then raise exception 'Unavailable'; end if;
 update academy_private.child_account_consents set state = 'withdrawn', revision = revision + 1, changed_at = clock_timestamp()
 where parent_id = old.parent_id and child_id = old.student_id and state = 'granted' returning * into item;
 if found then insert into academy_private.child_account_consent_events(request_id, parent_id, child_id, notice_version, relationship, event, revision)
  values(gen_random_uuid(), item.parent_id, item.child_id, item.notice_version, item.relationship, 'withdrawn', item.revision); end if;
 return old;
end; $$;
revoke all on function academy_private.child_account_revoke_link() from public, anon, authenticated, service_role;

create or replace function academy_private.child_account_revoke_parent_role() returns trigger
language plpgsql security definer set search_path = '' as $$
declare item academy_private.child_account_consents%rowtype;
begin
 if old.role = 'parent' and (tg_op = 'DELETE' or new.role <> 'parent' or new.user_id <> old.user_id) then
  if exists(select 1 from academy_private.child_account_password_requests where parent_id = old.user_id and state = 'claimed') then raise exception 'Unavailable'; end if;
  for item in update academy_private.child_account_consents set state = 'withdrawn', revision = revision + 1, changed_at = clock_timestamp()
   where parent_id = old.user_id and state = 'granted' returning * loop
   insert into academy_private.child_account_consent_events(request_id, parent_id, child_id, notice_version, relationship, event, revision)
    values(gen_random_uuid(), item.parent_id, item.child_id, item.notice_version, item.relationship, 'withdrawn', item.revision);
  end loop;
 end if;
 if tg_op = 'DELETE' then return old; end if;
 return new;
end; $$;
revoke all on function academy_private.child_account_revoke_parent_role() from public, anon, authenticated, service_role;

create or replace function academy_private.child_account_guard_settings() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 if (new.enabled, new.current_notice) is distinct from (old.enabled, old.current_notice) and exists(select 1 from academy_private.child_account_password_requests where state = 'claimed') then raise exception 'Unavailable'; end if;
 return new;
end; $$;
revoke all on function academy_private.child_account_guard_settings() from public, anon, authenticated, service_role;

create or replace function public.child_account_claim_reset(p_request uuid, p_parent uuid, p_child uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
 if p_request is null or p_child is null or p_parent is null then raise exception 'Unavailable'; end if;
 perform academy_private.lock_parent_student_pair(p_parent, p_child);
 perform academy_private.child_lock_parent(p_parent);
 perform 1 from public.parent_students where parent_id = p_parent and student_id = p_child for share;
 if not found then raise exception 'Unavailable'; end if;
 perform 1 from academy_private.child_account_consents where parent_id = p_parent and child_id = p_child and state = 'granted' for share;
 if not found then raise exception 'Unavailable'; end if;
 perform 1 from academy_private.child_account_settings where singleton and enabled for share;
 if not found or not public.child_account_reset_check(p_parent, p_child) or exists(select 1 from academy_private.child_account_password_requests where child_id = p_child and state = 'claimed') then raise exception 'Unavailable'; end if;
 insert into academy_private.child_account_password_requests(request_id, parent_id, child_id, state) values(p_request, p_parent, p_child, 'claimed');
 update academy_private.managed_child_accounts set credential_not_before = clock_timestamp() where child_id = p_child;
 return true;
end; $$;

create or replace function public.child_account_withdraw(p_request uuid, p_child uuid, p_revision bigint, p_confirmed boolean) returns bigint
language plpgsql security definer set search_path = '' as $$
declare actor uuid := (select auth.uid()); item academy_private.child_account_consents%rowtype; prior academy_private.child_account_consent_events%rowtype;
begin
 if actor is null or p_request is null or p_child is null or p_revision is null or p_revision < 1 or p_confirmed is distinct from true then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('child-consent:' || p_request::text, 0));
 perform academy_private.lock_parent_student_pair(actor, p_child);
 if exists(select 1 from academy_private.child_account_password_requests where parent_id = actor and child_id = p_child and state = 'claimed') then raise exception 'Unavailable'; end if;
 select * into prior from academy_private.child_account_consent_events where request_id = p_request;
 if found then
  if prior.parent_id <> actor or prior.child_id <> p_child or prior.event <> 'withdrawn' or prior.revision <> p_revision + 1 then raise exception 'Unavailable'; end if;
  return prior.revision;
 end if;
 select * into item from academy_private.child_account_consents where parent_id = actor and child_id = p_child for update;
 if not found or item.state <> 'granted' or item.revision <> p_revision then raise exception 'Unavailable'; end if;
 update academy_private.child_account_consents set state = 'withdrawn', revision = revision + 1, changed_at = clock_timestamp() where parent_id = actor and child_id = p_child;
 delete from public.parent_students where parent_id = actor and student_id = p_child;
 insert into academy_private.child_account_consent_events(request_id, parent_id, child_id, notice_version, relationship, event, revision) values(p_request, actor, p_child, item.notice_version, item.relationship, 'withdrawn', p_revision + 1);
 return p_revision + 1;
end; $$;

create or replace function public.child_account_finish_reset(p_request uuid, p_parent uuid, p_child uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
 if not public.child_account_reset_check(p_parent, p_child) then raise exception 'Unavailable'; end if;
 update academy_private.child_account_password_requests set state = 'completed' where request_id = p_request and parent_id = p_parent and child_id = p_child and state = 'claimed';
 if not found then return false; end if;
 -- Sessions minted while the provider change was in flight must not survive it.
 update academy_private.managed_child_accounts set credential_not_before = clock_timestamp() where child_id = p_child;
 return true;
end; $$;

-- A guardian needs to know, after the fact, that a claim was released rather
-- than silently forgotten.
create function public.child_account_reset_history()
returns table(child_id uuid, request_id uuid, state text, created_at timestamptz, released_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
begin
 if actor is null then raise exception 'Unavailable'; end if;
 return query
  select r.child_id, r.request_id, r.state, r.created_at, r.released_at
  from academy_private.child_account_password_requests r
  where r.parent_id = actor
  order by r.created_at desc
  limit 100;
end $$;
revoke all on function public.child_account_reset_history() from public, anon;
grant execute on function public.child_account_reset_history() to authenticated;

commit;
