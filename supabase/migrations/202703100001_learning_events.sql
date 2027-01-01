-- Append-only learning-event log (Prompt 2).
-- Stores client-observed events with client time (`occurred_at`) and separate
-- server ingestion time (`created_at`). Correctness is client-reported and is
-- NOT server-verified by this migration. Historical rows are never updated.
begin;

create table public.learning_events (
  student_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid not null,
  session_id text,
  event_type text not null check (event_type in (
    'session_started', 'answer_submitted', 'hint_opened', 'question_skipped',
    'session_ended', 'lesson_check_answered', 'lesson_completed'
  )),
  occurred_at timestamptz not null,
  created_at timestamptz not null default now(),
  grade smallint not null check (grade between 1 and 9),
  topic_id text,
  subunit_id text,
  template_id text,
  question_id text,
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) <= 16384),
  primary key (student_id, event_id),
  check (occurred_at >= '2000-01-01T00:00:00Z'::timestamptz and occurred_at < '2100-01-01T00:00:00Z'::timestamptz),
  check (session_id is null or char_length(session_id) between 1 and 120),
  check (template_id is null or char_length(template_id) between 1 and 120),
  check (question_id is null or char_length(question_id) between 1 and 160),
  -- Subtopic context is a pair: both present or both absent (lesson events have none).
  check ((topic_id is null and subunit_id is null) or (topic_id is not null and subunit_id is not null)),
  check (topic_id is null or char_length(topic_id) between 1 and 120),
  check (subunit_id is null or char_length(subunit_id) between 1 and 120),
  -- Practice events belong to an explicit session and subtopic.
  check (event_type not in ('session_started','answer_submitted','hint_opened','question_skipped','session_ended')
    or (session_id is not null and topic_id is not null and subunit_id is not null)),
  -- Required per-event payload fields; malformed or unsupported payloads are rejected.
  -- Use coalesce so a missing key can never make the CHECK evaluate to NULL (which passes).
  check (case event_type
    when 'session_started' then coalesce(payload->>'purpose','') in ('practice','homework')
      and payload ? 'questionLimit'
      and coalesce(jsonb_typeof(payload->'questionLimit'),'') in ('number','null')
    when 'answer_submitted' then coalesce(jsonb_typeof(payload->'answer'),'') = 'string'
      and coalesce(jsonb_typeof(payload->'correct'),'') = 'boolean'
      and coalesce(jsonb_typeof(payload->'attempt'),'') = 'number'
      and coalesce(jsonb_typeof(payload->'hintUsed'),'') = 'boolean'
    when 'hint_opened' then coalesce(jsonb_typeof(payload->'hintId'),'') = 'string'
      and payload ? 'level'
      and coalesce(jsonb_typeof(payload->'level'),'') in ('number','null')
    when 'question_skipped' then coalesce(jsonb_typeof(payload->'attemptedBefore'),'') = 'boolean'
    when 'session_ended' then coalesce(jsonb_typeof(payload->'completed'),'') = 'boolean'
      and coalesce(payload->>'reason','') in ('completed','stopped','exhausted')
    when 'lesson_check_answered' then coalesce(jsonb_typeof(payload->'lessonId'),'') = 'string'
      and coalesce(jsonb_typeof(payload->'checkId'),'') = 'string'
      and coalesce(jsonb_typeof(payload->'correct'),'') = 'boolean'
      and coalesce(jsonb_typeof(payload->'attempt'),'') = 'number'
    when 'lesson_completed' then coalesce(jsonb_typeof(payload->'lessonId'),'') = 'string'
      and coalesce(payload->>'status','') = 'completed'
    else false
  end),
  foreign key (grade, topic_id, subunit_id) references public.curriculum_subunits(grade, topic_id, subunit_id)
);

-- Chronological retrieval for one student (uses the stable event id as tie-breaker).
create index learning_events_student_time on public.learning_events(student_id, occurred_at, event_id);
create index learning_events_student_session on public.learning_events(student_id, session_id, occurred_at, event_id)
  where session_id is not null;

alter table public.learning_events enable row level security;
revoke all on public.learning_events from public, anon, authenticated, service_role;
grant select on public.learning_events to authenticated;
grant insert (student_id, event_id, session_id, event_type, occurred_at, grade, topic_id, subunit_id, template_id, question_id, payload)
  on public.learning_events to authenticated;

-- A student reads only their own events; linked teachers may read for teaching.
create policy learning_events_read on public.learning_events for select to authenticated
using (
  (student_id = (select auth.uid()) and academy_private.has_role('student'))
  or academy_private.can_teach(student_id)
);
-- A student inserts events only for their own authorized student identity.
create policy learning_events_insert on public.learning_events for insert to authenticated
with check (
  student_id = (select auth.uid())
  and academy_private.has_role('student')
  and academy_private.child_actor_permitted()
);

-- No update or delete grants or policies exist for browser roles.

commit;
