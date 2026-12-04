-- LOCAL REVIEW ONLY. Depends on the full restricted parent-link chain and
-- parent-consent-candidate.sql. Not a deployment or a replacement for RLS.
begin;
create table academy_private.parent_self_unlink_policy (
 singleton boolean primary key default true check(singleton),
 enabled boolean not null default false
);
insert into academy_private.parent_self_unlink_policy(singleton) values(true);
create table academy_private.parent_self_unlink_events (
 request_id uuid primary key,
 parent_id uuid not null references public.profiles(id) on delete restrict,
 student_id uuid not null references public.profiles(id) on delete restrict,
 at timestamptz not null default clock_timestamp(),
 check(parent_id<>student_id)
);
revoke all on academy_private.parent_self_unlink_policy,academy_private.parent_self_unlink_events from public,anon,authenticated,service_role;

-- Removes ONLY the caller's own existing link. A previously committed request
-- is historical: its retry must never unlink a later, separately reviewed link.
-- Losing the parent role does not prevent unlinking an existing relationship.
create function public.review_parent_self_unlink(p_request uuid,p_student uuid) returns text
language plpgsql security definer set search_path='' as $$
declare actor uuid:=(select auth.uid()); prior academy_private.parent_self_unlink_events%rowtype;
begin
 if actor is null or p_request is null or p_student is null or actor=p_student
    or pg_catalog.current_setting('transaction_isolation')<>'read committed' then raise exception 'Unavailable'; end if;
 perform 1 from academy_private.parent_self_unlink_policy where singleton and enabled for share;
 if not found then raise exception 'Unavailable'; end if;
 perform 1 from auth.users where id=actor and email_confirmed_at is not null and deleted_at is null
   and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=statement_timestamp()) for share;
 if not found then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('parent-self-unlink:'||p_request::text,0));
 select * into prior from academy_private.parent_self_unlink_events where request_id=p_request;
 if found then
   if prior.parent_id<>actor or prior.student_id<>p_student then raise exception 'Unavailable'; end if;
   return 'unlinked';
 end if;
 -- Share the existing admin link pair lock and acquire the guardian lock before
 -- deleting the link. Other privileged paths still need a complete lock audit.
 perform academy_private.lock_parent_student_pair(actor,p_student);
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('guardian:'||actor::text||':'||p_student::text,0));
 delete from public.parent_students where parent_id=actor and student_id=p_student;
 if not found then raise exception 'Unavailable'; end if;
 insert into academy_private.parent_self_unlink_events(request_id,parent_id,student_id) values(p_request,actor,p_student);
 return 'unlinked';
end; $$;
revoke all on function public.review_parent_self_unlink(uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.review_parent_self_unlink(uuid,uuid) to authenticated;
commit;
