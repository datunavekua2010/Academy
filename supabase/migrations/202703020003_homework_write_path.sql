begin;

-- (1) Children save partial progress. Score and completion stay with
--     complete_homework, so a child cannot forge marks.
create or replace function public.save_homework_progress(
  p_homework_id uuid,
  p_answers jsonb
)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_student uuid;
  v_status  text;
  actor     uuid := (select auth.uid());
begin
  if p_homework_id is null then
    raise exception 'Invalid homework id';
  end if;

  select student_id, progress_status into v_student, v_status
  from public.homework_assignments where id = p_homework_id;

  if v_student is null then
    raise exception 'Homework not found';
  end if;

  if actor is null then
    raise exception 'Not authorized';
  end if;

  -- Mirrors the restrictive child_actor_current_consent policy that
  -- SECURITY DEFINER would otherwise bypass: live session, current consent.
  if not academy_private.child_actor_permitted() then
    raise exception 'Not authorized';
  end if;

  if not (
    v_student = actor
    or exists (select 1 from public.parent_students ps
               where ps.parent_id = actor and ps.student_id = v_student)
  ) then
    raise exception 'Not authorized';
  end if;

  if v_status = 'completed' then
    raise exception 'Homework already completed';
  end if;

  update public.homework_assignments
     set answers = coalesce(p_answers, answers),
         progress_status = 'in_progress',
         started_at = coalesce(started_at, now())
   where id = p_homework_id;
end;
$function$;

revoke all on function public.save_homework_progress(uuid, jsonb) from public;
grant execute on function public.save_homework_progress(uuid, jsonb) to authenticated;
grant execute on function public.save_homework_progress(uuid, jsonb) to service_role;

-- (2) complete_homework had the same consent bypass. Close it identically.
--     Everything else about the function is unchanged.
create or replace function public.complete_homework(
  p_homework_id uuid, p_correct integer, p_total integer, p_answers jsonb
)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_student uuid;
  actor uuid := (select auth.uid());
begin
  if p_homework_id is null then raise exception 'Invalid homework id'; end if;
  if p_correct is not null and p_correct < 0 then raise exception 'Invalid score'; end if;
  if p_total is not null and p_total <= 0 then raise exception 'Invalid total'; end if;
  if p_correct is not null and p_total is not null and p_correct > p_total then
    raise exception 'Invalid score';
  end if;

  select student_id into v_student
  from public.homework_assignments where id = p_homework_id;
  if v_student is null then raise exception 'Homework not found'; end if;

  if actor is null then
    if coalesce(current_setting('role', true), '') <> 'service_role' then
      raise exception 'Not authorized';
    end if;
  else
    if not academy_private.child_actor_permitted() then
      raise exception 'Not authorized';
    end if;
    if not (
      v_student = actor
      or exists (select 1 from public.parent_students ps
                 where ps.parent_id = actor and ps.student_id = v_student)
    ) then
      raise exception 'Not authorized';
    end if;
  end if;

  update public.homework_assignments
     set progress_status = 'completed',
         completed_at = coalesce(completed_at, now()),
         score_correct = p_correct,
         score_total = p_total,
         answers = coalesce(p_answers, answers),
         started_at = coalesce(started_at, now())
   where id = p_homework_id;
end;
$function$;

revoke all on function public.complete_homework(uuid, integer, integer, jsonb) from public;
grant execute on function public.complete_homework(uuid, integer, integer, jsonb) to authenticated;
grant execute on function public.complete_homework(uuid, integer, integer, jsonb) to service_role;

insert into supabase_migrations.schema_migrations (version, name)
select '202703020003', 'homework_write_path'
where not exists (select 1 from supabase_migrations.schema_migrations
                  where version = '202703020003');

commit;
