-- Parent-created child identities. No notices are installed by this migration:
-- an approved Georgian notice must be configured before creating a child.
-- All credential operations use Supabase Auth; passwords are not stored here.
begin;
create table academy_private.child_account_notices (
 version text primary key check(version ~ '^[a-zA-Z0-9._-]{1,64}$'),
 notice_ka text not null check(length(notice_ka) between 100 and 20000),
 created_at timestamptz not null default clock_timestamp()
);
create table academy_private.child_account_settings (
 singleton boolean primary key default true check(singleton),
 current_notice text references academy_private.child_account_notices(version),
 enabled boolean not null default false
);
insert into academy_private.child_account_settings(singleton) values(true);
create table academy_private.managed_child_accounts (
 request_id uuid primary key, parent_id uuid not null references public.profiles(id) on delete restrict,
 child_id uuid not null unique, username text not null unique check(username ~ '^[a-z0-9_]{4,24}$'),
 internal_email text not null unique, display_name text not null check(length(display_name) between 1 and 100),
 relationship text not null check(relationship in ('parent','legal_guardian')),
 notice_version text not null references academy_private.child_account_notices(version),
 state text not null check(state in ('reserved','claimed','ready','active')),
 credential_not_before timestamptz not null default clock_timestamp(),
 created_at timestamptz not null default clock_timestamp(), updated_at timestamptz not null default clock_timestamp()
);
create table academy_private.child_account_consents (
 parent_id uuid not null references public.profiles(id) on delete restrict,
 child_id uuid not null references public.profiles(id) on delete restrict,
 notice_version text not null references academy_private.child_account_notices(version),
 relationship text not null check(relationship in ('parent','legal_guardian')),
 state text not null check(state in ('granted','withdrawn')),
 revision bigint not null check(revision>0), changed_at timestamptz not null default clock_timestamp(),
 primary key(parent_id,child_id)
);
create table academy_private.child_account_consent_events (
 id bigint generated always as identity primary key, request_id uuid not null unique,
 parent_id uuid not null, child_id uuid not null, notice_version text not null,
 relationship text not null, event text not null check(event in ('granted','withdrawn')),
 revision bigint not null, occurred_at timestamptz not null default clock_timestamp()
);
create table academy_private.child_account_password_requests (
 request_id uuid primary key, parent_id uuid not null, child_id uuid not null,
 state text not null check(state in ('claimed','completed')), created_at timestamptz not null default clock_timestamp()
);
create unique index child_account_one_pending_password_change on academy_private.child_account_password_requests(child_id) where state='claimed';
alter table academy_private.child_account_notices enable row level security;
alter table academy_private.child_account_settings enable row level security;
alter table academy_private.managed_child_accounts enable row level security;
alter table academy_private.child_account_consents enable row level security;
alter table academy_private.child_account_consent_events enable row level security;
alter table academy_private.child_account_password_requests enable row level security;
revoke all on academy_private.child_account_notices,academy_private.child_account_settings,academy_private.managed_child_accounts,academy_private.child_account_consents,academy_private.child_account_consent_events,academy_private.child_account_password_requests from public,anon,authenticated,service_role;
revoke all on sequence academy_private.child_account_consent_events_id_seq from public,anon,authenticated,service_role;

create function academy_private.child_notice_immutable() returns trigger
language plpgsql set search_path='' as $$ begin raise exception 'Notice versions are immutable'; end; $$;
create trigger child_notice_immutable before update or delete on academy_private.child_account_notices for each row execute function academy_private.child_notice_immutable();
revoke all on function academy_private.child_notice_immutable() from public,anon,authenticated,service_role;

create function academy_private.child_lock_parent(p_parent uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 if p_parent is null or pg_catalog.current_setting('transaction_isolation')<>'read committed' then raise exception 'Unavailable'; end if;
 perform 1 from auth.users where id=p_parent and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=statement_timestamp()) for share;
 if not found then raise exception 'Unavailable'; end if;
 perform 1 from public.user_roles where user_id=p_parent and role='parent' for share;
 if not found then raise exception 'Unavailable'; end if;
