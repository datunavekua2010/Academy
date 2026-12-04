-- REVIEW ONLY. Trusted, private multiple-choice diagnostic ingestion and scoring.
-- Questions/keys must be reviewed and inserted by a privileged operator before
-- publication; there is deliberately no browser endpoint for importing a test.
-- No legacy browser-scored attempt is accepted as evidence.
begin;

alter table academy_private.learning_path_cycles drop constraint learning_path_cycles_student_id_key;
alter table academy_private.learning_path_cycles drop constraint learning_path_cycles_status_check;
alter table academy_private.learning_path_cycles add constraint learning_path_cycles_status_check check (status in ('active','superseded','completed'));
create unique index learning_path_one_active on academy_private.learning_path_cycles(student_id) where status = 'active';

-- Identity, evidence and ordering are immutable, even for privileged writers.
create function academy_private.guard_learning_path_snapshot() returns trigger language plpgsql set search_path = '' as $$
begin
 if tg_op='DELETE' then raise exception 'Path snapshots cannot be deleted'; end if;
 if new.id is distinct from old.id or new.student_id is distinct from old.student_id or new.grade is distinct from old.grade
    or new.curriculum_version is distinct from old.curriculum_version or new.ordered_topics is distinct from old.ordered_topics
    or new.diagnostic_baseline is distinct from old.diagnostic_baseline or new.created_at is distinct from old.created_at
    or old.status <> 'active' or new.status not in ('superseded','completed') then raise exception 'Path snapshot is immutable'; end if;
 return new;
end; $$;
create trigger learning_path_snapshot_immutable before update or delete on academy_private.learning_path_cycles for each row execute function academy_private.guard_learning_path_snapshot();
revoke all on function academy_private.guard_learning_path_snapshot() from public,anon,authenticated,service_role;

-- Retain the original own-student provisional API, now selecting the active row.
create or replace function public.student_learning_path(p_create boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); cycle academy_private.learning_path_cycles%rowtype;
        selected_grade smallint; topics jsonb; version text;
begin
 if actor is null or current_setting('transaction_isolation') <> 'read committed' then raise exception 'Unavailable'; end if;
 perform academy_private.lock_role_lifecycle(actor, 'student');
 perform 1 from public.user_roles where user_id=actor and role='student' for key share;
 if not found then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('academy.learning_path:' || actor::text, 0));
 select * into cycle from academy_private.learning_path_cycles where student_id=actor and status='active';
 if not found and p_create then
  select grade into selected_grade from public.student_grades where student_id=actor;
  if selected_grade is null then raise exception 'Grade unavailable'; end if;
  select jsonb_agg(jsonb_build_object('id',t.topic_id,'title',t.title,'position',t.position) order by t.position,t.topic_id)
    into topics from public.curriculum_topics t where t.grade=selected_grade;
  if topics is null then raise exception 'Curriculum unavailable'; end if;
  version:='topics-md5:' || md5(topics::text);
  insert into academy_private.learning_path_cycles(student_id,grade,curriculum_version,ordered_topics,diagnostic_baseline)
   values(actor,selected_grade,version,topics,jsonb_build_object('status','incomplete','reason','trusted diagnostic unavailable','scores',jsonb_build_object())) returning * into cycle;
 end if;
 if cycle.id is null then return null; end if;
 return jsonb_build_object('id',cycle.id,'grade',cycle.grade,'curriculumVersion',cycle.curriculum_version,'topics',cycle.ordered_topics,'baseline',cycle.diagnostic_baseline,'status',cycle.status,'createdAt',cycle.created_at);
end; $$;

