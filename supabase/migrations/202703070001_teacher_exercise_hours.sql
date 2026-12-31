begin;

-- Teachers can open exercises only from 09:00 up to (not including) 14:30
-- Tbilisi time. Tbilisi is UTC+4 all year with no daylight saving.
-- The check runs in the database, so a browser clock or local code cannot
-- open exercises outside the window.
create or replace function academy_private.teacher_exercise_hours_open(p_at timestamptz default now())
returns boolean
language sql
stable
set search_path = ''
as $$
  select (p_at at time zone 'Asia/Tbilisi')::time >= time '09:00'
     and (p_at at time zone 'Asia/Tbilisi')::time < time '14:30';
$$;

revoke all on function academy_private.teacher_exercise_hours_open(timestamptz) from public, anon;
grant execute on function academy_private.teacher_exercise_hours_open(timestamptz) to authenticated;

-- Path check for one topic, run as the function owner because direct reads of
-- academy_private.learning_path_cycles are not granted to signed-in users.
create or replace function academy_private.student_topic_in_path(p_topic text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from academy_private.learning_path_cycles c
    cross join lateral jsonb_array_elements(c.ordered_topics) t
    where c.student_id = (select auth.uid())
      and c.status = 'active'
      and t->>'id' = p_topic
  );
$$;

revoke all on function academy_private.student_topic_in_path(text) from public, anon;
grant execute on function academy_private.student_topic_in_path(text) to authenticated;

-- Students see only topics in their own active path.
-- Teachers see curriculum data only while the exercise window is open.
-- Parents and admins keep full curriculum access.
drop policy if exists topics_read on public.curriculum_topics;
create policy topics_read on public.curriculum_topics
  for select to authenticated
  using (
    academy_private.has_role('admin')
    or academy_private.has_role('parent')
    or (academy_private.has_role('teacher') and academy_private.teacher_exercise_hours_open())
    or academy_private.student_topic_in_path(curriculum_topics.topic_id)
  );

drop policy if exists subunits_read on public.curriculum_subunits;
create policy subunits_read on public.curriculum_subunits
  for select to authenticated
  using (
    academy_private.has_role('admin')
    or academy_private.has_role('parent')
    or (academy_private.has_role('teacher') and academy_private.teacher_exercise_hours_open())
    or academy_private.student_topic_in_path(curriculum_subunits.topic_id)
  );

drop policy if exists units_read on public.curriculum_units;
create policy units_read on public.curriculum_units
  for select to authenticated
  using (
    academy_private.has_role('admin')
    or academy_private.has_role('parent')
    or (academy_private.has_role('teacher') and academy_private.teacher_exercise_hours_open())
    or academy_private.student_topic_in_path(curriculum_units.topic_id)
  );

-- Exercise templates stay readable for students. Teachers lose access outside the window.
drop policy if exists templates_read on public.exercise_templates;
create policy templates_read on public.exercise_templates
  for select to authenticated
  using (
    not academy_private.has_role('teacher')
    or academy_private.teacher_exercise_hours_open()
  );

-- One question the client can ask: may I open this lesson?
create or replace function public.student_can_access_lesson(p_lesson_id text)
returns boolean
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  actor uuid := (select auth.uid());
  v_grade smallint;
  v_topic text;
begin
  if academy_private.has_role('teacher') then
    return academy_private.teacher_exercise_hours_open();
  end if;

  if academy_private.has_role('admin') or academy_private.has_role('parent') then
    return true;
  end if;

  select m.grade, m.topic_id into v_grade, v_topic
  from academy_private.lesson_practice_mappings m
  where split_part(m.lesson_id, '@', 1) = p_lesson_id
  limit 1;

  if v_grade is null or v_topic is null then
    return false;
  end if;

  -- First topic (no prerequisite) is open.
  if not exists (
    select 1 from academy_private.learning_path_prerequisites p
    where p.grade = v_grade and p.topic_id = v_topic
  ) then
    return true;
  end if;

  if actor is null then
    return false;
  end if;

  -- All required topics must be complete.
  if exists (
    select 1
    from academy_private.learning_path_prerequisites p
    where p.grade = v_grade and p.topic_id = v_topic
      and not exists (
        select 1 from public.student_progress sp
        where sp.student_id = actor
          and sp.grade = v_grade
          and sp.topic_id = p.required_topic_id
          and sp.summary->>'status' = 'complete'
      )
  ) then
    return false;
  end if;

  return true;
exception when others then
  return false;
end;
$function$;

revoke all on function public.student_can_access_lesson(text) from public;
revoke execute on function public.student_can_access_lesson(text) from anon;
grant execute on function public.student_can_access_lesson(text) to authenticated;

-- Server answer for the teacher exercise page. Only a teacher can ask.
create or replace function public.teacher_exercises_open()
returns boolean
language plpgsql
stable
security definer
set search_path to ''
as $function$
begin
  if not academy_private.has_role('teacher') then
    raise exception 'Not authorized';
  end if;
  return academy_private.teacher_exercise_hours_open();
end;
$function$;

revoke all on function public.teacher_exercises_open() from public;
revoke execute on function public.teacher_exercises_open() from anon;
grant execute on function public.teacher_exercises_open() to authenticated;

insert into supabase_migrations.schema_migrations (version, name)
select '202703070001','teacher_exercise_hours'
where not exists (select 1 from supabase_migrations.schema_migrations where version='202703070001');

commit;