end; $$;
revoke all on function academy_private.child_lock_parent(uuid) from public,anon,authenticated,service_role;

create function public.child_account_notice() returns table(version text,notice_ka text)
language plpgsql security definer set search_path='' as $$
begin
 perform academy_private.child_lock_parent((select auth.uid()));
 return query select n.version,n.notice_ka from academy_private.child_account_settings s join academy_private.child_account_notices n on n.version=s.current_notice where s.singleton and s.enabled;
end; $$;

-- A confirmed parent submits an explicit declaration and affirmative consent.
-- A declaration is NOT legal proof of guardianship.
create function public.child_account_reserve(p_request uuid,p_parent uuid,p_username text,p_name text,p_relationship text,p_notice_version text,p_declared boolean,p_consented boolean)
returns table(child_id uuid,internal_email text,state text)
language plpgsql security definer set search_path='' as $$
declare prior academy_private.managed_child_accounts%rowtype; new_id uuid; new_email text;
begin
 if p_request is null or p_username is null or p_username !~ '^[a-z0-9_]{4,24}$' or p_name is null or p_name<>btrim(p_name) or length(p_name) not between 1 and 100 or p_relationship is null or p_relationship not in ('parent','legal_guardian') or p_declared is distinct from true or p_consented is distinct from true or p_notice_version is null then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('child-account:'||p_request::text,0));
 perform academy_private.child_lock_parent(p_parent);
 perform 1 from academy_private.child_account_settings where singleton and enabled and current_notice=p_notice_version for share;
 if not found then raise exception 'Unavailable'; end if;
 select * into prior from academy_private.managed_child_accounts where request_id=p_request;
 if found then
  if prior.parent_id<>p_parent or prior.username<>p_username or prior.display_name<>p_name or prior.relationship<>p_relationship or prior.notice_version<>p_notice_version then raise exception 'Unavailable'; end if;
  return query select prior.child_id,prior.internal_email,prior.state;return;
 end if;
 new_id:=gen_random_uuid();new_email:=replace(gen_random_uuid()::text,'-','')||'@child.invalid';
 insert into academy_private.managed_child_accounts(request_id,parent_id,child_id,username,internal_email,display_name,relationship,notice_version,state) values(p_request,p_parent,new_id,p_username,new_email,p_name,p_relationship,p_notice_version,'reserved');
 return query select new_id,new_email,'reserved'::text;
