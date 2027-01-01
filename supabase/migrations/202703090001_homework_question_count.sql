-- Per-homework question count chosen by the teacher.
-- Additive only: one nullable column (old rows keep the 100-point session) and
-- an updated create function with an optional last parameter for compatibility.
begin;

alter table public.homework_assignments
  add column if not exists question_count integer;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'homework_assignments_question_count_check'
  ) then
    alter table public.homework_assignments
      add constraint homework_assignments_question_count_check
      check (question_count is null or question_count between 1 and 100);
  end if;
end $$;

drop function if exists public.teacher_homework_create(uuid, uuid, text, text, timestamptz, jsonb);

create function public.teacher_homework_create(
  p_request uuid,
  p_student uuid,
  p_title text,
  p_instructions text,
  p_due timestamptz,
  p_subtopics jsonb,
  p_question_count integer default null
)
returns uuid[] language plpgsql security definer set search_path = '' as $$
declare teacher uuid := (select auth.uid()); payload jsonb; digest bytea; prior academy_private.homework_requests%rowtype;
  item jsonb; g integer; topic text; sub text; ids uuid[] := '{}'; new_id uuid; seen text[] := '{}'; refkey text;
begin
  if teacher is null or p_request is null or p_student is null or not academy_private.has_role('teacher') then raise exception 'Not authorized or invalid request'; end if;
  if p_title is null or char_length(btrim(p_title)) not between 1 and 120 or p_instructions is null or char_length(btrim(p_instructions)) > 1000 or (p_due is not null and not isfinite(p_due)) or (p_question_count is not null and p_question_count not between 1 and 100) or p_subtopics is null or jsonb_typeof(p_subtopics) <> 'array' or jsonb_array_length(p_subtopics) not between 1 and 50 or pg_column_size(p_subtopics) > 16000 then raise exception 'Invalid request'; end if;
  payload := jsonb_build_object('student',p_student,'title',btrim(p_title),'instructions',btrim(p_instructions),'due_epoch',extract(epoch from p_due),'question_count',p_question_count,'subtopics',p_subtopics);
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
    insert into public.homework_assignments(student_id,assigned_by,grade,topic_id,subunit_id,due_at,title,instructions,status,question_count)
      values(p_student,teacher,g,topic,sub,p_due,btrim(p_title),btrim(p_instructions),'published',p_question_count) returning id into new_id;
    ids := array_append(ids,new_id);
  end loop;
  insert into academy_private.homework_requests(teacher_id,request_id,state,payload_digest,assignment_ids) values(teacher,p_request,'published',digest,ids);
  return ids;
end; $$;

revoke all on function public.teacher_homework_create(uuid,uuid,text,text,timestamptz,jsonb,integer) from public, anon, authenticated, service_role;
grant execute on function public.teacher_homework_create(uuid,uuid,text,text,timestamptz,jsonb,integer) to authenticated;

commit;
