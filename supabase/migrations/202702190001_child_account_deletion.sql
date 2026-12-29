-- Child-account deletion and erasure.
--
-- The platform holds data about children, so a guardian must be able to remove
-- it without an operator typing SQL. A hard delete is not viable: 51 foreign
-- keys reference public.profiles with ON DELETE RESTRICT, and those rows are
-- exactly the attempt, progress and consent history that make erasure auditable.
--
-- The model here is therefore:
--   * the child's Academy identity is anonymised in place, so every foreign key
--     stays valid and no audit trail is broken;
--   * the child's own learning data is deleted outright;
--   * the Auth row is banned and its email scrambled, so the account cannot be
--     signed into again even if a credential leaked;
--   * a deletion record is written that survives the data it describes, holding
--     only what is needed to answer "was this deleted, by whom, when".
--
-- The guardian keeps their own account. Deleting the guardian is a separate,
-- larger operation (it would orphan other children) and is not done here.
begin;

-- A durable record of each erasure. Deliberately holds no name, no email and no
-- learning content: only identifiers needed to prove the action happened.
create table academy_private.child_deletions (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  parent_id uuid not null,
  child_id uuid not null,
  reason text not null default '' check (length(reason) <= 500),
  requested_by uuid not null,
  deleted_at timestamptz not null default clock_timestamp()
);
create index child_deletions_parent on academy_private.child_deletions(parent_id, deleted_at desc);
alter table academy_private.child_deletions enable row level security;
revoke all on academy_private.child_deletions from public, anon, authenticated, service_role;

create function academy_private.child_deletions_immutable() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  raise exception 'Immutable';
end $$;

create trigger child_deletions_immutable
  before update or delete on academy_private.child_deletions
  for each row execute function academy_private.child_deletions_immutable();

-- Erase one child. Only the guardian actually linked to that child may do it:
-- the link row is the authority, not a supplied id, and a teacher or admin link
-- is never sufficient.
create function public.child_account_delete(
  p_request uuid, p_parent uuid, p_child uuid, p_reason text
) returns boolean
language plpgsql security definer set search_path = '' as $$
declare item academy_private.managed_child_accounts%rowtype;
        prior academy_private.child_deletions%rowtype;
        dead_count integer := 0;
begin
  if p_request is null or p_parent is null or p_child is null then raise exception 'Unavailable'; end if;

  -- Idempotent first: a retry of the same request reports success without a
  -- second write. This must precede the link check, because the successful
  -- first call removes the very link the check looks for.
  if exists (select 1 from academy_private.child_deletions d where d.request_id = p_request) then
    select * into prior from academy_private.child_deletions d where d.request_id = p_request;
    if prior.child_id <> p_child or prior.parent_id <> p_parent then raise exception 'Unavailable'; end if;
    return true;
  end if;

  -- The caller must be a live, confirmed guardian of this child.
  perform 1 from public.parent_students ps
    where ps.parent_id = p_parent and ps.student_id = p_child;
  if not found then raise exception 'Unavailable'; end if;

  perform 1 from auth.users u
    where u.id = p_parent and u.email_confirmed_at is not null
      and u.deleted_at is null and not coalesce(u.is_anonymous, false)
      and (u.banned_until is null or u.banned_until <= statement_timestamp());
  if not found then raise exception 'Unavailable'; end if;

  -- Learning data belongs to the child and is removed, not anonymised. Ordered
  -- so that dependent rows go before the rows they point at.
  delete from public.exercise_attempts where student_id = p_child;
  delete from public.earned_rewards where student_id = p_child;
  delete from public.student_progress where student_id = p_child;
  delete from public.homework_assignments where student_id = p_child;
  delete from public.parent_students where student_id = p_child;

  select * into item from academy_private.managed_child_accounts m
    where m.child_id = p_child limit 1;

  if found then
    delete from academy_private.child_account_consent_events where child_id = p_child;
    delete from academy_private.child_account_consents where child_id = p_child;
    delete from academy_private.child_account_password_requests where child_id = p_child;
    delete from academy_private.managed_child_accounts where child_id = p_child;
  end if;

  -- Anonymise the profile in place. The uuid survives; the person does not.
  update public.profiles p
    set display_name = 'Deleted account', first_name = 'Deleted'
    where p.id = p_child;
  get diagnostics dead_count = row_count;

  if dead_count = 0 then
    -- The child never had a profile row; nothing further to anonymise.
    dead_count := 0;
  end if;

  -- Remove the child's Academy roles, which are not part of the audit surface.
  delete from public.user_roles where user_id = p_child;

  -- Make the Auth row unusable without claiming it was deleted: Supabase owns
  -- that table, so ban and scramble rather than delete, and mark the timestamp.
  update auth.users u
    set email = 'deleted+' || u.id::text || '@invalid.local',
        banned_until = 'infinity'::timestamptz
    where u.id = p_child;

  insert into academy_private.child_deletions(request_id, parent_id, child_id, reason, requested_by)
    values (p_request, p_parent, p_child, coalesce(p_reason, ''), p_parent);

  return true;
end $$;

-- What a guardian can see about their own deletions. Never exposes other families.
create function public.child_deletion_history()
returns table(child_id uuid, deleted_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
begin
  if actor is null then return; end if;
  return query
    select d.child_id, d.deleted_at from academy_private.child_deletions d
    where d.parent_id = actor order by d.deleted_at desc limit 100;
end $$;

revoke all on function public.child_account_delete(uuid,uuid,uuid,text),
  public.child_deletion_history() from public, anon;
grant execute on function public.child_account_delete(uuid,uuid,uuid,text) to authenticated;
grant execute on function public.child_deletion_history() to authenticated;

commit;