end; $$;
create function public.child_account_claim(p_request uuid,p_parent uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare item academy_private.managed_child_accounts%rowtype;
begin
 select * into item from academy_private.managed_child_accounts where request_id=p_request for update;
 if not found or item.parent_id<>p_parent or item.state<>'reserved' then raise exception 'Unavailable'; end if;
 perform academy_private.child_lock_parent(p_parent);
 perform 1 from academy_private.child_account_settings where singleton and enabled and current_notice=item.notice_version for share;
 if not found then raise exception 'Unavailable'; end if;
 update academy_private.managed_child_accounts set state='claimed',updated_at=clock_timestamp() where request_id=p_request;return true;
end; $$;
create function public.child_account_finish(p_request uuid,p_parent uuid) returns text
language plpgsql security definer set search_path='' as $$
declare item academy_private.managed_child_accounts%rowtype;
begin
 select * into item from academy_private.managed_child_accounts where request_id=p_request for update;
 if not found or item.parent_id<>p_parent then raise exception 'Unavailable'; end if;
 perform academy_private.child_lock_parent(p_parent);
 perform 1 from academy_private.child_account_settings where singleton and enabled and current_notice=item.notice_version for share;
 if not found then raise exception 'Unavailable'; end if;
 if item.state='ready' then return 'ready'; end if;
 if item.state<>'claimed' then raise exception 'Unavailable'; end if;
 perform 1 from auth.users where id=item.child_id and email=item.internal_email and email_confirmed_at is not null and banned_until>statement_timestamp()+interval '1 hour' and deleted_at is null and not coalesce(is_anonymous,false) for share;
 if not found or exists(select 1 from public.user_roles where user_id=item.child_id and role<>'student') then raise exception 'Unavailable'; end if;
 -- Auth's signup trigger may already have created a placeholder profile and
 -- student role. The reserved ID/email and banned Auth row were checked above.
 if exists(select 1 from public.parent_students where student_id=item.child_id) then raise exception 'Unavailable'; end if;
 insert into public.profiles(id,display_name,first_name) values(item.child_id,item.display_name,item.display_name)
 on conflict(id) do update set display_name=excluded.display_name,first_name=excluded.first_name;
 insert into public.user_roles(user_id,role) values(item.child_id,'student') on conflict(user_id,role) do nothing;
 insert into public.parent_students(parent_id,student_id) values(p_parent,item.child_id);
 insert into academy_private.child_account_consents(parent_id,child_id,notice_version,relationship,state,revision) values(p_parent,item.child_id,item.notice_version,item.relationship,'granted',1);
 insert into academy_private.child_account_consent_events(request_id,parent_id,child_id,notice_version,relationship,event,revision) values(p_request,p_parent,item.child_id,item.notice_version,item.relationship,'granted',1);
 update academy_private.managed_child_accounts set state='ready',updated_at=clock_timestamp() where request_id=p_request;
 return 'ready';
end; $$;

create function academy_private.child_account_authorized(p_parent uuid,p_child uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from academy_private.managed_child_accounts c
  join academy_private.child_account_settings s on s.singleton and s.enabled and s.current_notice=c.notice_version
  join academy_private.child_account_consents g on g.child_id=c.child_id and g.parent_id=p_parent and g.state='granted' and g.notice_version=s.current_notice
  join public.parent_students l on l.parent_id=p_parent and l.student_id=c.child_id
  join public.user_roles r on r.user_id=p_parent and r.role='parent'
  join auth.users u on u.id=p_parent and u.email_confirmed_at is not null and u.deleted_at is null and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=statement_timestamp())
  where c.child_id=p_child and c.state in ('ready','active'));
