-- Parent-initiated removal of the caller's existing link. Relinking requires a
-- separate authorized process. This removes neither accounts nor consent data.
begin;
create table academy_private.parent_unlink_events (
 parent_id uuid not null references public.profiles(id) on delete restrict,
 request_id uuid not null,
 student_id uuid not null references public.profiles(id) on delete restrict,
 created_at timestamptz not null default clock_timestamp(),
 primary key(parent_id,request_id),
 check(parent_id<>student_id)
);
alter table academy_private.parent_unlink_events enable row level security;
revoke all on academy_private.parent_unlink_events from public,anon,authenticated,service_role;

create function public.parent_unlink_child(p_request uuid,p_student uuid) returns text
language plpgsql security definer set search_path='' as $$
declare actor uuid := (select auth.uid()); prior academy_private.parent_unlink_events%rowtype;
begin
 if actor is null or p_request is null or p_student is null or p_student=actor
    or pg_catalog.current_setting('transaction_isolation')<>'read committed' then raise exception 'Unavailable'; end if;
 -- A valid, confirmed, non-anonymous account may remove its own link even if
 -- its parent role has since been removed. No credentials are exposed.
 perform 1 from auth.users where id=actor and email_confirmed_at is not null and deleted_at is null
   and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=statement_timestamp()) for share;
 if not found then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('academy.parent-unlink:'||actor::text||':'||p_request::text,0));
 select * into prior from academy_private.parent_unlink_events where parent_id=actor and request_id=p_request;
 if found then
   if prior.student_id<>p_student then raise exception 'Unavailable'; end if;
   return 'unlinked';
 end if;
 -- Avoid allocating pair epochs for arbitrary guessed IDs. Recheck in DELETE
 -- after acquiring the same pair lock used by the existing admin workflow.
 if not exists(select 1 from public.parent_students where parent_id=actor and student_id=p_student) then raise exception 'Unavailable'; end if;
 perform academy_private.lock_parent_student_pair(actor,p_student);
 delete from public.parent_students where parent_id=actor and student_id=p_student;
 if not found then raise exception 'Unavailable'; end if;
 insert into academy_private.parent_unlink_events(parent_id,request_id,student_id) values(actor,p_request,p_student);
 return 'unlinked';
end; $$;
revoke all on function public.parent_unlink_child(uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.parent_unlink_child(uuid,uuid) to authenticated;
commit;
