-- Forward-only Grade 9 constraint and server-function support.
-- Preserves existing rows, defaults, policies and behaviour. Writes are not
-- broadened: only the grade range changes from 1-8 to 1-9.
begin;

alter table public.student_grades drop constraint student_grades_grade_check, add constraint student_grades_grade_check check (grade between 1 and 9);
alter table public.curriculum_topics drop constraint curriculum_topics_grade_check, add constraint curriculum_topics_grade_check check (grade between 1 and 9);
alter table public.classrooms drop constraint classrooms_grade_check, add constraint classrooms_grade_check check (grade between 1 and 9);
alter table academy_private.learning_path_cycles drop constraint learning_path_cycles_grade_check, add constraint learning_path_cycles_grade_check check (grade between 1 and 9);
alter table academy_private.diagnostic_tests drop constraint diagnostic_tests_grade_check, add constraint diagnostic_tests_grade_check check (grade between 1 and 9);
alter table public.adaptive_diagnostic_results drop constraint adaptive_diagnostic_results_grade_check, add constraint adaptive_diagnostic_results_grade_check check (grade between 1 and 9);

create or replace function public.admin_provision_academy_profile(p_request uuid,p_target uuid,p_role text,p_display_name text,p_first_name text,p_grade smallint,p_reference text)
returns uuid language plpgsql security definer set search_path='' as $$
declare actor uuid := (select auth.uid()); digest bytea; prior academy_private.profile_provision_audit%rowtype;
begin
  if current_setting('transaction_isolation') <> 'read committed' then raise exception 'Read committed required' using errcode='40001'; end if;
  if actor is null or p_request is null or p_target is null or actor=p_target or p_role is null or p_role not in ('teacher','student','parent')
    or p_display_name is null or char_length(btrim(p_display_name)) not between 1 and 200
    or p_first_name is null or char_length(btrim(p_first_name)) not between 1 and 100
    or (p_role='student' and (p_grade is null or p_grade not between 1 and 9)) or (p_role<>'student' and p_grade is not null)
    or p_reference is null or p_reference !~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$' or not academy_private.has_role('admin') then
    raise exception 'Not authorized or invalid request';
  end if;
  -- A digest is for equality checking only; it is not anonymization.
  digest := pg_catalog.sha256(pg_catalog.convert_to(pg_catalog.jsonb_build_array(p_target,p_role,btrim(p_display_name),btrim(p_first_name),p_grade,p_reference)::text,'UTF8'));
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('academy.profile-request:' || actor::text || ':' || p_request::text,0));
  perform 1 from public.user_roles where user_id=actor and role='admin' for key share;
  if not found then raise exception 'Not authorized or invalid request'; end if;
  select * into prior from academy_private.profile_provision_audit where admin_id=actor and request_id=p_request;
  if found then
    if prior.payload_digest<>digest or prior.target_id<>p_target then raise exception 'Request already used'; end if;
    return prior.target_id;
  end if;
  if exists(select 1 from academy_private.profile_provision_fences where admin_id=actor and request_id=p_request) then raise exception 'Request abandoned'; end if;
  -- Different request IDs for the same target must not both create a profile.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('academy.profile-target:' || p_target::text,0));
  -- Require a confirmed, active non-anonymous Auth account at provision time.
  -- This is not identity/custody verification or ongoing session revocation.
  perform 1 from auth.users where id=p_target and email_confirmed_at is not null
    and (banned_until is null or banned_until<=clock_timestamp()) and deleted_at is null
    and not coalesce(is_anonymous,false) for share;
  if not found then raise exception 'Auth account unavailable'; end if;
  insert into public.profiles(id,display_name,first_name) values(p_target,btrim(p_display_name),btrim(p_first_name));
  insert into public.user_roles(user_id,role) values(p_target,p_role);
  if p_role='student' then insert into public.student_grades(student_id,grade) values(p_target,p_grade); end if;
  insert into academy_private.profile_provision_audit(admin_id,request_id,target_id,payload_digest,authorization_reference)
    values(actor,p_request,p_target,digest,p_reference);
  return p_target;
end; $$;