$$;
revoke all on function academy_private.child_account_authorized(uuid,uuid) from public,anon,authenticated,service_role;
create function public.child_account_mark_active(p_request uuid,p_parent uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare item academy_private.managed_child_accounts%rowtype;
begin
 select * into item from academy_private.managed_child_accounts where request_id=p_request for update;
 if not found or item.parent_id<>p_parent or item.state<>'ready' then raise exception 'Unavailable'; end if;
 perform academy_private.child_lock_parent(p_parent);
 if not academy_private.child_account_authorized(p_parent,item.child_id) then raise exception 'Unavailable'; end if;
 update academy_private.managed_child_accounts set state='active',updated_at=clock_timestamp() where request_id=p_request;return true;
end; $$;
create function public.child_account_list(p_parent uuid) returns table(id uuid,name text,username text)
language plpgsql security definer set search_path='' as $$
begin
 perform academy_private.child_lock_parent(p_parent);
 return query select c.child_id,c.display_name,c.username from academy_private.managed_child_accounts c where c.state='active' and academy_private.child_account_authorized(p_parent,c.child_id) order by c.created_at limit 100;
end; $$;
create function public.child_account_login_target(p_username text) returns table(id uuid,internal_email text)
language sql stable security definer set search_path='' as $$
 select c.child_id,c.internal_email from academy_private.managed_child_accounts c where c.username=p_username and c.state='active' and academy_private.child_account_authorized(c.parent_id,c.child_id) and not exists(select 1 from academy_private.child_account_password_requests r where r.child_id=c.child_id and r.state='claimed');
$$;
create function public.child_account_reset_check(p_parent uuid,p_child uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 perform academy_private.child_lock_parent(p_parent);
 return academy_private.child_account_authorized(p_parent,p_child) and exists(select 1 from academy_private.managed_child_accounts where child_id=p_child and state='active');
end; $$;
-- The claim is single-use: uncertain Auth outcomes are not silently repeated.
create function public.child_account_claim_reset(p_request uuid,p_parent uuid,p_child uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if p_request is null or p_child is null or p_parent is null then raise exception 'Unavailable'; end if;
 perform academy_private.lock_parent_student_pair(p_parent,p_child);
 perform academy_private.child_lock_parent(p_parent);
 perform 1 from public.parent_students where parent_id=p_parent and student_id=p_child for share;
 if not found then raise exception 'Unavailable'; end if;
 perform 1 from academy_private.child_account_consents where parent_id=p_parent and child_id=p_child and state='granted' for share;
 if not found then raise exception 'Unavailable'; end if;
 perform 1 from academy_private.child_account_settings where singleton and enabled for share;
 if not found or not public.child_account_reset_check(p_parent,p_child) or exists(select 1 from academy_private.child_account_password_requests where child_id=p_child and state='claimed') then raise exception 'Unavailable'; end if;
 insert into academy_private.child_account_password_requests(request_id,parent_id,child_id,state) values(p_request,p_parent,p_child,'claimed');
 update academy_private.managed_child_accounts set credential_not_before=clock_timestamp() where child_id=p_child;return true;
end; $$;
create function public.child_account_finish_reset(p_request uuid,p_parent uuid,p_child uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if not public.child_account_reset_check(p_parent,p_child) then raise exception 'Unavailable'; end if;
 update academy_private.child_account_password_requests set state='completed' where request_id=p_request and parent_id=p_parent and child_id=p_child and state='claimed';
 if not found then return false; end if;
 -- Sessions minted while the provider change was in flight must not survive it.
 update academy_private.managed_child_accounts set credential_not_before=clock_timestamp() where child_id=p_child;
 return true;
end; $$;
-- A managed identity cannot acquire a privileged role through any enrollment
-- path, including SECURITY DEFINER functions. The reservation predates Auth.
create function academy_private.guard_managed_child_role() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.role<>'student' and exists(select 1 from academy_private.managed_child_accounts where child_id=new.user_id) then raise exception 'Unavailable'; end if;
 return new;
end; $$;
create trigger child_account_student_role_only before insert or update on public.user_roles for each row execute function academy_private.guard_managed_child_role();
revoke all on function academy_private.guard_managed_child_role() from public,anon,authenticated,service_role;

-- Prevent a managed child from changing recovery/contact identities or linking
-- an alternate provider. Auth schema compatibility must be verified on target.
create function academy_private.guard_managed_child_auth_user() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if (new.email_confirmed_at is distinct from old.email_confirmed_at or new.deleted_at is distinct from old.deleted_at or new.banned_until is distinct from old.banned_until or new.is_anonymous is distinct from old.is_anonymous) and exists(select 1 from academy_private.child_account_password_requests where parent_id=old.id and state='claimed') then raise exception 'Unavailable'; end if;
 if exists(select 1 from academy_private.managed_child_accounts where child_id=old.id) and
  (new.email is distinct from old.email or new.email_change is distinct from old.email_change or new.phone is distinct from old.phone or new.phone_change is distinct from old.phone_change or new.is_anonymous is distinct from old.is_anonymous) then raise exception 'Unavailable'; end if;
 return new;
end; $$;
create trigger child_account_auth_user_guard before update on auth.users for each row execute function academy_private.guard_managed_child_auth_user();
revoke all on function academy_private.guard_managed_child_auth_user() from public,anon,authenticated,service_role;
create function academy_private.guard_managed_child_identity() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from academy_private.managed_child_accounts where child_id=new.user_id) then
  if new.provider<>'email' then raise exception 'Unavailable'; end if;
  if tg_op='UPDATE' and (new.user_id is distinct from old.user_id or new.provider is distinct from old.provider or new.identity_data is distinct from old.identity_data) then raise exception 'Unavailable'; end if;
 end if;
 if tg_op='UPDATE' and new.user_id is distinct from old.user_id and exists(select 1 from academy_private.managed_child_accounts where child_id=old.user_id) then raise exception 'Unavailable'; end if;
 return new;
end; $$;
create trigger child_account_identity_guard before insert or update on auth.identities for each row execute function academy_private.guard_managed_child_identity();
revoke all on function academy_private.guard_managed_child_identity() from public,anon,authenticated,service_role;

create function academy_private.child_account_guard_settings() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if (new.enabled,new.current_notice) is distinct from (old.enabled,old.current_notice) and exists(select 1 from academy_private.child_account_password_requests where state='claimed') then raise exception 'Unavailable'; end if;
 return new;
end; $$;
create trigger child_account_settings_guard before update on academy_private.child_account_settings for each row execute function academy_private.child_account_guard_settings();
revoke all on function academy_private.child_account_guard_settings() from public,anon,authenticated,service_role;

-- Changing/disabling the notice invalidates existing grants permanently;
-- changing it back cannot silently restore a prior authorization.
create function academy_private.child_account_invalidate_consent() returns trigger
language plpgsql security definer set search_path='' as $$
declare item academy_private.child_account_consents%rowtype;
begin
 if (new.enabled,new.current_notice) is distinct from (old.enabled,old.current_notice) then
  for item in update academy_private.child_account_consents set state='withdrawn',revision=revision+1,changed_at=clock_timestamp()
   where state='granted' and (not new.enabled or notice_version is distinct from new.current_notice) returning * loop
   insert into academy_private.child_account_consent_events(request_id,parent_id,child_id,notice_version,relationship,event,revision)
    values(gen_random_uuid(),item.parent_id,item.child_id,item.notice_version,item.relationship,'withdrawn',item.revision);
  end loop;
 end if;
 return new;
end; $$;
create trigger child_account_settings_invalidate after update on academy_private.child_account_settings for each row execute function academy_private.child_account_invalidate_consent();
revoke all on function academy_private.child_account_invalidate_consent() from public,anon,authenticated,service_role;

-- Losing the relationship revokes its consent; relinking cannot silently grant
-- it again. The user can withdraw without retaining a parent role or link.
create function academy_private.child_account_revoke_link() returns trigger
language plpgsql security definer set search_path='' as $$
declare item academy_private.child_account_consents%rowtype;
begin
 if exists(select 1 from academy_private.child_account_password_requests where parent_id=old.parent_id and child_id=old.student_id and state='claimed') then raise exception 'Unavailable'; end if;
 update academy_private.child_account_consents set state='withdrawn',revision=revision+1,changed_at=clock_timestamp()
 where parent_id=old.parent_id and child_id=old.student_id and state='granted' returning * into item;
 if found then insert into academy_private.child_account_consent_events(request_id,parent_id,child_id,notice_version,relationship,event,revision)
  values(gen_random_uuid(),item.parent_id,item.child_id,item.notice_version,item.relationship,'withdrawn',item.revision);end if;
 return old;
end; $$;
create trigger child_account_unlink_revoke before delete on public.parent_students for each row execute function academy_private.child_account_revoke_link();
revoke all on function academy_private.child_account_revoke_link() from public,anon,authenticated,service_role;
create function academy_private.child_account_revoke_parent_role() returns trigger
language plpgsql security definer set search_path='' as $$
declare item academy_private.child_account_consents%rowtype;
begin
 if old.role='parent' and (tg_op='DELETE' or new.role<>'parent' or new.user_id<>old.user_id) then
  if exists(select 1 from academy_private.child_account_password_requests where parent_id=old.user_id and state='claimed') then raise exception 'Unavailable'; end if;
  for item in update academy_private.child_account_consents set state='withdrawn',revision=revision+1,changed_at=clock_timestamp()
   where parent_id=old.user_id and state='granted' returning * loop
   insert into academy_private.child_account_consent_events(request_id,parent_id,child_id,notice_version,relationship,event,revision)
    values(gen_random_uuid(),item.parent_id,item.child_id,item.notice_version,item.relationship,'withdrawn',item.revision);
  end loop;
 end if;
 if tg_op='DELETE' then return old; end if;return new;
end; $$;
create trigger child_account_parent_role_revoke before delete or update on public.user_roles for each row execute function academy_private.child_account_revoke_parent_role();
revoke all on function academy_private.child_account_revoke_parent_role() from public,anon,authenticated,service_role;
create function public.child_account_withdraw(p_request uuid,p_child uuid,p_revision bigint,p_confirmed boolean) returns bigint
language plpgsql security definer set search_path='' as $$
declare actor uuid:=(select auth.uid()); item academy_private.child_account_consents%rowtype; prior academy_private.child_account_consent_events%rowtype;
begin
 if actor is null or p_request is null or p_child is null or p_revision is null or p_revision<1 or p_confirmed is distinct from true then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('child-consent:'||p_request::text,0));
 perform academy_private.lock_parent_student_pair(actor,p_child);
 if exists(select 1 from academy_private.child_account_password_requests where parent_id=actor and child_id=p_child and state='claimed') then raise exception 'Unavailable'; end if;
 select * into prior from academy_private.child_account_consent_events where request_id=p_request;
 if found then
  if prior.parent_id<>actor or prior.child_id<>p_child or prior.event<>'withdrawn' or prior.revision<>p_revision+1 then raise exception 'Unavailable'; end if;
  return prior.revision;
 end if;
 select * into item from academy_private.child_account_consents where parent_id=actor and child_id=p_child for update;
 if not found or item.state<>'granted' or item.revision<>p_revision then raise exception 'Unavailable'; end if;
 update academy_private.child_account_consents set state='withdrawn',revision=revision+1,changed_at=clock_timestamp() where parent_id=actor and child_id=p_child;
 delete from public.parent_students where parent_id=actor and student_id=p_child;
 insert into academy_private.child_account_consent_events(request_id,parent_id,child_id,notice_version,relationship,event,revision) values(p_request,actor,p_child,item.notice_version,item.relationship,'withdrawn',p_revision+1);
 return p_revision+1;
end; $$;
create function public.child_account_my_consents() returns table(child_id uuid,child_name text,notice_version text,state text,revision bigint,changed_at timestamptz)
language plpgsql stable security definer set search_path='' as $$
begin
 if (select auth.uid()) is null then raise exception 'Unavailable'; end if;
 return query select c.child_id,p.display_name,c.notice_version,c.state,c.revision,c.changed_at from academy_private.child_account_consents c
  join public.profiles p on p.id=c.child_id where c.parent_id=(select auth.uid()) order by c.changed_at desc limit 100;
end; $$;
revoke all on function public.child_account_my_consents() from public,anon,authenticated,service_role;
grant execute on function public.child_account_my_consents() to authenticated;
revoke all on function public.child_account_withdraw(uuid,uuid,bigint,boolean) from public,anon,authenticated,service_role;
grant execute on function public.child_account_withdraw(uuid,uuid,bigint,boolean) to authenticated;

-- Ordinary accounts keep their existing role behavior. A managed child must
-- have an active account and at least its creator's current linked consent.
create function academy_private.managed_child_permitted(p_child uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select not exists(select 1 from academy_private.managed_child_accounts where child_id=p_child)
 or exists(select 1 from academy_private.managed_child_accounts c where c.child_id=p_child and c.state='active' and academy_private.child_account_authorized(c.parent_id,c.child_id) and not exists(select 1 from academy_private.child_account_password_requests r where r.child_id=c.child_id and r.state='claimed'));
$$;
revoke all on function academy_private.managed_child_permitted(uuid) from public,anon,authenticated,service_role;
-- Require an Auth session created after the last password-reset claim. This
-- prevents an older session from regaining data access by refreshing its JWT.
create function academy_private.child_actor_permitted() returns boolean
language sql stable security definer set search_path='' as $$
 select not exists(select 1 from academy_private.managed_child_accounts where child_id=(select auth.uid()))
 or exists(select 1 from academy_private.managed_child_accounts c join auth.sessions a on a.user_id=c.child_id
  where c.child_id=(select auth.uid()) and a.id::text=(select auth.jwt())->>'session_id'
   and a.created_at>c.credential_not_before and academy_private.managed_child_permitted(c.child_id));
$$;
revoke all on function academy_private.child_actor_permitted() from public,anon,authenticated,service_role;
grant execute on function academy_private.child_actor_permitted() to authenticated;
create or replace function academy_private.has_role(required_role text) returns boolean
language sql stable security definer set search_path='' as $$
 select academy_private.child_actor_permitted() and exists(select 1 from public.user_roles where user_id=(select auth.uid()) and role=required_role);
$$;
create or replace function academy_private.can_teach(target_student uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select academy_private.managed_child_permitted(target_student) and academy_private.has_role('teacher')
  and exists(select 1 from public.user_roles where user_id=target_student and role='student')
  and exists(select 1 from public.teacher_students where teacher_id=(select auth.uid()) and student_id=target_student);
$$;
create or replace function academy_private.can_view_student(target_student uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select academy_private.managed_child_permitted(target_student) and exists(select 1 from public.user_roles where user_id=target_student and role='student') and (
  target_student=(select auth.uid()) or academy_private.can_teach(target_student) or
  (academy_private.has_role('parent') and exists(select 1 from public.parent_students where parent_id=(select auth.uid()) and student_id=target_student)));
$$;
create or replace function public.parent_review_children() returns table(student_id uuid,display_name text,grade smallint)
language plpgsql stable security definer set search_path='' as $$
begin
 if (select auth.uid()) is null or not academy_private.has_role('parent') then raise exception 'Not authorized'; end if;
 return query select p.id,p.display_name,g.grade from public.parent_students ps join public.profiles p on p.id=ps.student_id
  join public.user_roles r on r.user_id=ps.student_id and r.role='student' left join public.student_grades g on g.student_id=ps.student_id
  where ps.parent_id=(select auth.uid()) and academy_private.managed_child_permitted(ps.student_id) order by p.display_name,p.id;
end; $$;
create or replace function public.parent_review_recent_attempts(p_student uuid)
returns table(attempt_id text,created_at timestamptz,grade smallint,topic_id text,subunit_id text,score numeric)
language plpgsql stable security definer set search_path='' as $$
begin
 if (select auth.uid()) is null or p_student is null or not academy_private.has_role('parent') or not academy_private.managed_child_permitted(p_student)
  or not exists(select 1 from public.parent_students ps join public.user_roles r on r.user_id=ps.student_id and r.role='student' where ps.parent_id=(select auth.uid()) and ps.student_id=p_student) then raise exception 'Not authorized'; end if;
 return query select a.attempt_id,a.created_at,a.grade,a.topic_id,a.subunit_id,
  case when pg_catalog.jsonb_typeof(a.result->'score')='number' then case when (a.result->>'score')::numeric between 0 and 100 then (a.result->>'score')::numeric else null::numeric end else null::numeric end
  from public.exercise_attempts a where a.student_id=p_student order by a.created_at desc,a.attempt_id desc limit 30;
end; $$;

-- Authenticated RLS paths enforce current child consent even where a policy
-- permits an account to see its own profile without consulting has_role().
do $$ declare t record; begin
 for t in select c.relname from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relkind in ('r','p') and c.relrowsecurity loop
  execute pg_catalog.format('create policy child_actor_current_consent on public.%I as restrictive for all to authenticated using (academy_private.child_actor_permitted()) with check (academy_private.child_actor_permitted())',t.relname);
 end loop;
end $$;

revoke all on function public.child_account_notice() from public,anon,authenticated,service_role;
grant execute on function public.child_account_notice() to authenticated;
revoke all on function public.child_account_reserve(uuid,uuid,text,text,text,text,boolean,boolean),public.child_account_claim(uuid,uuid),public.child_account_finish(uuid,uuid),public.child_account_mark_active(uuid,uuid),public.child_account_list(uuid),public.child_account_login_target(text),public.child_account_reset_check(uuid,uuid),public.child_account_claim_reset(uuid,uuid,uuid),public.child_account_finish_reset(uuid,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.child_account_reserve(uuid,uuid,text,text,text,text,boolean,boolean),public.child_account_claim(uuid,uuid),public.child_account_finish(uuid,uuid),public.child_account_mark_active(uuid,uuid),public.child_account_list(uuid),public.child_account_login_target(text),public.child_account_reset_check(uuid,uuid),public.child_account_claim_reset(uuid,uuid,uuid),public.child_account_finish_reset(uuid,uuid,uuid) to service_role;
commit;
