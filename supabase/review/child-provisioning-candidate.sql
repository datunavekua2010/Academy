-- REVIEW ONLY. This is a fail-closed reservation ledger, not a complete Auth
-- adapter and not an account activation mechanism. Do not apply to production.
-- Requires parent-consent-candidate and child-auth-boundary-candidate.
begin;
create table academy_private.child_provisioning_policy (
 singleton boolean primary key default true check(singleton),
 enabled boolean not null default false
);
insert into academy_private.child_provisioning_policy(singleton) values(true);
create table academy_private.child_provisioning_requests (
 request_id uuid primary key,
 parent_id uuid not null references public.profiles(id) on delete restrict,
 child_id uuid not null unique,
 internal_email text not null unique,
 username text not null unique check(username ~ '^[a-z0-9_]{4,24}$'),
 display_name text not null check(length(display_name) between 1 and 100),
 relationship text not null check(relationship in ('parent','legal_guardian')),
 state text not null check(state in ('reserved','claimed','pending_review')),
 created_at timestamptz not null default clock_timestamp(),
 updated_at timestamptz not null default clock_timestamp()
);
revoke all on academy_private.child_provisioning_policy,academy_private.child_provisioning_requests from public,anon,authenticated,service_role;


-- Hold the switch, verified Auth row and parent-role row until this database
-- transaction ends. The provider call remains outside this transaction: these
-- locks do not authorize an external Auth operation, nor prove guardianship.
-- All three routines take the request lock before these rows, in this order.
-- Higher isolation snapshots are not supported by this review candidate.
create function academy_private.lock_child_provisioning_parent(p_parent uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 if p_parent is null or pg_catalog.current_setting('transaction_isolation') <> 'read committed' then raise exception 'Unavailable'; end if;
 perform 1 from academy_private.child_provisioning_policy where singleton and enabled for share;
 if not found then raise exception 'Unavailable'; end if;
 perform 1 from auth.users where id=p_parent and email_confirmed_at is not null and deleted_at is null
   and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=statement_timestamp()) for share;
 if not found then raise exception 'Unavailable'; end if;
 perform 1 from public.user_roles where user_id=p_parent and role='parent' for share;
 if not found then raise exception 'Unavailable'; end if;
end; $$;
revoke all on function academy_private.lock_child_provisioning_parent(uuid) from public,anon,authenticated,service_role;

-- Only a server using a service credential can call these. Parent identity must
-- first be verified using the Auth service, not a browser-supplied ID.
-- Passwords, hashes, request bodies and bearer tokens are never recorded here.
create function public.review_child_reserve(p_request uuid,p_parent uuid,p_username text,p_name text,p_relationship text,p_declared boolean)
returns table(child_id uuid,internal_email text,state text)
language plpgsql security definer set search_path='' as $$
declare prior academy_private.child_provisioning_requests%rowtype; new_id uuid; new_email text;
begin
 if p_request is null or p_parent is null or p_username is null or p_username !~ '^[a-z0-9_]{4,24}$' or p_name is null or p_name<>btrim(p_name) or length(p_name) not between 1 and 100 or p_relationship is null or p_relationship not in ('parent','legal_guardian') or p_declared is distinct from true then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('child-request:'||p_request::text,0));
 perform academy_private.lock_child_provisioning_parent(p_parent);
 select * into prior from academy_private.child_provisioning_requests where request_id=p_request;
 if found then
  if prior.parent_id<>p_parent or prior.username<>p_username or prior.display_name<>p_name or prior.relationship<>p_relationship then raise exception 'Unavailable'; end if;
  return query select prior.child_id,prior.internal_email,prior.state;return;
 end if;
 new_id:=gen_random_uuid();new_email:=replace(gen_random_uuid()::text,'-','')||'@child.invalid';
 insert into academy_private.child_provisioning_requests(request_id,parent_id,child_id,internal_email,username,display_name,relationship,state)
 values(p_request,p_parent,new_id,new_email,p_username,p_name,p_relationship,'reserved');
 return query select new_id,new_email,'reserved'::text;
end; $$;

-- Single-use claim prevents a network retry from starting another Auth create.
-- Uncertain claims remain reserved and need an operator reconciliation process;
-- they must never be silently retried, released or activated.
create function public.review_child_claim(p_request uuid,p_parent uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare item academy_private.child_provisioning_requests%rowtype;
begin
 if p_request is null or p_parent is null then raise exception 'Unavailable'; end if;
 select * into item from academy_private.child_provisioning_requests where request_id=p_request for update;
 if not found or item.parent_id<>p_parent or item.state<>'reserved' then raise exception 'Unavailable'; end if;
 perform academy_private.lock_child_provisioning_parent(p_parent);
 update academy_private.child_provisioning_requests set state='claimed',updated_at=clock_timestamp() where request_id=p_request;
 return true;
end; $$;

-- Called only after an identity provider creates a confirmed, *banned* user.
-- This records a student profile and pending declaration but intentionally
-- creates no parent link, password access or active child session. There is no
-- activation endpoint: all-path consent and authority enforcement is required.
create function public.review_child_finish_pending(p_request uuid,p_parent uuid) returns text
language plpgsql security definer set search_path='' as $$
declare item academy_private.child_provisioning_requests%rowtype;
begin
 if p_request is null or p_parent is null then raise exception 'Unavailable'; end if;
 select * into item from academy_private.child_provisioning_requests where request_id=p_request for update;
 if not found or item.parent_id<>p_parent then raise exception 'Unavailable'; end if;
 perform academy_private.lock_child_provisioning_parent(p_parent);
 if item.state='pending_review' then return 'pending_review'; end if;
 if item.state<>'claimed' then raise exception 'Unavailable'; end if;
 perform 1 from auth.users where id=item.child_id and email=item.internal_email and email_confirmed_at is not null and banned_until>statement_timestamp()+interval '1 hour' and deleted_at is null and not coalesce(is_anonymous,false) for share;
 if not found or exists(select 1 from public.user_roles where user_id=item.child_id and role<>'student') then raise exception 'Unavailable'; end if;
 insert into public.profiles(id,display_name,first_name) values(item.child_id,item.display_name,item.display_name) on conflict(id) do nothing;
 if not exists(select 1 from public.user_roles where user_id=item.child_id and role='student') then insert into public.user_roles(user_id,role) values(item.child_id,'student'); end if;
 insert into academy_private.guardian_authority(parent_id,student_id,relationship,state) values(p_parent,item.child_id,item.relationship,'pending');
 insert into academy_private.guardian_events(parent_id,student_id,actor_id,event,relationship) values(p_parent,item.child_id,p_parent,'declared',item.relationship);
 update academy_private.child_provisioning_requests set state='pending_review',updated_at=clock_timestamp() where request_id=p_request;
 return 'pending_review';
end; $$;
revoke all on function public.review_child_reserve(uuid,uuid,text,text,text,boolean),public.review_child_claim(uuid,uuid),public.review_child_finish_pending(uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.review_child_reserve(uuid,uuid,text,text,text,boolean),public.review_child_claim(uuid,uuid),public.review_child_finish_pending(uuid,uuid) to service_role;
commit;
