begin;

alter table academy_private.role_lifecycle_audit
  drop constraint if exists role_lifecycle_audit_action_check;
alter table academy_private.role_lifecycle_audit
  add constraint role_lifecycle_audit_action_check
  check (action = any (array['role_revoked'::text,'role_restored'::text,'role_granted'::text,'parent_link_revoked'::text,'teacher_codes_retired'::text]));

create or replace function public.admin_grant_academy_role(
  p_target uuid, p_role text, p_reference text
)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare
  actor uuid := (select auth.uid());
  inserted integer;
  placeholder text;
begin
  if actor is null then
    raise exception 'Not authorized or invalid request';
  end if;
  if p_target is null or p_target = actor then
    raise exception 'Not authorized or invalid request';
  end if;
  if p_role is null or p_role not in ('teacher','student','parent','admin') then
    raise exception 'Not authorized or invalid request';
  end if;
  if p_reference is null or length(p_reference) < 8
     or p_reference !~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$' then
    raise exception 'Not authorized or invalid request';
  end if;
  if not academy_private.has_role('admin') then
    raise exception 'Not authorized or invalid request';
  end if;

  -- Target must be a live, confirmed, non-anonymous, non-banned auth user.
  if not exists (
    select 1 from auth.users u
    where u.id = p_target
      and u.email_confirmed_at is not null
      and u.deleted_at is null
      and coalesce(u.is_anonymous, false) = false
      and (u.banned_until is null or u.banned_until <= now())
  ) then
    raise exception 'Not authorized or invalid request';
  end if;

  perform academy_private.lock_role_lifecycle(p_target, p_role);

  perform 1 from public.user_roles
    where user_id = actor and role = 'admin' for key share;
  if not found then
    raise exception 'Not authorized or invalid request';
  end if;

  -- Honour role_lifecycle_epochs for the roles it tracks (teacher/student/parent).
  if p_role in ('teacher','student','parent') then
    insert into academy_private.role_lifecycle_epochs(user_id, role, revision)
    values (p_target, p_role, 1)
    on conflict (user_id, role) do update
      set revision = academy_private.role_lifecycle_epochs.revision + 1;
  end if;

  -- Ensure a profile row exists (placeholder name, matching choose_email_role).
  placeholder := case p_role
    when 'parent' then 'მშობელი'
    when 'student' then 'მოსწავლე'
    when 'teacher' then 'მასწავლებელი'
    else 'ადმინისტრატორი'
  end;
  insert into public.profiles(id, display_name, first_name)
  values (p_target, placeholder, placeholder)
  on conflict (id) do nothing;

  insert into public.user_roles(user_id, role)
  values (p_target, p_role)
  on conflict (user_id, role) do nothing;
  get diagnostics inserted = row_count;

  if inserted > 0 then
    insert into academy_private.role_lifecycle_audit(
      admin_id, target_id, action, target_role, affected, authorization_reference
    ) values (actor, p_target, 'role_granted', p_role, inserted, p_reference);
  end if;

  if inserted > 0 then
    return 'created';
  else
    return 'already_held';
  end if;
end;
$function$;

revoke all on function public.admin_grant_academy_role(uuid, text, text) from public;
revoke execute on function public.admin_grant_academy_role(uuid, text, text) from anon;
grant execute on function public.admin_grant_academy_role(uuid, text, text) to authenticated;

insert into supabase_migrations.schema_migrations (version, name)
select '202703020005', 'admin_grant_academy_role'
where not exists (select 1 from supabase_migrations.schema_migrations where version = '202703020005');

commit;