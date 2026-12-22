-- Diagnostic results without learning paths.
--
-- Finishing a diagnostic keeps the test, the per-question answers and the
-- computed per-topic scores/evidence, but no longer creates, supersedes or
-- reorders a learning-path cycle. Scores are stored on the diagnostic run
-- itself (diagnostic_result) instead of only inside a path snapshot.
--
-- Existing cycles are untouched: public.student_learning_path still returns
-- a legacy active cycle for reading/compatibility, it simply never inserts
-- one (p_create is retained for older callers such as set_own_grade and is
-- ignored). Legacy finished runs are backfilled from their linked cycle
-- baseline so previously saved results stay readable.
--
-- Coverage: a published test may start when it has at least one question,
-- every question belongs to a curriculum topic of the grade, and every
-- declared skill has a question. Topics without questions are not scored;
-- full per-topic coverage was only required while results had to produce a
-- complete topic ordering.
begin;

alter table academy_private.diagnostic_runs add column diagnostic_result jsonb;
alter table academy_private.diagnostic_runs add constraint diagnostic_runs_result_object
  check (diagnostic_result is null or jsonb_typeof(diagnostic_result) = 'object');

-- Preserve legacy finished diagnostics: copy the baseline that used to live
-- only on the linked path cycle onto the run.
update academy_private.diagnostic_runs r
set diagnostic_result = jsonb_build_object(
      'status', 'complete',
      'testId', c.diagnostic_baseline->'testId',
      'runId', r.id,
      'scores', coalesce(c.diagnostic_baseline->'scores', '{}'::jsonb),
      'evidence', coalesce(c.diagnostic_baseline->'evidence', '[]'::jsonb),
      'topics', r.curriculum_topics)
from academy_private.learning_path_cycles c
where r.cycle_id = c.id
  and r.status = 'finished'
  and c.diagnostic_baseline->>'status' = 'complete'
  and r.diagnostic_result is null;

-- Read compatibility only: never insert a learning path. The p_create
-- argument is kept so deployed clients and set_own_grade keep working.
create or replace function public.student_learning_path(p_create boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); cycle academy_private.learning_path_cycles%rowtype;
begin
 if actor is null or current_setting('transaction_isolation') <> 'read committed' then raise exception 'Unavailable'; end if;
 perform academy_private.lock_role_lifecycle(actor, 'student');
 perform 1 from public.user_roles where user_id=actor and role='student' for key share;
 if not found then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('academy.learning_path:' || actor::text, 0));
 select * into cycle from academy_private.learning_path_cycles where student_id=actor and status='active';
 if cycle.id is null then return null; end if;
 return jsonb_build_object('id',cycle.id,'grade',cycle.grade,'curriculumVersion',cycle.curriculum_version,'topics',cycle.ordered_topics,'baseline',cycle.diagnostic_baseline,'status',cycle.status,'createdAt',cycle.created_at);
end; $$;
revoke all on function public.student_learning_path(boolean) from public,anon,authenticated,service_role;
grant execute on function public.student_learning_path(boolean) to authenticated;

-- student_path_access may only exist on environments where the later
-- codespace migrations were applied directly; main's migration chain does
-- not define it. Where it exists, access must no longer require a path,
-- because finishing a diagnostic no longer creates one.
do $gate$
begin
  if exists (select 1 from pg_catalog.pg_proc p
             join pg_catalog.pg_namespace n on n.oid = p.pronamespace
             where n.nspname = 'public' and p.proname = 'student_path_access') then
    execute $fn$
      create or replace function public.student_path_access()
      returns jsonb
      language plpgsql
      stable security definer
      set search_path to ''
      as $body$
      declare
        actor uuid := (select auth.uid());
        v_cycle boolean;
        v_diag  boolean;
        v_grade smallint;
      begin
        if actor is null then raise exception 'Not authorized'; end if;
        if not academy_private.child_actor_permitted() then
          raise exception 'Not authorized';
        end if;

        select grade into v_grade from public.student_grades where student_id = actor;
        select exists(select 1 from academy_private.learning_path_cycles
                      where student_id = actor and status = 'active') into v_cycle;
        select exists(select 1 from academy_private.diagnostic_runs
                      where student_id = actor and status = 'finished') into v_diag;

        return jsonb_build_object(
          'hasGrade', v_grade is not null,
          'hasPath',  v_cycle,
          'hasTest',  v_diag,
          'allowed',  v_grade is not null and v_diag
        );
      end;
      $body$
    $fn$;
  end if;
end
$gate$;

-- Returns public question material only. Answers are checked against the stored
-- key in the same transaction; score and question text are never accepted
-- from the client. Finishing stores the result on the run and returns it;
-- it creates no learning path and does not reorder topics. All operations
-- use the verified caller, not a supplied ID.
create or replace function public.student_diagnostic(p_op text, p_question text default null, p_choice text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); r academy_private.diagnostic_runs%rowtype; t academy_private.diagnostic_tests%rowtype;
 q academy_private.diagnostic_questions%rowtype; prior academy_private.diagnostic_answers%rowtype;
 g smallint; topics jsonb; count_all integer; count_done integer; scores jsonb; evidence jsonb; result jsonb;
