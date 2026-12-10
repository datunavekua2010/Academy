create or replace function public.record_lesson_completion(p_lesson_id text)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  actor uuid := (select auth.uid());
  v_student_grade smallint;
  v_grade smallint;
  v_topic text;
  v_subunit text;
  v_existing jsonb;
  v_completed jsonb;
  v_total integer;
  v_status text;
begin
  if actor is null then raise exception 'Not authorized'; end if;
  if not academy_private.child_actor_permitted() then raise exception 'Not authorized'; end if;
  if not exists (select 1 from public.user_roles where user_id = actor and role = 'student') then
    raise exception 'Not authorized';
  end if;

  select grade into v_student_grade
  from public.student_grades
  where student_id = actor;

  if v_student_grade is null then
    raise exception 'Not authorized';
  end if;

  -- The lesson must exist in the student's own grade.
  select m.grade, m.topic_id into v_grade, v_topic
  from academy_private.lesson_practice_mappings m
  where split_part(m.lesson_id, '@', 1) = p_lesson_id
    and m.grade = v_student_grade
  limit 1;

  if v_grade is null or v_topic is null then
    raise exception 'Unknown lesson';
  end if;

  -- Acquire the same advisory lock student_learning_path uses, then check access.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('academy.learning_path:' || actor::text, 0));

  if not public.student_can_access_lesson(p_lesson_id) then
    raise exception 'Lesson not accessible';
  end if;

  select subunit_id into v_subunit
  from public.curriculum_subunits
  where grade = v_grade and topic_id = v_topic
  order by position
  limit 1;

  if v_subunit is null then
    raise exception 'Unknown lesson';
  end if;

  select summary into v_existing
  from public.student_progress
  where student_id = actor and grade = v_grade and topic_id = v_topic and subunit_id = v_subunit;

  -- Idempotent: already completed is a no-op.
  if v_existing is not null
     and coalesce(v_existing->'completedLessons', '[]'::jsonb) @> jsonb_build_array(p_lesson_id) then
    return true;
  end if;

  select coalesce(jsonb_agg(l), '[]'::jsonb) into v_completed
  from (
    select distinct l
    from (
      select jsonb_array_elements_text(coalesce(v_existing->'completedLessons', '[]'::jsonb)) as l
      union
      select p_lesson_id
    ) x
  ) y;

  select count(distinct split_part(m.lesson_id, '@', 1)) into v_total
  from academy_private.lesson_practice_mappings m
  where m.grade = v_grade and m.topic_id = v_topic;

  if v_total > 0 and jsonb_array_length(v_completed) >= v_total then
    v_status := 'complete';
  else
    v_status := 'in_progress';
  end if;

  insert into public.student_progress (student_id, grade, topic_id, subunit_id, summary)
  values (actor, v_grade, v_topic, v_subunit,
          coalesce(v_existing, '{}'::jsonb) || jsonb_build_object('completedLessons', v_completed, 'status', v_status))
  on conflict (student_id, grade, topic_id, subunit_id) do update
  set summary = coalesce(public.student_progress.summary, '{}'::jsonb)
                || jsonb_build_object('completedLessons', v_completed, 'status', v_status),
      updated_at = now();

  return true;
exception when others then
  raise;
end;
$function$;

revoke all on function public.record_lesson_completion(text) from public;
revoke execute on function public.record_lesson_completion(text) from anon;
grant execute on function public.record_lesson_completion(text) to authenticated;
