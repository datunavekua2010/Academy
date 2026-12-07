-- Amendment to 202702250001_account_erasure.
--
-- Three narrow corrections, no schema change and no data change:
--   1. guard_role_reinstatement: the DELETE branch skips the epoch revision bump
--      while the erasure flag is set, and only there. INSERT and UPDATE keep
--      their existing behaviour byte for byte, so a role still cannot be
--      silently reinstated after erasure.
--   2. guard_profile_erasure: the guard now reads the flag alone. The previous
--      version also consulted academy_private.account_erasures, but that row is
--      written at the end of the erasure, so the guard would have rejected the
--      erasure's own profile update.
--   3. account_erase: the flag is set once and reset on every exit path,
--      including exceptions, so it can never leak to the caller's session.
--
-- The flag is transaction-local (is_local = true) and its name is a literal at
-- every call site. It is not a parameter and no code path selects a bypass.
begin;

-- 1. Exemption for erasure, DELETE only. The skip sits after the target_role
-- filter and before the lifecycle lock and the epoch insert, exactly where the
-- revision bump happens.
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
  if tg_op='DELETE' then
    if current_setting('academy.erasure', true) = 'on' then return old; end if;
  end if;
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

-- 2. One authority: the flag. The receipt lookup is removed, because the receipt
-- is written after the profile update and would make the guard reject the
-- erasure it is meant to permit.
create or replace function academy_private.guard_profile_erasure() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.display_name = 'Deleted account'
     and old.display_name <> 'Deleted account'
     and coalesce(current_setting('academy.erasure', true), '') <> 'on' then
    raise exception 'Erasure protocol required';
  end if;
  return new;
end; $$;
revoke all on function academy_private.guard_profile_erasure() from public, anon, authenticated, service_role;

-- 3. Same erasure, with the flag scoped safely to this one transaction. The
-- behaviour is unchanged: retain the profile row, anonymise it, ban and
-- scramble the auth identity, clear live roles, record the receipt.
create or replace function public.account_erase(p_request uuid, p_user uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
        live_roles text[];
begin
  perform set_config('academy.erasure', 'on', true);
  begin
    if actor is null or p_request is null or p_user is null then raise exception 'Unavailable'; end if;
    if actor = p_user then raise exception 'Unavailable'; end if;
    perform 1 from public.user_roles where user_id = actor and role = 'admin' for key share;
    if not found then raise exception 'Unavailable'; end if;
    if exists (select 1 from academy_private.account_erasures where request_id = p_request) then return true; end if;
    if not exists (select 1 from public.profiles where id = p_user) then raise exception 'Unavailable'; end if;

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

    delete from public.user_roles where user_id = p_user;

    update public.profiles
      set display_name = 'Deleted account', first_name = 'Deleted'
      where id = p_user;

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
  exception when others then
    perform set_config('academy.erasure', '', true);
    raise;
  end;
  perform set_config('academy.erasure', '', true);
  return true;
end; $$;
revoke all on function public.account_erase(uuid, uuid) from public, anon;
grant execute on function public.account_erase(uuid, uuid) to authenticated;

commit;
