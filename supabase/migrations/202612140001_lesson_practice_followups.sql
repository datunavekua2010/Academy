-- REVIEW ONLY. These are student-initiated, unverified practice follow-ups,
-- not teacher homework or evidence of lesson completion/mastery.
begin;
create table academy_private.lesson_practice_mappings (
 lesson_id text primary key,
 grade smallint not null check(grade between 1 and 7),
 topic_id text not null,
 subtopic_id text not null
);
-- Grade 1, unit 1: explicitly matched to the existing banks by lesson objective.
-- Do not infer that the lesson catalog's unit IDs match practice topic IDs.
insert into academy_private.lesson_practice_mappings values
 ('g1-u01-l1',1,'datvla','win-ukan'),
 ('g1-u01-l2',1,'ricxvebi100','ricxvebi-sityvebiT'),
 ('g1-u01-l3',1,'kanonzomiereba','ricxviTi-mimdevroba'),
 ('g1-u01-l4',1,'ricxvebi100','ricxviTi-xazi100'),
 ('g1-u01-l5',1,'datvla','atobit-nabijebit');
create table academy_private.lesson_practice_followups (
 student_id uuid not null references public.profiles(id) on delete restrict,
 lesson_id text not null references academy_private.lesson_practice_mappings(lesson_id) on delete restrict,
 created_at timestamptz not null default clock_timestamp(),
 primary key(student_id,lesson_id)
);
alter table academy_private.lesson_practice_mappings enable row level security;
alter table academy_private.lesson_practice_followups enable row level security;
revoke all on academy_private.lesson_practice_mappings,academy_private.lesson_practice_followups from public,anon,authenticated,service_role;

-- No student id, topic, completion or result is accepted from the browser.
-- Requesting a follow-up does not assert that a lesson has been completed.
create function public.student_lesson_followups(p_lesson_id text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); result jsonb;
begin
 if actor is null or current_setting('transaction_isolation')<>'read committed' then raise exception 'Unavailable'; end if;
 perform academy_private.lock_role_lifecycle(actor,'student');
 perform 1 from public.user_roles where user_id=actor and role='student' for key share;
 if not found then raise exception 'Unavailable'; end if;
 if p_lesson_id is not null then
   if length(p_lesson_id)>120 or not exists(select 1 from academy_private.lesson_practice_mappings m where m.lesson_id=p_lesson_id) then raise exception 'No reviewed practice mapping'; end if;
   insert into academy_private.lesson_practice_followups(student_id,lesson_id) values(actor,p_lesson_id) on conflict do nothing;
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('lessonId',f.lesson_id,'grade',m.grade,'topicId',m.topic_id,'subtopicId',m.subtopic_id,'createdAt',f.created_at) order by f.created_at,f.lesson_id),'[]'::jsonb)
 into result from academy_private.lesson_practice_followups f join academy_private.lesson_practice_mappings m on m.lesson_id=f.lesson_id where f.student_id=actor;
 return result;
end; $$;
revoke all on function public.student_lesson_followups(text) from public,anon,authenticated,service_role;
grant execute on function public.student_lesson_followups(text) to authenticated;
commit;
