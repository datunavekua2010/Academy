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
    ),
    'completed', (
      select count(distinct split_part(l, '@', 1))
      from jsonb_array_elements_text(coalesce(sp.summary->'completedLessons', '[]'::jsonb)) as l
      where split_part(l, '@', 1) in (
        select distinct split_part(m.lesson_id, '@', 1)
        from academy_private.lesson_practice_mappings m
        where m.grade = v_grade and m.topic_id = t.topic_id
      )
    )
  ) order by t.position), '[]'::jsonb) into result
  from public.curriculum_topics t
  left join public.student_progress sp
    on sp.student_id = actor and sp.grade = v_grade and sp.topic_id = t.topic_id
  where t.grade = v_grade;

  return coalesce(result, '[]'::jsonb);
exception when others then
  return '[]'::jsonb;
end;
$function$;

revoke all on function public.student_path_state() from public;
revoke execute on function public.student_path_state() from anon;
grant execute on function public.student_path_state() to authenticated;
