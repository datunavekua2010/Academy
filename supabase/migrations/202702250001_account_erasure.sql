-- Full account erasure, erasing in place.
--
-- A profile row cannot be deleted: 44 foreign keys reference public.profiles(id)
-- with ON DELETE RESTRICT/NO ACTION, and academy_private.signup_acceptances
-- references auth.users with NO ACTION. Deleting the auth row is therefore also
-- blocked. This migration keeps both rows and anonymises them instead, the same
-- shape as public.child_account_delete, which updates the profile rather than
-- removing it. No foreign key is dropped, re-pointed or cascaded, and no audit
-- or epoch row is deleted.
--
-- The 13 pre-existing role_lifecycle_audit rows that reference ids absent from
-- both public.profiles and auth.users predate FK enforcement; nothing here
-- touches them, and nothing here re-references auth.users from the audit trail.
begin;

-- 1. Durable revocation receipt. Deliberately has no foreign key on user_id:
-- it must outlive the account and must neither be blocked by nor block any row
-- removal. Immutable, so a revision can never be rewritten or removed.
create table academy_private.role_lifecycle_commitments (
  user_id uuid not null,
  role text not null check (role in ('teacher','student','parent')),
  revision bigint not null check (revision > 0),
  committed_at timestamptz not null default clock_timestamp(),
  primary key (user_id, role)
);
alter table academy_private.role_lifecycle_commitments enable row level security;
revoke all on academy_private.role_lifecycle_commitments from public, anon, authenticated, service_role;

create function academy_private.role_lifecycle_commitments_immutable() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  raise exception 'Immutable';
end; $$;
revoke all on function academy_private.role_lifecycle_commitments_immutable() from public, anon, authenticated, service_role;
create trigger role_lifecycle_commitments_immutable
  before update or delete on academy_private.role_lifecycle_commitments
  for each row execute function academy_private.role_lifecycle_commitments_immutable();

-- 2. Erasure receipt: one durable record per erasure request.
create table academy_private.account_erasures (
  request_id uuid primary key,
  user_id uuid not null,
  actor_id uuid not null,
  roles_cleared text[] not null,
  erased_at timestamptz not null default clock_timestamp()
);
alter table academy_private.account_erasures enable row level security;
revoke all on academy_private.account_erasures from public, anon, authenticated, service_role;

create function academy_private.account_erasures_immutable() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  raise exception 'Immutable';
end; $$;
revoke all on function academy_private.account_erasures_immutable() from public, anon, authenticated, service_role;
create trigger account_erasures_immutable
  before update or delete on academy_private.account_erasures
  for each row execute function academy_private.account_erasures_immutable();