create table academy_private.diagnostic_tests (
 id text primary key check (length(id) between 1 and 100),
 grade smallint not null check (grade between 1 and 7),
 title text not null check (length(title) between 1 and 200),
 status text not null default 'draft' check (status in ('draft','published','retired')),
 min_questions integer not null default 10 check (min_questions between 1 and 100),
 created_at timestamptz not null default clock_timestamp()
);
create unique index diagnostic_one_published_per_grade on academy_private.diagnostic_tests(grade) where status='published';
create table academy_private.diagnostic_skills (
 test_id text not null references academy_private.diagnostic_tests(id) on delete restrict,
 topic_id text not null,
 skill_id text not null check (length(skill_id) between 1 and 120),
 primary key(test_id,topic_id,skill_id)
);
create table academy_private.diagnostic_questions (
 test_id text not null references academy_private.diagnostic_tests(id) on delete restrict,
 id text not null check (length(id) between 1 and 120),
 topic_id text not null,
 skill_id text not null,
 position integer not null check(position>=0),
 prompt text not null check (length(trim(prompt)) between 1 and 2000),
 options jsonb not null check (jsonb_typeof(options)='array' and jsonb_array_length(options) between 2 and 6),
 answer text not null check (length(answer) between 1 and 500),
 points numeric(8,2) not null check(points > 0 and points <= 100),
 primary key(test_id,id), unique(test_id,position), unique(test_id,topic_id,prompt),
 foreign key(test_id,topic_id,skill_id) references academy_private.diagnostic_skills(test_id,topic_id,skill_id),
 check(options ? answer)
);
-- Stored question choices and keys are immutable once published.
create function academy_private.guard_diagnostic_material() returns trigger language plpgsql set search_path='' as $$
declare test_key text;
begin
 test_key:=case when tg_op='DELETE' then old.test_id else new.test_id end;
 if tg_op='UPDATE' and new.test_id is distinct from old.test_id then raise exception 'Immutable test'; end if;
 perform 1 from academy_private.diagnostic_tests where id=test_key and status='draft' for update;
 if not found then raise exception 'Published test is immutable'; end if;
 if tg_table_name='diagnostic_questions' and tg_op<>'DELETE' then
   if exists(select 1 from jsonb_array_elements(new.options) v where jsonb_typeof(v)<>'string' or length(trim(v #>> '{}')) not between 1 and 500)
      or (select count(distinct v #>> '{}') from jsonb_array_elements(new.options) v)<>jsonb_array_length(new.options) then raise exception 'Invalid choices'; end if;
 end if;
 return case when tg_op='DELETE' then old else new end;
end; $$;
create trigger diagnostic_questions_guard before insert or update or delete on academy_private.diagnostic_questions for each row execute function academy_private.guard_diagnostic_material();
create trigger diagnostic_skills_guard before insert or update or delete on academy_private.diagnostic_skills for each row execute function academy_private.guard_diagnostic_material();
create function academy_private.guard_diagnostic_test() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='DELETE' then raise exception 'Test cannot be deleted'; end if;
 if old.status in ('published','retired') then
   if old.status='published' and new.status='retired' and new.id=old.id and new.grade=old.grade and new.title=old.title and new.min_questions=old.min_questions and new.created_at=old.created_at then return new; end if;
   raise exception 'Published test is immutable';
 end if;
 if new.id is distinct from old.id or new.grade is distinct from old.grade then raise exception 'Test identity is immutable'; end if;
 return new;
end; $$;
create trigger diagnostic_test_guard before update or delete on academy_private.diagnostic_tests for each row execute function academy_private.guard_diagnostic_test();
revoke all on function academy_private.guard_diagnostic_material(),academy_private.guard_diagnostic_test() from public,anon,authenticated,service_role;

create table academy_private.diagnostic_runs (
 id uuid primary key default gen_random_uuid(), student_id uuid not null references public.profiles(id) on delete restrict,
 test_id text not null references academy_private.diagnostic_tests(id) on delete restrict,
 grade smallint not null, curriculum_topics jsonb not null, curriculum_version text not null,
 status text not null default 'in_progress' check(status in ('in_progress','finished')),
 created_at timestamptz not null default clock_timestamp(), finished_at timestamptz,
 cycle_id uuid references academy_private.learning_path_cycles(id) on delete restrict
);
create unique index diagnostic_one_open_per_student on academy_private.diagnostic_runs(student_id) where status='in_progress';
create table academy_private.diagnostic_answers (
 run_id uuid not null references academy_private.diagnostic_runs(id) on delete restrict,
 question_id text not null, choice text not null, correct boolean not null,
 answered_at timestamptz not null default clock_timestamp(), primary key(run_id,question_id)
);
-- This reviewed graph starts empty; absence of edges is not proof that a
-- concept has no prerequisites. It is only used for ranking ties, not gating.
create table academy_private.learning_path_prerequisites (
 grade smallint not null, topic_id text not null, required_topic_id text not null,
 primary key(grade,topic_id,required_topic_id),
 foreign key(grade,topic_id) references public.curriculum_topics(grade,topic_id),
 foreign key(grade,required_topic_id) references public.curriculum_topics(grade,topic_id),
 check(topic_id<>required_topic_id)
);
alter table academy_private.diagnostic_tests enable row level security;
alter table academy_private.diagnostic_skills enable row level security;
alter table academy_private.diagnostic_questions enable row level security;
alter table academy_private.diagnostic_runs enable row level security;
alter table academy_private.diagnostic_answers enable row level security;
alter table academy_private.learning_path_prerequisites enable row level security;
revoke all on academy_private.diagnostic_tests,academy_private.diagnostic_skills,academy_private.diagnostic_questions,academy_private.diagnostic_runs,academy_private.diagnostic_answers,academy_private.learning_path_prerequisites from public,anon,authenticated,service_role;

-- Returns public question material only. Answers are checked against the stored
-- key in the same transaction; score, question text and order are never accepted
-- from the client. All operations use the verified caller, not a supplied ID.
create function public.student_diagnostic(p_op text, p_question text default null, p_choice text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); r academy_private.diagnostic_runs%rowtype; t academy_private.diagnostic_tests%rowtype;
 q academy_private.diagnostic_questions%rowtype; prior academy_private.diagnostic_answers%rowtype;
 g smallint; topics jsonb; count_all integer; count_done integer; result_topics jsonb; scores jsonb; evidence jsonb; new_cycle uuid;
begin
 if actor is null or current_setting('transaction_isolation')<>'read committed' then raise exception 'Unavailable'; end if;
 perform academy_private.lock_role_lifecycle(actor,'student');
 perform 1 from public.user_roles where user_id=actor and role='student' for key share;
 if not found then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('academy.learning_path:'||actor::text,0));
 select * into r from academy_private.diagnostic_runs where student_id=actor and status='in_progress' for update;
 if p_op='start' and r.id is null then
   if exists(select 1 from academy_private.learning_path_cycles where student_id=actor and status='active' and diagnostic_baseline->>'status'='complete') then raise exception 'Active diagnostic path exists'; end if;
   select grade into g from public.student_grades where student_id=actor;
   select * into t from academy_private.diagnostic_tests where grade=g and status='published';
   if t.id is null then raise exception 'Diagnostic unavailable'; end if;
   select jsonb_agg(jsonb_build_object('id',c.topic_id,'title',c.title,'position',c.position) order by c.position,c.topic_id)
    into topics from public.curriculum_topics c where c.grade=g;
   if topics is null or exists(
    select 1 from public.curriculum_topics c where c.grade=g and (
     (select count(*) from academy_private.diagnostic_questions d where d.test_id=t.id and d.topic_id=c.topic_id)<t.min_questions
     or not exists(select 1 from academy_private.diagnostic_skills s where s.test_id=t.id and s.topic_id=c.topic_id)
     or exists(select 1 from academy_private.diagnostic_skills s where s.test_id=t.id and s.topic_id=c.topic_id and not exists(select 1 from academy_private.diagnostic_questions d where d.test_id=s.test_id and d.topic_id=s.topic_id and d.skill_id=s.skill_id))
    )
   ) or exists(select 1 from academy_private.diagnostic_questions d where d.test_id=t.id and not exists(select 1 from public.curriculum_topics c where c.grade=g and c.topic_id=d.topic_id)) then raise exception 'Insufficient diagnostic coverage'; end if;
   insert into academy_private.diagnostic_runs(student_id,test_id,grade,curriculum_topics,curriculum_version)
     values(actor,t.id,g,topics,'topics-md5:'||md5(topics::text)) returning * into r;
 elsif p_op not in ('start','read','answer','finish') then raise exception 'Unavailable';
 end if;
 if r.id is null then
   if p_op='read' then return null; end if;
   if p_op='finish' then
     select finished.* into r from academy_private.diagnostic_runs finished
       join academy_private.learning_path_cycles c on c.id=finished.cycle_id and c.status='active'
       where finished.student_id=actor and finished.status='finished' order by finished.finished_at desc limit 1;
     if r.id is not null then return jsonb_build_object('status','finished','cycleId',r.cycle_id); end if;
   end if;
   raise exception 'Diagnostic unavailable';
 end if;
 if p_op='answer' then
   select * into q from academy_private.diagnostic_questions where test_id=r.test_id and id=p_question;
   if q.id is null or p_choice is null or not (q.options ? p_choice) then raise exception 'Invalid answer'; end if;
   select * into prior from academy_private.diagnostic_answers where run_id=r.id and question_id=q.id;
   if found then
     if prior.choice is distinct from p_choice then raise exception 'Answer already submitted'; end if;
   else
     if q.id is distinct from (select d.id from academy_private.diagnostic_questions d where d.test_id=r.test_id and not exists(select 1 from academy_private.diagnostic_answers a where a.run_id=r.id and a.question_id=d.id) order by d.position,d.id limit 1) then raise exception 'Unexpected question'; end if;
     insert into academy_private.diagnostic_answers(run_id,question_id,choice,correct) values(r.id,q.id,p_choice,p_choice=q.answer);
   end if;
 end if;
 select count(*), count(*) filter(where a.question_id is not null) into count_all,count_done
 from academy_private.diagnostic_questions d left join academy_private.diagnostic_answers a on a.run_id=r.id and a.question_id=d.id where d.test_id=r.test_id;
 if p_op='finish' then
   if count_all=0 or count_all<>count_done then raise exception 'Diagnostic incomplete'; end if;
   select jsonb_agg(jsonb_build_object('id',c.topic_id,'title',c.title,'position',c.position) order by c.position,c.topic_id) into topics from public.curriculum_topics c where c.grade=r.grade;
   if 'topics-md5:'||md5(topics::text) is distinct from r.curriculum_version then raise exception 'Curriculum changed'; end if;
   -- Tie breaks: dependency count, then the weakest sufficiently sampled skill,
   -- then the original curriculum position. No practice data is consulted.
   with recursive reachable(source,target,visited) as (
     select p.required_topic_id,p.topic_id,array[p.required_topic_id,p.topic_id] from academy_private.learning_path_prerequisites p where p.grade=r.grade
     union all select z.source,p.topic_id,z.visited||p.topic_id from reachable z join academy_private.learning_path_prerequisites p on p.grade=r.grade and p.required_topic_id=z.target where not p.topic_id=any(z.visited)
   ), skill_scores as (
     select d.topic_id,d.skill_id,count(*) n, sum(case when a.correct then d.points else 0 end)/sum(d.points) fraction
     from academy_private.diagnostic_questions d join academy_private.diagnostic_answers a on a.run_id=r.id and a.question_id=d.id
     where d.test_id=r.test_id group by d.topic_id,d.skill_id
   ), topic_scores as (
     select d.topic_id,sum(case when a.correct then d.points else 0 end) earned,sum(d.points) possible,count(*) n,
       sum(case when a.correct then d.points else 0 end)/sum(d.points) fraction
     from academy_private.diagnostic_questions d join academy_private.diagnostic_answers a on a.run_id=r.id and a.question_id=d.id
     where d.test_id=r.test_id group by d.topic_id
   ), ranked as (
     select c.topic_id,c.title,c.position,s.earned,s.possible,s.n,s.fraction,
       (select count(distinct target) from reachable z where z.source=c.topic_id) importance,
       (select min(fraction) from skill_scores sk where sk.topic_id=c.topic_id and sk.n>=3) weakest
     from public.curriculum_topics c join topic_scores s on s.topic_id=c.topic_id where c.grade=r.grade
   ), comparable as (
     select ranked.*, bool_and(weakest is not null) over (partition by fraction, importance) as skills_comparable from ranked
   )
   select jsonb_agg(jsonb_build_object('id',topic_id,'title',title,'position',position) order by fraction,importance desc,case when skills_comparable then weakest else null end asc nulls last,position,topic_id),
     jsonb_object_agg(topic_id,jsonb_build_object('earned',earned,'possible',possible,'percent',round(fraction*100,2),'questionCount',n))
     into result_topics,scores from comparable;
   select jsonb_agg(jsonb_build_object('questionId',d.id,'topicId',d.topic_id,'skillId',d.skill_id,'correct',a.correct,'points',d.points) order by d.position,d.id)
     into evidence from academy_private.diagnostic_questions d join academy_private.diagnostic_answers a on a.run_id=r.id and a.question_id=d.id where d.test_id=r.test_id;
   update academy_private.learning_path_cycles set status='superseded' where student_id=actor and status='active' and diagnostic_baseline->>'status'='incomplete';
   insert into academy_private.learning_path_cycles(student_id,grade,curriculum_version,ordered_topics,diagnostic_baseline)
     values(actor,r.grade,r.curriculum_version,result_topics,jsonb_build_object('status','complete','testId',r.test_id,'runId',r.id,'scores',scores,'evidence',evidence)) returning id into new_cycle;
   update academy_private.diagnostic_runs set status='finished',finished_at=clock_timestamp(),cycle_id=new_cycle where id=r.id;
   return jsonb_build_object('status','finished','cycleId',new_cycle);
 end if;
 select d.* into q from academy_private.diagnostic_questions d where d.test_id=r.test_id and not exists(select 1 from academy_private.diagnostic_answers a where a.run_id=r.id and a.question_id=d.id) order by d.position,d.id limit 1;
 return jsonb_build_object('status','in_progress','runId',r.id,'answered',count_done,'total',count_all,
  'question',case when q.id is null then null else jsonb_build_object('id',q.id,'prompt',q.prompt,'options',q.options) end);
end; $$;
revoke all on function public.student_diagnostic(text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.student_diagnostic(text,text,text) to authenticated;
commit;
