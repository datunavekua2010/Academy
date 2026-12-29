create or replace function public.student_can_access_lesson(p_lesson_id text)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select
    academy_private.has_role('teacher')
    or academy_private.has_role('admin')
    or academy_private.has_role('parent')
    or exists (
      select 1
      from academy_private.lesson_practice_mappings m
      join academy_private.learning_path_cycles c
        on c.student_id = (select auth.uid()) and c.status = 'active'
      cross join lateral jsonb_array_elements(c.ordered_topics) t
      where split_part(m.lesson_id, '@', 1) = p_lesson_id
        and t->>'id' = m.topic_id
    );
$function$;

revoke all on function public.student_can_access_lesson(text) from public;
revoke execute on function public.student_can_access_lesson(text) from anon;
grant execute on function public.student_can_access_lesson(text) to authenticated;

insert into supabase_migrations.schema_migrations (version, name)
select '202703020010','lesson_access_base_id'
where not exists (select 1 from supabase_migrations.schema_migrations where version='202703020010');
