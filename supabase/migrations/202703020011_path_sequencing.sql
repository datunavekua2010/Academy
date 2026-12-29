-- Derive linear prerequisites from curriculum order (idempotent).
insert into academy_private.learning_path_prerequisites (grade, topic_id, required_topic_id)
select c.grade, c.topic_id, p.topic_id
from public.curriculum_topics c
join public.curriculum_topics p on p.grade = c.grade and p.position = c.position - 1
on conflict do nothing;

create or replace function public.record_lesson_completion(p_lesson_id text)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  actor uuid := (select auth.uid());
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

  select m.grade, m.topic_id into v_grade, v_topic
  from academy_private.lesson_practice_mappings m
  where split_part(m.lesson_id, '@', 1) = p_lesson_id
  limit 1;

  if v_grade is null or v_topic is null then
    raise exception 'Unknown lesson';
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
  if academy_private.has_role('teacher') or academy_private.has_role('admin') or academy_private.has_role('parent') then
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

create or replace function public.student_path_state()
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  actor uuid := (select auth.uid());
  v_grade smallint;
  result jsonb;
begin
  if actor is null then
    return '[]'::jsonb;
  end if;

  select grade into v_grade from public.student_grades where student_id = actor;
  if v_grade is null then
    return '[]'::jsonb;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'topicId', t.topic_id,
    'title', t.title,
    'position', t.position,
    'status', case
      when exists (
        select 1 from public.student_progress sp
        where sp.student_id = actor and sp.grade = v_grade and sp.topic_id = t.topic_id
          and sp.summary->>'status' = 'complete'
      ) then 'done'
      when not exists (
        select 1 from academy_private.learning_path_prerequisites p
        where p.grade = v_grade and p.topic_id = t.topic_id
      ) then 'current'
      when not exists (
        select 1 from academy_private.learning_path_prerequisites p
        where p.grade = v_grade and p.topic_id = t.topic_id
          and not exists (
            select 1 from public.student_progress sp
            where sp.student_id = actor and sp.grade = v_grade
              and sp.topic_id = p.required_topic_id
              and sp.summary->>'status' = 'complete'
          )
      ) then 'current'
      else 'locked'
    end,
    'prerequisite', (
      select p.required_topic_id
      from academy_private.learning_path_prerequisites p
      where p.grade = v_grade and p.topic_id = t.topic_id
      limit 1
    ),
    'lessons', (
      select count(distinct split_part(m.lesson_id, '@', 1))
      from academy_private.lesson_practice_mappings m
      where m.grade = v_grade and m.topic_id = t.topic_id
    )
  ) order by t.position), '[]'::jsonb) into result
  from public.curriculum_topics t
  where t.grade = v_grade;

  return coalesce(result, '[]'::jsonb);
exception when others then
  return '[]'::jsonb;
end;
$function$;

revoke all on function public.record_lesson_completion(text) from public;
revoke execute on function public.record_lesson_completion(text) from anon;
grant execute on function public.record_lesson_completion(text) to authenticated;

revoke all on function public.student_can_access_lesson(text) from public;
revoke execute on function public.student_can_access_lesson(text) from anon;
grant execute on function public.student_can_access_lesson(text) to authenticated;

revoke all on function public.student_path_state() from public;
revoke execute on function public.student_path_state() from anon;
grant execute on function public.student_path_state() to authenticated;

insert into supabase_migrations.schema_migrations (version, name)
select '202703020011','path_sequencing'
where not exists (select 1 from supabase_migrations.schema_migrations where version='202703020011');
