-- Completes the teaching flow:
-- 1. Optional homework deadline.
-- 2. Teacher lesson start/end with a short join code; in-class full access.
-- 3. Student access state (in lesson / paid plan) for the free-practice gate.
-- 4. Parent plan status and weekly report.
begin;

-- ---------------------------------------------------------------------------
-- 1. Optional homework deadline
-- ---------------------------------------------------------------------------
create or replace function public.teacher_homework_create(p_request uuid, p_student uuid, p_title text, p_instructions text, p_due timestamptz, p_subtopics jsonb)
returns uuid[] language plpgsql security definer set search_path = '' as $$
declare teacher uuid := (select auth.uid()); payload jsonb; digest bytea; prior academy_private.homework_requests%rowtype;
  item jsonb; g integer; topic text; sub text; ids uuid[] := '{}'; new_id uuid; seen text[] := '{}'; refkey text;
begin
  if teacher is null or p_request is null or p_student is null or not academy_private.has_role('teacher') then raise exception 'Not authorized or invalid request'; end if;
  if p_title is null or char_length(btrim(p_title)) not between 1 and 120 or p_instructions is null or char_length(btrim(p_instructions)) > 1000 or (p_due is not null and not isfinite(p_due)) or p_subtopics is null or jsonb_typeof(p_subtopics) <> 'array' or jsonb_array_length(p_subtopics) not between 1 and 50 or pg_column_size(p_subtopics) > 16000 then raise exception 'Invalid request'; end if;
  payload := jsonb_build_object('student',p_student,'title',btrim(p_title),'instructions',btrim(p_instructions),'due_epoch',extract(epoch from p_due),'subtopics',p_subtopics);
  -- Keep only a canonical SHA-256 digest in the retry ledger, not a second
  -- copy of student details/instructions. This is not encryption.
  digest := pg_catalog.sha256(pg_catalog.convert_to(payload::text,'UTF8'));
  -- Serialize request-key reuse before pair locks. Revocation never acquires this
  -- request lock. A reused key with different content fails rather than duplicating.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('academy.homework-request:' || teacher::text || ':' || p_request::text,0));
  perform academy_private.lock_authorized_teacher_pair(teacher,p_student);
  select * into prior from academy_private.homework_requests where teacher_id=teacher and request_id=p_request;
  if found then
    if prior.state <> 'published' or prior.payload_digest <> digest then raise exception 'Request already used'; end if;
    return prior.assignment_ids;
  end if;
  if p_due is not null and p_due <= clock_timestamp() then raise exception 'Invalid request'; end if;
  perform academy_private.reserve_homework_request_slot(teacher);
  for item in select value from jsonb_array_elements(p_subtopics) loop
    if jsonb_typeof(item) <> 'object' or jsonb_typeof(item->'grade') <> 'number' or (item->>'grade') !~ '^[1-8]$' or jsonb_typeof(item->'topicId') <> 'string' or jsonb_typeof(item->'subtopicId') <> 'string' or (select count(*) from jsonb_object_keys(item)) <> 3 then raise exception 'Invalid curriculum'; end if;
    g := (item->>'grade')::integer; topic := item->>'topicId'; sub := item->>'subtopicId';
    if char_length(topic) not between 1 and 120 or char_length(sub) not between 1 and 120 then raise exception 'Invalid curriculum'; end if;
    refkey := jsonb_build_array(g,topic,sub)::text;
    if refkey = any(seen) or not exists(select 1 from public.exercise_templates e where e.grade=g and e.topic_id=topic and e.subunit_id=sub) then raise exception 'Invalid curriculum'; end if;
    seen := array_append(seen,refkey);
    insert into public.homework_assignments(student_id,assigned_by,grade,topic_id,subunit_id,due_at,title,instructions,status)
      values(p_student,teacher,g,topic,sub,p_due,btrim(p_title),btrim(p_instructions),'published') returning id into new_id;
    ids := array_append(ids,new_id);
  end loop;
  insert into academy_private.homework_requests(teacher_id,request_id,state,payload_digest,assignment_ids) values(teacher,p_request,'published',digest,ids);
  return ids;
end; $$;

