-- REVIEW / SYNTHETIC TESTS ONLY. Not a migration, endpoint, or recovery system.
-- Requires parent-consent-candidate.sql. Disabled by default; a case never grants,
-- restores, revokes, or changes access, credentials, authority, links or consent.
begin;
create table academy_private.parent_support_policy (
 singleton boolean primary key default true check(singleton),
 enabled boolean not null default false
);
insert into academy_private.parent_support_policy(singleton) values(true);
create table academy_private.parent_support_cases (
 request_id uuid primary key,
 requester_id uuid not null references public.profiles(id) on delete restrict,
 student_id uuid not null references public.profiles(id) on delete restrict,
 category text not null check(category in ('relationship_dispute','account_recovery')),
 state text not null check(state in ('open','closed')),
 created_at timestamptz not null default clock_timestamp(),
 closed_at timestamptz,
 check ((state='open' and closed_at is null) or (state='closed' and closed_at is not null))
);
create table academy_private.parent_support_events (
 id bigint generated always as identity primary key,
 request_id uuid not null references academy_private.parent_support_cases(request_id) on delete restrict,
 actor_id uuid not null references public.profiles(id) on delete restrict,
 event text not null check(event in ('opened','closed')),
 at timestamptz not null default clock_timestamp()
);
revoke all on academy_private.parent_support_policy,academy_private.parent_support_cases,academy_private.parent_support_events from public,anon,authenticated,service_role;
revoke all on sequence academy_private.parent_support_events_id_seq from public,anon,authenticated,service_role;

-- Locks are held only for this DB transaction. There is no recent-auth/MFA
-- assurance here; a reviewed trusted gateway/operator control must supply it.
create function academy_private.lock_parent_support_actor(p_actor uuid,p_admin boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 if p_actor is null or pg_catalog.current_setting('transaction_isolation') <> 'read committed' then raise exception 'Unavailable'; end if;
 perform 1 from academy_private.parent_support_policy where singleton and enabled for share;
 if not found then raise exception 'Unavailable'; end if;
 perform 1 from auth.users where id=p_actor and email_confirmed_at is not null and deleted_at is null
   and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=statement_timestamp()) for share;
 if not found then raise exception 'Unavailable'; end if;
 if p_admin then
   perform 1 from public.user_roles where user_id=p_actor and role='admin' for share;
   if not found then raise exception 'Unavailable'; end if;
 end if;
end; $$;
revoke all on function academy_private.lock_parent_support_actor(uuid,boolean) from public,anon,authenticated,service_role;

-- Only the authenticated requester with a prior declaration may open their own
-- case. A pending/revoked declaration is NOT evidence of guardianship. This
-- deliberately supports role/link loss without permitting arbitrary claims.
-- Never accepts free text, documents, credentials or other people's identities.
create function public.review_parent_support_open(p_request uuid,p_student uuid,p_category text) returns text
language plpgsql security definer set search_path='' as $$
declare actor uuid:=(select auth.uid()); item academy_private.parent_support_cases%rowtype;
begin
 if p_request is null or p_student is null or p_category is null or p_category not in ('relationship_dispute','account_recovery') then raise exception 'Unavailable'; end if;
 perform academy_private.lock_parent_support_actor(actor,false);
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('parent-support:'||p_request::text,0));
 select * into item from academy_private.parent_support_cases where request_id=p_request;
 if found then
   if item.requester_id<>actor or item.student_id<>p_student or item.category<>p_category then raise exception 'Unavailable'; end if;
   return item.state;
 end if;
 perform 1 from academy_private.guardian_authority where parent_id=actor and student_id=p_student for share;
 if not found then raise exception 'Unavailable'; end if;
 insert into academy_private.parent_support_cases(request_id,requester_id,student_id,category,state) values(p_request,actor,p_student,p_category,'open');
 insert into academy_private.parent_support_events(request_id,actor_id,event) values(p_request,actor,'opened');
 return 'open';
end; $$;

-- Authorized independent operator only. Closing is administrative, NOT a
-- resolution or permission change. Operators must not adjudicate their own case.
create function public.review_parent_support_close(p_request uuid) returns text
language plpgsql security definer set search_path='' as $$
declare actor uuid:=(select auth.uid()); item academy_private.parent_support_cases%rowtype;
begin
 if p_request is null then raise exception 'Unavailable'; end if;
 perform academy_private.lock_parent_support_actor(actor,true);
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('parent-support:'||p_request::text,0));
 select * into item from academy_private.parent_support_cases where request_id=p_request for update;
 if not found or actor in (item.requester_id,item.student_id) then raise exception 'Unavailable'; end if;
 if item.state='closed' then return 'closed'; end if;
 update academy_private.parent_support_cases set state='closed',closed_at=clock_timestamp() where request_id=p_request;
 insert into academy_private.parent_support_events(request_id,actor_id,event) values(p_request,actor,'closed');
 return 'closed';
end; $$;

-- Own cases only. Never returns events or other guardians' case records.
create function public.review_my_parent_support_cases() returns table(request_id uuid,student_id uuid,category text,state text,created_at timestamptz,closed_at timestamptz)
language plpgsql security definer set search_path='' as $$
declare actor uuid:=(select auth.uid());
begin
 perform academy_private.lock_parent_support_actor(actor,false);
 return query select c.request_id,c.student_id,c.category,c.state,c.created_at,c.closed_at
   from academy_private.parent_support_cases c where c.requester_id=actor order by c.created_at desc,c.request_id limit 100;
end; $$;
revoke all on function public.review_parent_support_open(uuid,uuid,text),public.review_parent_support_close(uuid),public.review_my_parent_support_cases() from public,anon,authenticated,service_role;
grant execute on function public.review_parent_support_open(uuid,uuid,text),public.review_parent_support_close(uuid),public.review_my_parent_support_cases() to authenticated;
commit;
