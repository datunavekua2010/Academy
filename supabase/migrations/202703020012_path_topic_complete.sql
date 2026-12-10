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

  -- Every prerequisite topic must be fully completed: every distinct base lesson
  -- mapped to it must have a recorded completion. A topic with zero mapped
  -- lessons never counts as satisfied.
  if exists (
    select 1
    from academy_private.learning_path_prerequisites p
    where p.grade = v_grade and p.topic_id = v_topic
      and not (
        (select count(distinct split_part(m.lesson_id, '@', 1))
         from academy_private.lesson_practice_mappings m
         where m.grade = v_grade and m.topic_id = p.required_topic_id) > 0
        and
        (select count(distinct c.lesson_id)
         from (
           select jsonb_array_elements_text(coalesce(sp.summary->'completedLessons', '[]'::jsonb)) as lesson_id
           from public.student_progress sp
           where sp.student_id = actor
             and sp.grade = v_grade
             and sp.topic_id = p.required_topic_id
         ) c
         where c.lesson_id in (
           select split_part(m.lesson_id, '@', 1)
           from academy_private.lesson_practice_mappings m
           where m.grade = v_grade and m.topic_id = p.required_topic_id
         )) >=
        (select count(distinct split_part(m.lesson_id, '@', 1))
         from academy_private.lesson_practice_mappings m
         where m.grade = v_grade and m.topic_id = p.required_topic_id)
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
