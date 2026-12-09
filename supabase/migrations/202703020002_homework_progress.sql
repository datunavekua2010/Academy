-- Per-lesson homework progress tracking on homework_assignments.
-- Additive only: no DROP, no RENAME, no type changes, no row updates.
begin;

-- lesson_id is a soft reference to the code catalog (src/lessons/catalog.ts).
-- Lessons are not stored in a table, so there is intentionally no FK.
comment on column public.homework_assignments.lesson_id is
  'Soft reference to a lesson id in src/lessons/catalog.ts (e.g. g3-u01-l1). Not an FK because lessons live in code, not in a table.';

-- Progress columns. All nullable except the two that already carry NOT NULL
-- defaults in the live schema.
alter table public.homework_assignments
  add column if not exists lesson_id text;

alter table public.homework_assignments
  add column if not exists assigned_at timestamptz not null default now();

alter table public.homework_assignments
  add column if not exists due_at timestamptz;

alter table public.homework_assignments
  add column if not exists started_at timestamptz;

alter table public.homework_assignments
  add column if not exists completed_at timestamptz;

alter table public.homework_assignments
  add column if not exists score_correct integer;

alter table public.homework_assignments
  add column if not exists score_total integer;

alter table public.homework_assignments
  add column if not exists answers jsonb;

-- The existing status column tracks publication state (published/cancelled).
-- Lesson progress uses its own column so publication semantics are preserved.
alter table public.homework_assignments
  add column if not exists progress_status text not null default 'assigned';

-- Keep due_at nullable for progress rows that have no deadline.
alter table public.homework_assignments
  alter column due_at drop not null;

-- Constraints.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'homework_assignments_progress_status_check'
  ) then
    alter table public.homework_assignments
      add constraint homework_assignments_progress_status_check
      check (progress_status in ('assigned', 'in_progress', 'completed', 'overdue'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'homework_assignments_score_correct_nonnegative'
  ) then
    alter table public.homework_assignments
      add constraint homework_assignments_score_correct_nonnegative
      check (score_correct is null or score_correct >= 0);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'homework_assignments_score_total_positive'
  ) then
    alter table public.homework_assignments
      add constraint homework_assignments_score_total_positive
      check (score_total is null or score_total > 0);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'homework_assignments_score_bounds'
  ) then
    alter table public.homework_assignments
      add constraint homework_assignments_score_bounds
      check (score_correct is null or score_total is null or score_correct <= score_total);
  end if;
end $$;

-- Indexes.
create index if not exists homework_assignments_lesson_id_idx
  on public.homework_assignments (lesson_id);

create index if not exists homework_assignments_student_progress_idx
  on public.homework_assignments (student_id, progress_status);

create index if not exists homework_assignments_student_completed_idx
  on public.homework_assignments (student_id, completed_at desc);

-- RLS: child-facing progress. No anonymous access (RLS stays enabled).
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'homework_assignments'
      and policyname = 'homework_progress_child_select'
  ) then
    create policy homework_progress_child_select
      on public.homework_assignments
      for select
      to authenticated
      using (student_id = (select auth.uid()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'homework_assignments'
      and policyname = 'homework_progress_child_update'
  ) then
    create policy homework_progress_child_update
      on public.homework_assignments
      for update
      to authenticated
      using (student_id = (select auth.uid()))
      with check (student_id = (select auth.uid()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'homework_assignments'
      and policyname = 'homework_progress_parent_select'
  ) then
    create policy homework_progress_parent_select
      on public.homework_assignments
      for select
      to authenticated
      using (
        academy_private.has_role('parent')
        and exists (
          select 1
          from public.parent_students ps
          where ps.parent_id = (select auth.uid())
            and ps.student_id = public.homework_assignments.student_id
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'homework_assignments'
      and policyname = 'homework_progress_teacher_select'
  ) then
    create policy homework_progress_teacher_select
      on public.homework_assignments
      for select
      to authenticated
      using (
        academy_private.has_role('teacher')
        and (
          assigned_by = (select auth.uid())
          or academy_private.can_teach(student_id)
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'homework_assignments'
      and policyname = 'homework_progress_teacher_update'
  ) then
    create policy homework_progress_teacher_update
      on public.homework_assignments
      for update
      to authenticated
      using (
        academy_private.has_role('teacher')
        and assigned_by = (select auth.uid())
      )
      with check (
        academy_private.has_role('teacher')
        and assigned_by = (select auth.uid())
      );
  end if;
end $$;

-- Completion helper (not a trigger).
create or replace function public.complete_homework(
  p_homework_id uuid,
  p_correct integer,
  p_total integer,
  p_answers jsonb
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
  if p_homework_id is null then
    raise exception 'Invalid homework id';
  end if;
  if p_correct is not null and p_correct < 0 then
    raise exception 'Invalid score';
  end if;
  if p_total is not null and p_total <= 0 then
    raise exception 'Invalid total';
  end if;
  if p_correct is not null and p_total is not null and p_correct > p_total then
    raise exception 'Invalid score';
  end if;

  select student_id into v_student
  from public.homework_assignments
  where id = p_homework_id;

  if v_student is null then
    raise exception 'Homework not found';
  end if;

  if actor is null then
    if coalesce(current_setting('role', true), '') <> 'service_role' then
      raise exception 'Not authorized';
    end if;
  else
    if not (
      v_student = actor
      or exists (
        select 1
        from public.parent_students ps
        where ps.parent_id = actor
          and ps.student_id = v_student
      )
    ) then
      raise exception 'Not authorized';
    end if;
  end if;

  update public.homework_assignments
     set progress_status = 'completed',
         completed_at = coalesce(completed_at, now()),
         score_correct = p_correct,
         score_total = p_total,
         answers = p_answers,
         started_at = coalesce(started_at, now())
   where id = p_homework_id;
end;
$function$;

revoke all on function public.complete_homework(uuid, integer, integer, jsonb) from public;
grant execute on function public.complete_homework(uuid, integer, integer, jsonb) to authenticated;
grant execute on function public.complete_homework(uuid, integer, integer, jsonb) to service_role;

commit;
