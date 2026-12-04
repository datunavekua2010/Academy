-- Separate, client-scored diagnostic observations. No changes to practice attempts.
-- This migration is staged for review; it does not grant parents additional access.
create table public.adaptive_diagnostic_results (
  student_id uuid not null references public.profiles(id),
  diagnostic_id uuid not null,
  grade smallint not null check (grade between 1 and 8),
  topic_id text not null,
  subunit_id text not null,
  result jsonb not null check (jsonb_typeof(result) = 'object' and pg_column_size(result) <= 16384),
  created_at timestamptz not null default now(),
  primary key (student_id, diagnostic_id),
  foreign key (grade, topic_id, subunit_id) references public.curriculum_subunits(grade, topic_id, subunit_id)
);
create index adaptive_diagnostic_results_student_created on public.adaptive_diagnostic_results(student_id, created_at desc);
alter table public.adaptive_diagnostic_results enable row level security;
revoke all on public.adaptive_diagnostic_results from public, anon, authenticated;
grant select on public.adaptive_diagnostic_results to authenticated;
grant insert (student_id, diagnostic_id, grade, topic_id, subunit_id, result) on public.adaptive_diagnostic_results to authenticated;
create policy adaptive_diagnostic_read on public.adaptive_diagnostic_results for select to authenticated
using ((student_id=(select auth.uid()) and academy_private.has_role('student')) or academy_private.can_teach(student_id));
create policy adaptive_diagnostic_insert on public.adaptive_diagnostic_results for insert to authenticated
with check (student_id=(select auth.uid()) and academy_private.has_role('student'));
