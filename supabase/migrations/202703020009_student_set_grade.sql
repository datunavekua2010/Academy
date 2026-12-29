create or replace function public.set_own_grade(p_grade smallint)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  actor uuid := (select auth.uid());
  v_existing smallint;
  v_sealed   timestamptz;
begin
  if p_grade is null or p_grade < 1 or p_grade > 8 then
    raise exception 'Invalid grade';
  end if;
  if actor is null then raise exception 'Not authorized'; end if;
  if not academy_private.child_actor_permitted() then
    raise exception 'Not authorized';
  end if;
  if not exists (select 1 from public.user_roles
                 where user_id = actor and role = 'student') then
    raise exception 'Not authorized';
  end if;

  select grade, assigned_at into v_existing, v_sealed
  from public.student_grades where student_id = actor;

  -- Lock in after the student has real work, so grade cannot be
  -- changed to dodge the path. Changing it before that is harmless.
  if v_existing is not null and exists (
    select 1 from public.student_progress where student_id = actor
    union all
    select 1 from public.homework_assignments
     where student_id = actor and (started_at is not null or completed_at is not null)
  ) then
    raise exception 'Grade locked';
  end if;

  insert into public.student_grades (student_id, grade, assigned_at)
  values (actor, p_grade, now())
  on conflict (student_id) do update
    set grade = excluded.grade, assigned_at = now();

  perform public.student_learning_path(true);
  return true;
end;
$function$;

revoke all on function public.set_own_grade(smallint) from public;
revoke execute on function public.set_own_grade(smallint) from anon;
grant execute on function public.set_own_grade(smallint) to authenticated;

insert into supabase_migrations.schema_migrations (version, name)
select '202703020009','student_set_grade'
where not exists (select 1 from supabase_migrations.schema_migrations where version='202703020009');
