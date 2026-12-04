-- REVIEW ONLY. Requires the complete restricted parent-data chain and the
-- parent-consent candidate. It gates two summary RPCs only, NOT every data or
-- processing path. Do not apply to production or call this full enforcement.
begin;
create function academy_private.lock_parent_progress(p_student uuid) returns void
language plpgsql security definer set search_path='' as $$
declare actor uuid:=(select auth.uid()); policy_version text;
begin
 if actor is null or p_student is null then raise exception 'Not authorized'; end if;
 -- Shared guardian lock serializes access with grant/withdraw/suspension in the
 -- candidate. Link, role, and record row locks prevent concurrent revocation
 -- from committing before the protected query completes.
 perform pg_catalog.pg_advisory_xact_lock_shared(pg_catalog.hashtextextended('guardian:'||actor::text||':'||p_student::text,0));
 perform 1 from auth.users where id=actor and email_confirmed_at is not null and deleted_at is null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=statement_timestamp()) for share;
 if not found then raise exception 'Not authorized'; end if;
 perform 1 from public.user_roles where user_id=actor and role='parent' for share;
 if not found then raise exception 'Not authorized'; end if;
 perform 1 from public.user_roles where user_id=p_student and role='student' for share;
 if not found then raise exception 'Not authorized'; end if;
 perform 1 from public.parent_students where parent_id=actor and student_id=p_student for share;
 if not found then raise exception 'Not authorized'; end if;
 perform 1 from academy_private.guardian_authority where parent_id=actor and student_id=p_student and state='verified' for share;
 if not found then raise exception 'Not authorized'; end if;
 select current_version into policy_version from academy_private.consent_purposes where purpose='parent_progress' and enabled for share;
 if not found then raise exception 'Not authorized'; end if;
 perform 1 from academy_private.consent_current where parent_id=actor and student_id=p_student and purpose='parent_progress' and version=policy_version and state='granted' for share;
 if not found then raise exception 'Not authorized'; end if;
end; $$;
revoke all on function academy_private.lock_parent_progress(uuid) from public,anon,authenticated,service_role;

create or replace function public.parent_review_recent_attempts(p_student uuid)
returns table(attempt_id text,created_at timestamptz,grade smallint,topic_id text,subunit_id text,score numeric)
language plpgsql security definer set search_path='' as $$
begin
 perform academy_private.lock_parent_progress(p_student);
 return query select a.attempt_id,a.created_at,a.grade,a.topic_id,a.subunit_id,
   case when pg_catalog.jsonb_typeof(a.result->'score')='number' then case when (a.result->>'score')::numeric between 0 and 100 then (a.result->>'score')::numeric else null::numeric end else null::numeric end
   from public.exercise_attempts a where a.student_id=p_student order by a.created_at desc,a.attempt_id desc limit 30;
end; $$;
create or replace function public.parent_published_lesson_notes(p_student_id uuid)
returns table(note_text text,created_at timestamptz,author_name text)
language plpgsql security definer set search_path='' as $$
begin
 perform academy_private.lock_parent_progress(p_student_id);
 return query select n.note_text,n.created_at,p.display_name from public.tutor_lesson_notes n join public.profiles p on p.id=n.author_id
   where n.student_id=p_student_id and n.visibility='parent' and n.published_at is not null
     and exists(select 1 from public.teacher_students ts join public.user_roles r on r.user_id=ts.teacher_id and r.role='teacher' where ts.teacher_id=n.author_id and ts.student_id=n.student_id)
   order by n.created_at desc,n.id limit 100;
end; $$;
revoke all on function public.parent_review_recent_attempts(uuid),public.parent_published_lesson_notes(uuid) from public,anon,authenticated,service_role;
grant execute on function public.parent_review_recent_attempts(uuid),public.parent_published_lesson_notes(uuid) to authenticated;
commit;