-- ---------------------------------------------------------------------------
-- 2. Lesson sessions (teacher starts a lesson; students join with a code)
-- ---------------------------------------------------------------------------
create table academy_private.lesson_sessions (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms(id) on delete restrict,
  teacher_id uuid not null references public.profiles(id) on delete restrict,
  code text not null check (code ~ '^[A-Z2-9]{6}$'),
  started_at timestamptz not null default clock_timestamp(),
  ends_at timestamptz not null,
  ended_at timestamptz,
  check (ends_at > started_at),
  check (ended_at is null or ended_at >= started_at)
);
create unique index lesson_sessions_one_open_per_classroom on academy_private.lesson_sessions(classroom_id) where ended_at is null;
create unique index lesson_sessions_code_open on academy_private.lesson_sessions(code) where ended_at is null;
create index lesson_sessions_classroom on academy_private.lesson_sessions(classroom_id, started_at desc);

create table academy_private.lesson_participants (
  session_id uuid not null references academy_private.lesson_sessions(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete restrict,
  joined_at timestamptz not null default clock_timestamp(),
  primary key (session_id, student_id)
);
create index lesson_participants_student on academy_private.lesson_participants(student_id, session_id);

alter table academy_private.lesson_sessions enable row level security;
alter table academy_private.lesson_participants enable row level security;
revoke all on academy_private.lesson_sessions, academy_private.lesson_participants from public, anon, authenticated, service_role;

-- True while a lesson is open and the student is either in that classroom or
-- joined the lesson with its code.
create or replace function academy_private.lesson_active(p_student uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_student is not null and exists(
    select 1 from academy_private.lesson_sessions s
    join public.classrooms c on c.id = s.classroom_id and c.archived_at is null
    where s.ended_at is null
      and s.ends_at > statement_timestamp()
      and (
        exists(select 1 from public.classroom_students cs where cs.classroom_id = c.id and cs.student_id = p_student)
        or exists(select 1 from academy_private.lesson_participants lp where lp.session_id = s.id and lp.student_id = p_student)
      )
  );
$$;
revoke all on function academy_private.lesson_active(uuid) from public, anon, authenticated, service_role;
grant execute on function academy_private.lesson_active(uuid) to authenticated;

-- Lesson code: 6 characters from a 32-character alphabet without 0/O/1/I.
create or replace function academy_private.new_lesson_code()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare candidate text;
begin
  loop
    candidate := '';
    for i in 1..6 loop
      candidate := candidate || substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::integer, 1);
    end loop;
    exit when not exists(select 1 from academy_private.lesson_sessions s where s.code = candidate and s.ended_at is null);
  end loop;
  return candidate;
end; $$;
revoke all on function academy_private.new_lesson_code() from public, anon, authenticated, service_role;

create or replace function public.teacher_lesson_start(p_classroom uuid)
returns table(code text, started_at timestamptz, ends_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare actor uuid := (select auth.uid()); v_code text; v_start timestamptz := clock_timestamp(); v_end timestamptz := clock_timestamp() + interval '45 minutes'; sid uuid;
begin
  if actor is null or p_classroom is null or not academy_private.has_role('teacher') then raise exception 'Not authorized'; end if;
  perform 1 from public.classrooms c where c.id = p_classroom and c.teacher_id = actor and c.archived_at is null for update;
  if not found then raise exception 'Classroom unavailable'; end if;
  update academy_private.lesson_sessions s set ended_at = v_start where s.classroom_id = p_classroom and s.ended_at is null and s.started_at <= v_start;
  v_code := academy_private.new_lesson_code();
  insert into academy_private.lesson_sessions(classroom_id, teacher_id, code, started_at, ends_at)
    values(p_classroom, actor, v_code, v_start, v_end) returning id into sid;
  return query select v_code, v_start, v_end;
end; $$;

create or replace function public.teacher_lesson_end(p_classroom uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
begin
  if actor is null or p_classroom is null or not academy_private.has_role('teacher') then raise exception 'Not authorized'; end if;
  if not exists(select 1 from public.classrooms c where c.id = p_classroom and c.teacher_id = actor and c.archived_at is null) then raise exception 'Classroom unavailable'; end if;
  update academy_private.lesson_sessions s set ended_at = clock_timestamp() where s.classroom_id = p_classroom and s.ended_at is null;
  return true;
end; $$;

create or replace function public.teacher_lesson_status(p_classroom uuid)
returns table(active boolean, code text, started_at timestamptz, ends_at timestamptz, joined integer)
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
begin
  if actor is null or p_classroom is null or not academy_private.has_role('teacher') then raise exception 'Not authorized'; end if;
  if not exists(select 1 from public.classrooms c where c.id = p_classroom and c.teacher_id = actor) then raise exception 'Classroom unavailable'; end if;
  return query select true, s.code, s.started_at, s.ends_at,
      (select count(*)::integer from academy_private.lesson_participants lp where lp.session_id = s.id)
    from academy_private.lesson_sessions s
    where s.classroom_id = p_classroom and s.ended_at is null and s.ends_at > statement_timestamp()
    order by s.started_at desc limit 1;
  if not found then
    return query select false, null::text, null::timestamptz, null::timestamptz, 0;
  end if;
end; $$;

-- Normalizes a typed code, finds the open lesson and adds the student to it.
create or replace function public.student_join_lesson(p_code text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare actor uuid := (select auth.uid()); normalized text; sid uuid;
begin
  if actor is null or not academy_private.has_role('student') then raise exception 'Not authorized'; end if;
  if p_code is null then return false; end if;
  normalized := upper(regexp_replace(p_code, '[^A-Za-z0-9]', '', 'g'));
  if normalized !~ '^[A-Z2-9]{6}$' then return false; end if;
  select s.id into sid from academy_private.lesson_sessions s
    join public.classrooms c on c.id = s.classroom_id and c.archived_at is null
    where s.code = normalized and s.ended_at is null and s.ends_at > statement_timestamp()
    limit 1;
  if sid is null then return false; end if;
  insert into academy_private.lesson_participants(session_id, student_id) values(sid, actor) on conflict do nothing;
  return true;
end; $$;

create or replace function public.student_lesson_state()
returns table(active boolean, ends_at timestamptz, classroom_name text)
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := (select auth.uid());
begin
  if actor is null or not academy_private.has_role('student') then raise exception 'Not authorized'; end if;
  return query select true, s.ends_at, c.name
    from academy_private.lesson_sessions s
    join public.classrooms c on c.id = s.classroom_id and c.archived_at is null
    where s.ended_at is null and s.ends_at > statement_timestamp()
      and (
        exists(select 1 from public.classroom_students cs where cs.classroom_id = c.id and cs.student_id = actor)
        or exists(select 1 from academy_private.lesson_participants lp where lp.session_id = s.id and lp.student_id = actor)
      )
    order by s.ends_at desc limit 1;
  if not found then
    return query select false, null::timestamptz, null::text;
  end if;
end; $$;

-- ---------------------------------------------------------------------------
-- 3. In-class access: lesson gate and curriculum policies
-- ---------------------------------------------------------------------------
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

  -- Open teacher lesson: full access to every lesson while the student is in it.
  if actor is not null and academy_private.lesson_active(actor) then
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

drop policy if exists topics_read on public.curriculum_topics;
create policy topics_read on public.curriculum_topics
  for select to authenticated
  using (
    academy_private.has_role('admin')
    or academy_private.has_role('parent')
    or (academy_private.has_role('teacher') and academy_private.teacher_exercise_hours_open())
    or academy_private.student_topic_in_path(curriculum_topics.topic_id)
    or academy_private.lesson_active((select auth.uid()))
  );

drop policy if exists subunits_read on public.curriculum_subunits;
create policy subunits_read on public.curriculum_subunits
  for select to authenticated
  using (
    academy_private.has_role('admin')
    or academy_private.has_role('parent')
    or (academy_private.has_role('teacher') and academy_private.teacher_exercise_hours_open())
    or academy_private.student_topic_in_path(curriculum_subunits.topic_id)
    or academy_private.lesson_active((select auth.uid()))
  );

drop policy if exists units_read on public.curriculum_units;
create policy units_read on public.curriculum_units
  for select to authenticated
  using (
    academy_private.has_role('admin')
    or academy_private.has_role('parent')
    or (academy_private.has_role('teacher') and academy_private.teacher_exercise_hours_open())
    or academy_private.student_topic_in_path(curriculum_units.topic_id)
    or academy_private.lesson_active((select auth.uid()))
  );

-- ---------------------------------------------------------------------------
-- 4. Student access state and parent plan/report
-- ---------------------------------------------------------------------------
create or replace function public.student_access_state()
returns table(in_lesson boolean, paid boolean, plan text, can_free_practice boolean)
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := (select auth.uid()); v_amount integer; v_lesson boolean;
begin
  if actor is null or not academy_private.has_role('student') then raise exception 'Not authorized'; end if;
  select g.amount_tetri into v_amount
    from academy_private.beta_grants g
    join public.parent_students ps on ps.parent_id = g.parent_id
    where ps.student_id = actor
      and g.state = 'active'
      and g.period_start <= statement_timestamp()
      and g.period_end > statement_timestamp()
    order by g.amount_tetri desc, g.period_end desc
    limit 1;
  v_lesson := academy_private.lesson_active(actor);
  return query select v_lesson, v_amount is not null,
    case when v_amount is null then null when v_amount = 1999 then 'solo' when v_amount = 2499 then 'plus' when v_amount = 2999 then 'max' else 'custom' end,
    (v_lesson or v_amount is not null);
end; $$;

create or replace function public.parent_plan_status()
returns table(active boolean, plan text, amount_tetri integer, period_end timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := (select auth.uid()); v_amount integer; v_end timestamptz;
begin
  if actor is null or not academy_private.has_role('parent') then raise exception 'Not authorized'; end if;
  select g.amount_tetri, g.period_end into v_amount, v_end
    from academy_private.beta_grants g
    where g.parent_id = actor
      and g.state = 'active'
      and g.period_start <= statement_timestamp()
      and g.period_end > statement_timestamp()
    order by g.amount_tetri desc, g.period_end desc
    limit 1;
  return query select v_amount is not null,
    case when v_amount is null then null when v_amount = 1999 then 'solo' when v_amount = 2499 then 'plus' when v_amount = 2999 then 'max' else 'custom' end,
    v_amount, v_end;
end; $$;

create or replace function public.parent_weekly_report(p_student uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := (select auth.uid()); since_at timestamptz := statement_timestamp() - interval '7 days'; until_at timestamptz := statement_timestamp();
begin
  if actor is null or p_student is null or not academy_private.has_role('parent')
    or not academy_private.managed_child_permitted(p_student)
    or not exists(select 1 from public.parent_students ps join public.user_roles r on r.user_id = ps.student_id and r.role = 'student'
                  where ps.parent_id = actor and ps.student_id = p_student) then raise exception 'Not authorized'; end if;
  return jsonb_build_object(
    'from', since_at,
    'to', until_at,
    'sessions', (select count(*)::integer from public.exercise_attempts a where a.student_id = p_student and a.created_at >= since_at and a.created_at <= until_at),
    'active_days', (select count(distinct (a.created_at at time zone 'Asia/Tbilisi')::date)::integer from public.exercise_attempts a where a.student_id = p_student and a.created_at >= since_at and a.created_at <= until_at),
    'average_score', (select round(avg(case when jsonb_typeof(a.result->'score') = 'number' and (a.result->>'score')::numeric between 0 and 100 then (a.result->>'score')::numeric end), 1)::float8
                       from public.exercise_attempts a where a.student_id = p_student and a.created_at >= since_at and a.created_at <= until_at),
    'homework_completed', (select count(*)::integer from public.homework_assignments h where h.student_id = p_student and h.progress_status = 'completed' and h.completed_at >= since_at and h.completed_at <= until_at),
    'topics', coalesce((
      select jsonb_agg(jsonb_build_object('topic_id', x.topic_id, 'attempts', x.attempts, 'average_score', x.avg_score) order by x.attempts desc, x.topic_id)
      from (
        select a.topic_id, count(*)::integer as attempts,
          round(avg(case when jsonb_typeof(a.result->'score') = 'number' and (a.result->>'score')::numeric between 0 and 100 then (a.result->>'score')::numeric end), 1)::float8 as avg_score
        from public.exercise_attempts a
        where a.student_id = p_student and a.created_at >= since_at and a.created_at <= until_at
        group by a.topic_id order by count(*) desc, a.topic_id limit 5
      ) x
    ), '[]'::jsonb)
  );
end; $$;

revoke all on function public.teacher_homework_create(uuid,uuid,text,text,timestamptz,jsonb),
  public.teacher_lesson_start(uuid), public.teacher_lesson_end(uuid), public.teacher_lesson_status(uuid),
  public.student_join_lesson(text), public.student_lesson_state(), public.student_access_state(),
  public.parent_plan_status(), public.parent_weekly_report(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.teacher_homework_create(uuid,uuid,text,text,timestamptz,jsonb),
  public.teacher_lesson_start(uuid), public.teacher_lesson_end(uuid), public.teacher_lesson_status(uuid),
  public.student_join_lesson(text), public.student_lesson_state(), public.student_access_state(),
  public.parent_plan_status(), public.parent_weekly_report(uuid)
  to authenticated;

revoke all on function public.student_can_access_lesson(text) from public, anon;
grant execute on function public.student_can_access_lesson(text) to authenticated;

insert into supabase_migrations.schema_migrations(version, name)
  select '202703080001', 'flow_completion'
  where not exists (select 1 from supabase_migrations.schema_migrations where version = '202703080001');

commit;