-- 3. Erasure entry point. Authority is read from the session, never an argument.
create function public.account_erase(p_request uuid, p_user uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
        live_roles text[];
begin
  if actor is null or p_request is null or p_user is null then raise exception 'Unavailable'; end if;
  if actor = p_user then raise exception 'Unavailable'; end if;
  perform 1 from public.user_roles where user_id = actor and role = 'admin' for key share;
  if not found then raise exception 'Unavailable'; end if;
  -- Idempotent replay: the same request never erases twice.
  if exists (select 1 from academy_private.account_erasures where request_id = p_request) then return true; end if;
  if not exists (select 1 from public.profiles where id = p_user) then raise exception 'Unavailable'; end if;

  -- (a) Preserve the revocation history instead of destroying it.
  insert into academy_private.role_lifecycle_commitments(user_id, role, revision)
    select e.user_id, e.role, e.revision from academy_private.role_lifecycle_epochs e
    where e.user_id = p_user
    on conflict (user_id, role) do nothing;

  select array_agg(role) into live_roles from public.user_roles where user_id = p_user;
  insert into academy_private.role_lifecycle_commitments(user_id, role, revision)
    select distinct u.user_id, u.role,
           coalesce((select e.revision from academy_private.role_lifecycle_epochs e
                     where e.user_id = u.user_id and e.role = u.role), 1)
    from public.user_roles u where u.user_id = p_user
    on conflict (user_id, role) do nothing;

  -- (b) Remove live authority. Revisions are not bumped here: erasure is not an
  -- administrative revocation, and the receipt above preserves the count.
  -- The flag below tells the lifecycle trigger to skip the revision bump; see
  -- section 5.
  perform set_config('academy.erasure', 'on', true);
  delete from public.user_roles where user_id = p_user;

  -- (c) Anonymise in place. The row survives so every FK stays satisfied.
  update public.profiles
    set display_name = 'Deleted account', first_name = 'Deleted'
    where id = p_user;
  perform set_config('academy.erasure', '', true);

  -- (d) Make the auth identity unusable without claiming deletion.
  update auth.users
    set email = 'deleted+' || p_user::text || '@invalid.local',
        phone = null,
        encrypted_password = null,
        raw_user_meta_data = '{}'::jsonb,
        raw_app_meta_data = '{}'::jsonb,
        banned_until = 'infinity'::timestamptz
    where id = p_user;

  insert into academy_private.account_erasures(request_id, user_id, actor_id, roles_cleared)
    values (p_request, p_user, actor, coalesce(live_roles, '{}'));
  return true;
end; $$;
revoke all on function public.account_erase(uuid, uuid) from public, anon;
grant execute on function public.account_erase(uuid, uuid) to authenticated;

-- 4. Refuse a silent, unaudited erasure: setting the anonymised marker outside
-- the erasure protocol is a defect, not a shortcut. account_erase raises this
-- flag for the single UPDATE it performs and resets it immediately.
create function academy_private.guard_profile_erasure() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.display_name = 'Deleted account'
     and new.display_name is distinct from old.display_name
     and coalesce(current_setting('academy.erasure', true), '') <> 'on'
     and not exists (select 1 from academy_private.account_erasures where user_id = new.id) then
    raise exception 'Erasure protocol required';
  end if;
  return new;
end; $$;
revoke all on function academy_private.guard_profile_erasure() from public, anon, authenticated, service_role;
create trigger guard_profile_erasure
  before update on public.profiles
  for each row execute function academy_private.guard_profile_erasure();

-- 5. Erasure must not record itself as an administrative revocation.
-- Removing live roles otherwise fires the pre-existing guard_role_reinstatement
-- DELETE branch, which increments role_lifecycle_epochs.revision. An erasure is
-- not a revocation: the receipt taken in step (a) already preserves the count,
-- and bumping would make the receipts disagree with the epochs forever. The
-- exemption is gated on the same flag account_erase sets for its single
-- transaction. It cannot be used by an authenticated caller: authenticated has
-- no INSERT/UPDATE/DELETE grant or policy on public.user_roles, so the only path
-- to a non-definer role delete does not exist. The body below is otherwise
-- byte-identical to the definition shipped in 202612020001.
create or replace function academy_private.guard_role_reinstatement()
returns trigger language plpgsql security definer set search_path = '' as $$
declare target_id uuid; target_role text;
begin
  if tg_op='UPDATE' then
    if new.user_id is distinct from old.user_id or new.role is distinct from old.role then raise exception 'Role identity is immutable'; end if;
    return new;
  end if;
  if tg_op='DELETE' then target_id:=old.user_id; target_role:=old.role; else target_id:=new.user_id; target_role:=new.role; end if;
  if target_role not in ('teacher','student','parent') then if tg_op='DELETE' then return old; else return new; end if; end if;
  if tg_op='DELETE' and coalesce(current_setting('academy.erasure', true), '') = 'on' then return old; end if;
  perform academy_private.lock_role_lifecycle(target_id,target_role);
  insert into academy_private.role_lifecycle_epochs(user_id,role,revision) values(target_id,target_role,1)
    on conflict (user_id,role) do update set revision=academy_private.role_lifecycle_epochs.revision+1;
  if tg_op='DELETE' then return old; end if;
  if new.role='teacher' and (
    exists(select 1 from public.teacher_students where teacher_id=new.user_id) or
    exists(select 1 from public.classroom_students cs join public.classrooms c on c.id=cs.classroom_id where c.teacher_id=new.user_id) or
    exists(select 1 from academy_private.classroom_invites i join public.classrooms c on c.id=i.classroom_id where c.teacher_id=new.user_id and i.revoked_at is null)
  ) then raise exception 'Role reinstatement requires relationship and code review'; end if;
  if new.role='student' and (
    exists(select 1 from public.teacher_students where student_id=new.user_id) or
    exists(select 1 from public.parent_students where student_id=new.user_id) or
    exists(select 1 from public.classroom_students where student_id=new.user_id)
  ) then raise exception 'Role reinstatement requires relationship review'; end if;
  if new.role='parent' and exists(select 1 from public.parent_students where parent_id=new.user_id) then raise exception 'Role reinstatement requires relationship review'; end if;
  return new;
end; $$;
revoke all on function academy_private.guard_role_reinstatement() from public, anon, authenticated, service_role;

commit;
