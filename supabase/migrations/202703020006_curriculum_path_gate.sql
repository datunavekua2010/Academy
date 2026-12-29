begin;

-- Students see only topics in their own active path.
-- Teachers, parents and admins keep full curriculum access.
drop policy if exists topics_read on public.curriculum_topics;
create policy topics_read on public.curriculum_topics
  for select to authenticated
  using (
    academy_private.has_role('teacher')
    or academy_private.has_role('admin')
    or academy_private.has_role('parent')
    or exists (
      select 1
      from academy_private.learning_path_cycles c
      cross join lateral jsonb_array_elements(c.ordered_topics) t
      where c.student_id = (select auth.uid())
        and c.status = 'active'
        and t->>'id' = curriculum_topics.topic_id
    )
  );

drop policy if exists subunits_read on public.curriculum_subunits;
create policy subunits_read on public.curriculum_subunits
  for select to authenticated
  using (
    academy_private.has_role('teacher')
    or academy_private.has_role('admin')
    or academy_private.has_role('parent')
    or exists (
      select 1
      from academy_private.learning_path_cycles c
      cross join lateral jsonb_array_elements(c.ordered_topics) t
      where c.student_id = (select auth.uid())
        and c.status = 'active'
        and t->>'id' = curriculum_subunits.topic_id
    )
  );

drop policy if exists units_read on public.curriculum_units;
create policy units_read on public.curriculum_units
  for select to authenticated
  using (
    academy_private.has_role('teacher')
    or academy_private.has_role('admin')
    or academy_private.has_role('parent')
    or exists (
      select 1
      from academy_private.learning_path_cycles c
      cross join lateral jsonb_array_elements(c.ordered_topics) t
      where c.student_id = (select auth.uid())
        and c.status = 'active'
        and t->>'id' = curriculum_units.topic_id
    )
  );

-- One question the client can ask: may I open this lesson?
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
      where m.lesson_id = p_lesson_id
        and t->>'id' = m.topic_id
    );
$function$;

revoke all on function public.student_can_access_lesson(text) from public;
revoke execute on function public.student_can_access_lesson(text) from anon;
grant execute on function public.student_can_access_lesson(text) to authenticated;

insert into supabase_migrations.schema_migrations (version, name)
select '202703020006','curriculum_path_gate'
where not exists (select 1 from supabase_migrations.schema_migrations where version='202703020006');

commit;