begin
 if actor is null or current_setting('transaction_isolation')<>'read committed' then raise exception 'Unavailable'; end if;
 perform academy_private.lock_role_lifecycle(actor,'student');
 perform 1 from public.user_roles where user_id=actor and role='student' for key share;
 if not found then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('academy.learning_path:'||actor::text,0));
 select * into r from academy_private.diagnostic_runs where student_id=actor and status='in_progress' for update;
 if p_op='start' and r.id is null then
   select grade into g from public.student_grades where student_id=actor;
   select * into t from academy_private.diagnostic_tests where grade=g and status='published';
   if t.id is null then raise exception 'Diagnostic unavailable'; end if;
   if exists(select 1 from academy_private.diagnostic_runs f where f.student_id=actor and f.test_id=t.id and f.status='finished') then raise exception 'Diagnostic already finished'; end if;
   select jsonb_agg(jsonb_build_object('id',c.topic_id,'title',c.title,'position',c.position) order by c.position,c.topic_id)
    into topics from public.curriculum_topics c where c.grade=g;
   if topics is null
    or not exists(select 1 from academy_private.diagnostic_questions d where d.test_id=t.id)
    or exists(select 1 from academy_private.diagnostic_questions d where d.test_id=t.id and not exists(select 1 from public.curriculum_topics c where c.grade=g and c.topic_id=d.topic_id))
    or exists(select 1 from academy_private.diagnostic_skills s where s.test_id=t.id and not exists(select 1 from academy_private.diagnostic_questions d where d.test_id=s.test_id and d.topic_id=s.topic_id and d.skill_id=s.skill_id))
   then raise exception 'Insufficient diagnostic coverage'; end if;
   insert into academy_private.diagnostic_runs(student_id,test_id,grade,curriculum_topics,curriculum_version)
     values(actor,t.id,g,topics,'topics-md5:'||md5(topics::text)) returning * into r;
 elsif p_op not in ('start','read','answer','finish') then raise exception 'Unavailable';
 end if;
 if r.id is null then
   if p_op in ('read','finish') then
     select * into r from academy_private.diagnostic_runs f
       where f.student_id=actor and f.status='finished'
       order by f.finished_at desc nulls last, f.created_at desc limit 1;
     if r.id is not null then
       return jsonb_build_object('status','finished','runId',r.id,'testId',r.test_id,'grade',r.grade,'finishedAt',r.finished_at,
         'scores',coalesce(r.diagnostic_result->'scores','{}'::jsonb),
         'evidence',coalesce(r.diagnostic_result->'evidence','[]'::jsonb),
         'topics',coalesce(r.diagnostic_result->'topics',r.curriculum_topics));
     end if;
   end if;
   if p_op='read' then return null; end if;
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
   -- Per-topic scores only, for the topics the test actually covers. No
   -- ordering is computed and no learning path is created or superseded.
   select jsonb_object_agg(ts.topic_id,jsonb_build_object('earned',ts.earned,'possible',ts.possible,'percent',round(ts.fraction*100,2),'questionCount',ts.n)) into scores
   from (
     select d.topic_id,sum(case when a.correct then d.points else 0 end) as earned,sum(d.points) as possible,count(*) as n,
       sum(case when a.correct then d.points else 0 end)/sum(d.points) as fraction
     from academy_private.diagnostic_questions d join academy_private.diagnostic_answers a on a.run_id=r.id and a.question_id=d.id
     where d.test_id=r.test_id group by d.topic_id
   ) ts;
   select jsonb_agg(jsonb_build_object('questionId',d.id,'topicId',d.topic_id,'skillId',d.skill_id,'correct',a.correct,'points',d.points) order by d.position,d.id)
     into evidence from academy_private.diagnostic_questions d join academy_private.diagnostic_answers a on a.run_id=r.id and a.question_id=d.id where d.test_id=r.test_id;
   result:=jsonb_build_object('status','complete','testId',r.test_id,'runId',r.id,'scores',scores,'evidence',evidence,'topics',r.curriculum_topics);
   update academy_private.diagnostic_runs set status='finished',finished_at=clock_timestamp(),diagnostic_result=result where id=r.id returning * into r;
   return jsonb_build_object('status','finished','runId',r.id,'testId',r.test_id,'grade',r.grade,'finishedAt',r.finished_at,'scores',scores,'evidence',evidence,'topics',r.curriculum_topics);
 end if;
 select d.* into q from academy_private.diagnostic_questions d where d.test_id=r.test_id and not exists(select 1 from academy_private.diagnostic_answers a where a.run_id=r.id and a.question_id=d.id) order by d.position,d.id limit 1;
 return jsonb_build_object('status','in_progress','runId',r.id,'answered',count_done,'total',count_all,
  'question',case when q.id is null then null else jsonb_build_object('id',q.id,'prompt',q.prompt,'options',q.options) end);
end; $$;
revoke all on function public.student_diagnostic(text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.student_diagnostic(text,text,text) to authenticated;
commit;
