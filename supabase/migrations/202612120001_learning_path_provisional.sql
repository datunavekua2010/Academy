-- REVIEW ONLY. Provisional path storage; apply only after migration-history,
-- curriculum and access review. No client-provided scores or orders are trusted.
begin;

create table academy_private.learning_path_cycles (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete restrict,
  grade smallint not null check (grade between 1 and 7),
  curriculum_version text not null,
  ordered_topics jsonb not null check (jsonb_typeof(ordered_topics) = 'array' and jsonb_array_length(ordered_topics) > 0),
  diagnostic_baseline jsonb not null check (jsonb_typeof(diagnostic_baseline) = 'object'),
  status text not null default 'active' check (status = 'active'),
  created_at timestamptz not null default clock_timestamp(),
  unique (student_id)
);
alter table academy_private.learning_path_cycles enable row level security;
revoke all on academy_private.learning_path_cycles from public, anon, authenticated, service_role;

-- No caller-supplied student, curriculum or scores. Cycles cannot yet be
-- completed/replaced: the verified assessment and completion workflow does not
-- exist. A later reviewed migration must add it without mutating old snapshots.
create function public.student_learning_path(p_create boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); cycle academy_private.learning_path_cycles%rowtype;
        selected_grade smallint; topics jsonb; version text;
begin
  if actor is null or current_setting('transaction_isolation') <> 'read committed' then raise exception 'Unavailable'; end if;
  perform academy_private.lock_role_lifecycle(actor, 'student');
  perform 1 from public.user_roles where user_id = actor and role = 'student' for key share;
  if not found then raise exception 'Unavailable'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('academy.learning_path:' || actor::text, 0));
  select * into cycle from academy_private.learning_path_cycles where student_id = actor;
  if not found and p_create then
    select grade into selected_grade from public.student_grades where student_id = actor;
    if selected_grade is null then raise exception 'Grade unavailable'; end if;
    select jsonb_agg(jsonb_build_object('id', t.topic_id, 'title', t.title, 'position', t.position) order by t.position, t.topic_id)
      into topics from public.curriculum_topics t where t.grade = selected_grade;
    if topics is null then raise exception 'Curriculum unavailable'; end if;
    version := 'topics-md5:' || md5(topics::text);
    insert into academy_private.learning_path_cycles(student_id,grade,curriculum_version,ordered_topics,diagnostic_baseline)
      values(actor,selected_grade,version,topics,jsonb_build_object('status','incomplete','reason','trusted diagnostic unavailable','scores',jsonb_build_object())) returning * into cycle;
  end if;
  if cycle.id is null then return null; end if;
  return jsonb_build_object('id',cycle.id,'grade',cycle.grade,'curriculumVersion',cycle.curriculum_version,
    'topics',cycle.ordered_topics,'baseline',cycle.diagnostic_baseline,'status',cycle.status,'createdAt',cycle.created_at);
end; $$;
revoke all on function public.student_learning_path(boolean) from public, anon, authenticated, service_role;
grant execute on function public.student_learning_path(boolean) to authenticated;
commit;