create or replace function public.teacher_classroom_save(p_id uuid, p_name text, p_grade smallint, p_description text, p_revision bigint)
returns uuid language plpgsql security definer set search_path = '' as $$
declare result uuid;
begin
  if not academy_private.has_role('teacher') then raise exception 'Not authorized'; end if;
  if p_name is null or p_name !~ '[^[:space:]]' or char_length(p_name) > 100 or p_description is null or char_length(p_description) > 500 or (p_grade is not null and (p_grade < 1 or p_grade > 9)) then raise exception 'Invalid classroom'; end if;
  if p_id is null then
    if p_revision is not null then raise exception 'Invalid revision'; end if;
    insert into public.classrooms(teacher_id,name,grade,description) values ((select auth.uid()),p_name,p_grade,p_description) returning id into result;
  else
    update public.classrooms c set name=p_name,grade=p_grade,description=p_description,updated_at=clock_timestamp(),revision=c.revision+1
      where c.id=p_id and c.teacher_id=(select auth.uid()) and c.archived_at is null and c.revision=p_revision returning c.id into result;
    if not found then raise exception 'Classroom unavailable or changed'; end if;
  end if;
  return result;
end; $$;

create or replace function public.teacher_homework_create(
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
    if jsonb_typeof(item) <> 'object' or jsonb_typeof(item->'grade') <> 'number' or (item->>'grade') !~ '^[1-9]$' or jsonb_typeof(item->'topicId') <> 'string' or jsonb_typeof(item->'subtopicId') <> 'string' or (select count(*) from jsonb_object_keys(item)) <> 3 then raise exception 'Invalid curriculum'; end if;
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
end; $$;;

create or replace function public.teacher_test_save(p_id uuid,p_revision bigint,p_content jsonb) returns setof public.teacher_tests
language plpgsql security definer set search_path = '' as $$
declare t public.teacher_tests; item jsonb; question jsonb; section jsonb; requested integer := 0; section_ids text[] := array[]::text[];
begin
 if not academy_private.has_role('teacher') then raise exception 'Not authorized'; end if;
 if p_content is null or jsonb_typeof(p_content) <> 'object' or pg_column_size(p_content)>262144
   or jsonb_typeof(p_content->'title') is distinct from 'string' or char_length(p_content->>'title') not between 1 and 150
   or (p_content->>'title') !~ '[^[:space:]]'
   or jsonb_typeof(p_content->'instructions') is distinct from 'string' or char_length(p_content->>'instructions')>2000
   or jsonb_typeof(p_content->'nameField') is distinct from 'boolean'
   or jsonb_typeof(p_content->'dateField') is distinct from 'boolean'
   or jsonb_typeof(p_content->'branding') is distinct from 'boolean'
   or coalesce(jsonb_typeof(p_content->'grade'),'missing') not in ('null','number')
   or (jsonb_typeof(p_content->'grade')='number' and ((p_content->>'grade') !~ '^[1-9]$'))
   or coalesce(jsonb_typeof(p_content->'minutes'),'missing') not in ('null','number')
   or (jsonb_typeof(p_content->'minutes')='number' and ((p_content->>'minutes') !~ '^[0-9]{1,3}$' or (p_content->>'minutes')::int not between 1 and 600))
   or jsonb_typeof(p_content->'questions') is distinct from 'array' then raise exception 'Invalid test'; end if;
 if p_content ? 'defaultPoints' and (jsonb_typeof(p_content->'defaultPoints') is distinct from 'number' or (p_content->>'defaultPoints') !~ '^[0-9]{1,3}$' or (p_content->>'defaultPoints')::int not between 1 and 100) then raise exception 'Invalid points'; end if;
 if p_content ? 'sections' then
   if jsonb_typeof(p_content->'sections') is distinct from 'array' then raise exception 'Invalid sections'; end if;
   if jsonb_array_length(p_content->'sections') > 100 then raise exception 'Too many sections'; end if;
   for section in select * from jsonb_array_elements(p_content->'sections') loop
     if jsonb_typeof(section) is distinct from 'object'
       or jsonb_typeof(section->'id') is distinct from 'string' or char_length(section->>'id') not between 1 and 100
       or (section->>'id') = any(section_ids)
       or jsonb_typeof(section->'grade') is distinct from 'number' or (section->>'grade') !~ '^[1-9]$'
       or jsonb_typeof(section->'quantity') is distinct from 'number' or (section->>'quantity') !~ '^[0-9]{1,3}$' or (section->>'quantity')::int not between 1 and 100
       or jsonb_typeof(section->'topicId') is distinct from 'string' or char_length(section->>'topicId') > 200
       or jsonb_typeof(section->'unitId') is distinct from 'string' or char_length(section->>'unitId') > 200
       or jsonb_typeof(section->'subtopicId') is distinct from 'string' or char_length(section->>'subtopicId') > 200
       or jsonb_typeof(section->'templateId') is distinct from 'string' or char_length(section->>'templateId') > 200
       or (section->>'topicId' <> '' and not exists (select 1 from public.curriculum_topics c where c.grade::text=section->>'grade' and c.topic_id=section->>'topicId'))
       or (section->>'unitId' <> '' and not exists (select 1 from public.curriculum_units u where u.grade::text=section->>'grade' and u.topic_id=section->>'topicId' and u.unit_id=section->>'unitId'))
       or (section->>'subtopicId' <> '' and not exists (select 1 from public.curriculum_subunits s where s.grade::text=section->>'grade' and s.topic_id=section->>'topicId' and s.unit_id=section->>'unitId' and s.subunit_id=section->>'subtopicId'))
       or (section->>'templateId' <> '' and not exists (select 1 from public.exercise_templates e where e.grade::text=section->>'grade' and e.topic_id=section->>'topicId' and e.subunit_id=section->>'subtopicId' and e.template_id=section->>'templateId'))
       then raise exception 'Invalid section'; end if;
     section_ids := array_append(section_ids, section->>'id');
     requested := requested + (section->>'quantity')::int;
   end loop;
   if requested > 100 then raise exception 'Too many requested questions'; end if;
 end if;
 if jsonb_array_length(p_content->'questions')>100 then raise exception 'Too many questions'; end if;
 for item in select * from jsonb_array_elements(p_content->'questions') loop
   question := item->'question';
   if jsonb_typeof(item) is distinct from 'object' or jsonb_typeof(question) is distinct from 'object'
     or jsonb_typeof(item->'points') is distinct from 'number' or (item->>'points') !~ '^[0-9]{1,3}$' or (item->>'points')::int not between 1 and 100
     or jsonb_typeof(question->'templateId') is distinct from 'string'
     or jsonb_typeof(question->'id') is distinct from 'string'
     or jsonb_typeof(question->'seed') is distinct from 'number' or (question->>'seed') !~ '^[0-9]{1,10}$'
     or question->>'id' <> (question->>'templateId') || '~' || (question->>'seed')
     or jsonb_typeof(question->'prompt') is distinct from 'string' or char_length(question->>'prompt') not between 1 and 3000
     or jsonb_typeof(question->'answer') is distinct from 'string' or char_length(question->>'answer') not between 1 and 1000
     or jsonb_typeof(question->'options') is distinct from 'array'
     or not exists (select 1 from public.exercise_templates e where e.template_id=question->>'templateId'
       and e.grade::text=question->>'grade' and e.topic_id=question->>'topicId' and e.subunit_id=question->>'subtopicId')
     then raise exception 'Invalid exercise'; end if;
 end loop;
 if p_id is null then
   if p_revision is not null then raise exception 'Invalid revision'; end if;
   insert into public.teacher_tests(teacher_id,content) values((select auth.uid()),p_content) returning * into t;
 else
   update public.teacher_tests x set content=p_content,revision=x.revision+1,updated_at=clock_timestamp()
    where x.id=p_id and x.teacher_id=(select auth.uid()) and x.revision=p_revision returning x.* into t;
   if not found then raise exception 'Test unavailable or changed'; end if;
 end if;
 return next t;
end; $$;

create or replace function public.set_own_grade(p_grade smallint)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  actor uuid := (select auth.uid());
  v_existing smallint;
  v_sealed   timestamptz;
begin
  if p_grade is null or p_grade < 1 or p_grade > 9 then
    raise exception 'Invalid grade';
  end if;
  if actor is null then raise exception 'Not authorized'; end if;
  if not academy_private.child_actor_permitted() then
    raise exception 'Not authorized';
  end if;
  if not exists (select 1 from public.user_roles
                 where user_id = actor and role = 'student') then
    raise exception 'Not authorized';
  end if;

  select grade, assigned_at into v_existing, v_sealed
  from public.student_grades where student_id = actor;

  -- Lock in after the student has real work, so grade cannot be
  -- changed to dodge the path. Changing it before that is harmless.
  if v_existing is not null and exists (
    select 1 from public.student_progress where student_id = actor
    union all
    select 1 from public.homework_assignments
     where student_id = actor and (started_at is not null or completed_at is not null)
  ) then
    raise exception 'Grade locked';
  end if;

  insert into public.student_grades (student_id, grade, assigned_at)
  values (actor, p_grade, now())
  on conflict (student_id) do update
    set grade = excluded.grade, assigned_at = now();

  perform public.student_learning_path(true);
  return true;
end;
$function$;

commit;
