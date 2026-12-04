-- REVIEW / SYNTHETIC TESTS ONLY. Not a migration and not wired into the app.
-- This ledger alone does NOT protect existing data or stop any processing.
-- A deployment needs reviewed grants, all-path enforcement and real concurrency tests.
begin;

-- Configuration is deliberately empty. Only an offline, reviewed operator may
-- insert immutable notice versions and configure purposes. No public setup API.
create table academy_private.consent_notices (
  purpose text not null check (purpose ~ '^[a-z][a-z0-9_]{1,63}$'),
  version text not null check (version ~ '^[a-zA-Z0-9._-]{1,64}$'),
  notice_ka text not null check (length(notice_ka) between 100 and 20000),
  primary key (purpose,version)
);
create table academy_private.consent_purposes (
  purpose text primary key,
  current_version text not null,
  enabled boolean not null default false,
  foreign key (purpose,current_version) references academy_private.consent_notices(purpose,version)
);
-- Additional verification policy is disabled until an authorized operator and
-- counsel review it. This candidate supports only independent review, not ID uploads.
create table academy_private.consent_policy_events (
 id bigint generated always as identity primary key,
 purpose text not null,
 actor_id uuid,
 old_version text, new_version text,
 old_enabled boolean, new_enabled boolean,
 at timestamptz not null default clock_timestamp()
);
create table academy_private.guardian_verification_policy (
  singleton boolean primary key default true check(singleton),
  independent_review_enabled boolean not null default false
);
insert into academy_private.guardian_verification_policy(singleton) values(true);
-- Authority is separate from links; a declaration and email confirmation do
-- not themselves create a link or prove legal authority.
create table academy_private.guardian_authority (
  parent_id uuid not null references public.profiles(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  relationship text not null check (relationship in ('parent','legal_guardian')),
  state text not null check (state in ('pending','verified','suspended','revoked')),
  verification_method text check (verification_method in ('independent_review')),
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  primary key(parent_id,student_id), check(parent_id<>student_id),
  check ((state='pending' and verification_method is null) or (state in ('verified','suspended') and verification_method is not null) or state='revoked')
);
create table academy_private.guardian_events (
  id bigint generated always as identity primary key,
  parent_id uuid not null, student_id uuid not null,
  actor_id uuid, event text not null check(event in ('declared','verified','suspended','revoked')),
  relationship text not null, verification_method text,
  at timestamptz not null default clock_timestamp()
);
-- The latest revision is monotonic even when consent is withdrawn. Every change
-- requires the caller's current revision; a delayed grant cannot undo withdrawal.
create table academy_private.consent_current (
  parent_id uuid not null references public.profiles(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  purpose text not null,
  version text not null,
  state text not null check(state in ('granted','withdrawn')),
  revision bigint not null check(revision>0),
  changed_at timestamptz not null default clock_timestamp(),
  withdrawn_at timestamptz,
  primary key(parent_id,student_id,purpose),
  foreign key(purpose,version) references academy_private.consent_notices(purpose,version),
  check ((state='withdrawn' and withdrawn_at is not null) or (state='granted' and withdrawn_at is null))
);
create table academy_private.consent_events (
  id bigint generated always as identity primary key,
  request_id uuid not null unique,
  parent_id uuid not null, student_id uuid not null,
  purpose text not null, version text not null,
  action text not null check(action in ('grant','withdraw')),
  expected_revision bigint not null, revision bigint not null,
  at timestamptz not null default clock_timestamp()
);
revoke all on academy_private.consent_notices, academy_private.consent_purposes, academy_private.guardian_authority, academy_private.guardian_events, academy_private.consent_current, academy_private.consent_events, academy_private.guardian_verification_policy, academy_private.consent_policy_events from public, anon, authenticated, service_role;
revoke all on sequence academy_private.guardian_events_id_seq, academy_private.consent_events_id_seq, academy_private.consent_policy_events_id_seq from public, anon, authenticated, service_role;

create function academy_private.log_consent_policy_change() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' then
   insert into academy_private.consent_policy_events(purpose,actor_id,new_version,new_enabled) values(new.purpose,(select auth.uid()),new.current_version,new.enabled);
 elsif tg_op='DELETE' then
   insert into academy_private.consent_policy_events(purpose,actor_id,old_version,old_enabled) values(old.purpose,(select auth.uid()),old.current_version,old.enabled);
 else
   if new.purpose is distinct from old.purpose then raise exception 'Purpose identity is immutable'; end if;
   if (new.current_version,new.enabled) is distinct from (old.current_version,old.enabled) then
     insert into academy_private.consent_policy_events(purpose,actor_id,old_version,new_version,old_enabled,new_enabled) values(new.purpose,(select auth.uid()),old.current_version,new.current_version,old.enabled,new.enabled);
   end if;
 end if;
 if tg_op='DELETE' then return old; end if; return new;
end; $$;
create trigger consent_policy_audit after insert or update or delete on academy_private.consent_purposes for each row execute function academy_private.log_consent_policy_change();
revoke all on function academy_private.log_consent_policy_change() from public,anon,authenticated,service_role;

-- A notice version cannot be rewritten after any decision refers to it.
-- Disabling/replacing a purpose is an operator-controlled configuration change;
-- privileged owners can always bypass triggers and need separate oversight.
create function academy_private.reject_notice_mutation() returns trigger
language plpgsql set search_path='' as $$
begin raise exception 'Notice versions are immutable'; end; $$;
create trigger consent_notice_immutable before update or delete on academy_private.consent_notices for each row execute function academy_private.reject_notice_mutation();
revoke all on function academy_private.reject_notice_mutation() from public,anon,authenticated,service_role;

-- Losing a link or parent role permanently invalidates that verification.
-- Relinking alone never restores authority. Re-verification workflow is not yet
-- supplied; a revoked row therefore fails closed and needs reviewed support.
create function academy_private.revoke_guardian_on_link_loss() returns trigger
language plpgsql security definer set search_path='' as $$
declare prior academy_private.guardian_authority%rowtype;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('guardian:'||old.parent_id::text||':'||old.student_id::text,0));
 select * into prior from academy_private.guardian_authority where parent_id=old.parent_id and student_id=old.student_id for update;
 if found and prior.state<>'revoked' then
   update academy_private.guardian_authority set state='revoked',updated_at=clock_timestamp() where parent_id=old.parent_id and student_id=old.student_id;
   insert into academy_private.guardian_events(parent_id,student_id,actor_id,event,relationship,verification_method) values(old.parent_id,old.student_id,(select auth.uid()),'revoked',prior.relationship,prior.verification_method);
 end if;
 return old;
end; $$;
create trigger guardian_link_loss before delete on public.parent_students for each row execute function academy_private.revoke_guardian_on_link_loss();
revoke all on function academy_private.revoke_guardian_on_link_loss() from public,anon,authenticated,service_role;
create function academy_private.revoke_guardian_on_role_loss() returns trigger
language plpgsql security definer set search_path='' as $$
declare item record;
begin
 if old.role='parent' and (tg_op='DELETE' or new.role<>'parent' or new.user_id<>old.user_id) then
   for item in select student_id from academy_private.guardian_authority where parent_id=old.user_id and state<>'revoked' order by student_id loop
     perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('guardian:'||old.user_id::text||':'||item.student_id::text,0));
     update academy_private.guardian_authority set state='revoked',updated_at=clock_timestamp() where parent_id=old.user_id and student_id=item.student_id and state<>'revoked';
     if found then
       insert into academy_private.guardian_events(parent_id,student_id,actor_id,event,relationship,verification_method)
       select parent_id,student_id,(select auth.uid()),'revoked',relationship,verification_method from academy_private.guardian_authority where parent_id=old.user_id and student_id=item.student_id;
     end if;
   end loop;
 end if;
 if tg_op='DELETE' then return old; end if; return new;
end; $$;
create trigger guardian_parent_role_loss before delete or update on public.user_roles for each row execute function academy_private.revoke_guardian_on_role_loss();
revoke all on function academy_private.revoke_guardian_on_role_loss() from public,anon,authenticated,service_role;

-- Returns false if any prerequisite is missing. No information about unrelated
-- accounts is returned to the caller.
create function academy_private.consent_parent_ready(p_actor uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select p_actor is not null and exists(select 1 from auth.users u where u.id=p_actor and u.email_confirmed_at is not null and u.deleted_at is null and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=statement_timestamp()))
 and exists(select 1 from public.user_roles r where r.user_id=p_actor and r.role='parent');
$$;
revoke all on function academy_private.consent_parent_ready(uuid) from public, anon, authenticated, service_role;

-- Declaration is accepted only for an already-established link. A guessed child
-- ID never creates or claims a link. Independent verification remains pending.
create function public.review_guardian_declare(p_student uuid,p_relationship text,p_declared boolean) returns text
language plpgsql security definer set search_path='' as $$
declare actor uuid:=(select auth.uid()); existing academy_private.guardian_authority%rowtype;
begin
 if not academy_private.consent_parent_ready(actor) or p_declared is distinct from true or p_relationship is null or p_relationship not in ('parent','legal_guardian') or p_student is null then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('guardian:'||actor::text||':'||p_student::text,0));
 if not academy_private.consent_parent_ready(actor) or not exists(select 1 from public.parent_students where parent_id=actor and student_id=p_student) then raise exception 'Unavailable'; end if;
 select * into existing from academy_private.guardian_authority where parent_id=actor and student_id=p_student;
 if found then
   if existing.relationship<>p_relationship then raise exception 'Unavailable'; end if;
   return existing.state;
 end if;
 insert into academy_private.guardian_authority(parent_id,student_id,relationship,state) values(actor,p_student,p_relationship,'pending');
 insert into academy_private.guardian_events(parent_id,student_id,actor_id,event,relationship) values(actor,p_student,actor,'declared',p_relationship);
 return 'pending';
end; $$;

-- An independently authorized operator verifies or suspends a declared link.
-- The event records no identity documents, free text, or external references.
create function public.review_guardian_decide(p_parent uuid,p_student uuid,p_decision text) returns text
language plpgsql security definer set search_path='' as $$
declare actor uuid:=(select auth.uid()); item academy_private.guardian_authority%rowtype;
begin
 if actor is null or actor=p_parent or actor=p_student or p_decision is null or p_decision not in ('verify','suspend') or not exists(select 1 from public.user_roles where user_id=actor and role='admin') then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('guardian:'||p_parent::text||':'||p_student::text,0));
 select * into item from academy_private.guardian_authority where parent_id=p_parent and student_id=p_student for update;
 if not found or not exists(select 1 from public.user_roles where user_id=actor and role='admin') then raise exception 'Unavailable'; end if;
 if p_decision='verify' then
   if item.state<>'pending' or not exists(select 1 from academy_private.guardian_verification_policy where singleton and independent_review_enabled) or not academy_private.consent_parent_ready(p_parent) or not exists(select 1 from public.parent_students where parent_id=p_parent and student_id=p_student) then raise exception 'Unavailable'; end if;
   update academy_private.guardian_authority set state='verified',verification_method='independent_review',updated_at=clock_timestamp() where parent_id=p_parent and student_id=p_student;
 else
   if item.state<>'verified' then raise exception 'Unavailable'; end if;
   update academy_private.guardian_authority set state='suspended',updated_at=clock_timestamp() where parent_id=p_parent and student_id=p_student;
 end if;
 insert into academy_private.guardian_events(parent_id,student_id,actor_id,event,relationship,verification_method) values(p_parent,p_student,actor,case when p_decision='verify' then 'verified' else 'suspended' end,item.relationship,'independent_review');
 return case when p_decision='verify' then 'verified' else 'suspended' end;
end; $$;

-- Invitation codes are generated server-side from cryptographic UUIDs and
-- only their SHA-256 digests are stored. They create a pending application,
-- never an active link. An approved operator workflow is still required.
create table academy_private.guardian_invitations (
  token_hash text primary key check(token_hash ~ '^[0-9a-f]{64}$'),
  issuer_id uuid not null, target_id uuid not null, student_id uuid not null,
  created_at timestamptz not null default clock_timestamp(),
  expires_at timestamptz not null,
  used_at timestamptz,
  check(issuer_id<>target_id and issuer_id<>student_id and target_id<>student_id)
);
revoke all on academy_private.guardian_invitations from public,anon,authenticated,service_role;
create function public.review_guardian_invite(p_student uuid,p_target uuid) returns text
language plpgsql security definer set search_path='' as $$
declare actor uuid:=(select auth.uid()); token text;
begin
 if actor is null or p_target is null or p_student is null or actor=p_target or not academy_private.consent_parent_ready(actor) or not academy_private.consent_parent_ready(p_target) then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('guardian-inviter:'||actor::text,0));
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('guardian:'||actor::text||':'||p_student::text,0));
 if not academy_private.consent_parent_ready(actor) or not academy_private.consent_parent_ready(p_target) or not exists(select 1 from public.parent_students where parent_id=actor and student_id=p_student) or not exists(select 1 from academy_private.guardian_authority where parent_id=actor and student_id=p_student and state='verified') or (select count(*) from academy_private.guardian_invitations where issuer_id=actor and created_at>clock_timestamp()-interval '1 day')>=10 then raise exception 'Unavailable'; end if;
 token:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
 insert into academy_private.guardian_invitations(token_hash,issuer_id,target_id,student_id,expires_at) values(encode(sha256(convert_to(token,'UTF8')),'hex'),actor,p_target,p_student,clock_timestamp()+interval '1 hour');
 return token;
end; $$;
create function public.review_guardian_accept_invite(p_token text,p_relationship text,p_declared boolean) returns text
language plpgsql security definer set search_path='' as $$
declare actor uuid:=(select auth.uid()); inv academy_private.guardian_invitations%rowtype;
begin
 if not academy_private.consent_parent_ready(actor) or p_token is null or p_token !~ '^[0-9a-f]{64}$' or p_relationship is null or p_relationship not in ('parent','legal_guardian') or p_declared is distinct from true then raise exception 'Unavailable'; end if;
 select * into inv from academy_private.guardian_invitations where token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex') for update;
 if not found or inv.target_id<>actor or inv.used_at is not null or inv.expires_at<=clock_timestamp() then raise exception 'Unavailable'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('guardian:'||inv.issuer_id::text||':'||inv.student_id::text,0));
 if not academy_private.consent_parent_ready(actor) or not academy_private.consent_parent_ready(inv.issuer_id) or not exists(select 1 from public.parent_students where parent_id=inv.issuer_id and student_id=inv.student_id) or not exists(select 1 from academy_private.guardian_authority where parent_id=inv.issuer_id and student_id=inv.student_id and state='verified') or exists(select 1 from academy_private.guardian_authority where parent_id=actor and student_id=inv.student_id) then raise exception 'Unavailable'; end if;
 insert into academy_private.guardian_authority(parent_id,student_id,relationship,state) values(actor,inv.student_id,p_relationship,'pending');
 insert into academy_private.guardian_events(parent_id,student_id,actor_id,event,relationship) values(actor,inv.student_id,actor,'declared',p_relationship);
 update academy_private.guardian_invitations set used_at=clock_timestamp() where token_hash=inv.token_hash;
 return 'pending';
end; $$;

-- Version and full Georgian notice are fetched together from approved config;
-- clients cannot supply or replace the text. No versions are configured here.
create function public.review_consent_notices(p_expected_parent uuid,p_student uuid)
returns table(purpose text,version text,notice_ka text,state text,recorded_version text,revision bigint)
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=(select auth.uid());
begin
 if actor is distinct from p_expected_parent or not academy_private.consent_parent_ready(actor) or not exists(select 1 from public.parent_students where parent_id=actor and student_id=p_student) or not exists(select 1 from academy_private.guardian_authority where parent_id=actor and student_id=p_student and guardian_authority.state='verified') then raise exception 'Unavailable'; end if;
 return query select p.purpose,p.current_version,n.notice_ka,coalesce(c.state,'not_recorded'),c.version,coalesce(c.revision,0) from academy_private.consent_purposes p join academy_private.consent_notices n on (n.purpose,n.version)=(p.purpose,p.current_version) left join academy_private.consent_current c on c.parent_id=actor and c.student_id=p_student and c.purpose=p.purpose where p.enabled order by p.purpose;
end; $$;

-- Current account may see its own records even if a relationship is revoked.
create function public.review_my_consent_records(p_expected_parent uuid)
returns table(student_id uuid,purpose text,version text,state text,revision bigint,changed_at timestamptz,withdrawn_at timestamptz)
language plpgsql stable security definer set search_path='' as $$
begin
 if (select auth.uid()) is null or (select auth.uid()) is distinct from p_expected_parent then raise exception 'Unavailable'; end if;
 return query select c.student_id,c.purpose,c.version,c.state,c.revision,c.changed_at,c.withdrawn_at from academy_private.consent_current c where c.parent_id=(select auth.uid()) order by c.changed_at desc limit 200;
end; $$;

create function public.review_consent_change(p_expected_parent uuid,p_request uuid,p_student uuid,p_purpose text,p_version text,p_action text,p_expected_revision bigint,p_confirmed boolean) returns bigint
language plpgsql security definer set search_path='' as $$
declare actor uuid:=(select auth.uid()); prev academy_private.consent_events%rowtype; cur academy_private.consent_current%rowtype; new_revision bigint;
begin
 if actor is null or actor is distinct from p_expected_parent or p_request is null or p_student is null or p_purpose is null or p_version is null or p_action is null or p_action not in ('grant','withdraw') or p_expected_revision is null or p_expected_revision<0 or p_confirmed is distinct from true then raise exception 'Unavailable'; end if;
 -- Serialize request-id reuse and the parent/child/purpose state transition.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('consent-request:'||p_request::text,0));
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('consent:'||actor::text||':'||p_student::text||':'||p_purpose,0));
 select * into prev from academy_private.consent_events where request_id=p_request;
 if found then
   if prev.parent_id<>actor or prev.student_id<>p_student or prev.purpose<>p_purpose or prev.version<>p_version or prev.action<>p_action or prev.expected_revision<>p_expected_revision then raise exception 'Unavailable'; end if;
   return prev.revision;
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('guardian:'||actor::text||':'||p_student::text,0));
 select * into cur from academy_private.consent_current where parent_id=actor and student_id=p_student and purpose=p_purpose for update;
 if coalesce(cur.revision,0)<>p_expected_revision then raise exception 'Unavailable'; end if;
 if p_action='grant' then
   if not academy_private.consent_parent_ready(actor) or not exists(select 1 from public.parent_students where parent_id=actor and student_id=p_student) or not exists(select 1 from academy_private.guardian_authority where parent_id=actor and student_id=p_student and state='verified') or not exists(select 1 from academy_private.consent_purposes where purpose=p_purpose and current_version=p_version and enabled) then raise exception 'Unavailable'; end if;
 else
   -- A former guardian can withdraw their own recorded consent even after link
   -- or role loss. No other parent's record can be changed.
   if cur.state is distinct from 'granted' or cur.version<>p_version then raise exception 'Unavailable'; end if;
 end if;
 new_revision:=p_expected_revision+1;
 insert into academy_private.consent_current(parent_id,student_id,purpose,version,state,revision,withdrawn_at) values(actor,p_student,p_purpose,p_version,case when p_action='grant' then 'granted' else 'withdrawn' end,new_revision,case when p_action='withdraw' then clock_timestamp() else null end)
 on conflict(parent_id,student_id,purpose) do update set version=excluded.version,state=excluded.state,revision=excluded.revision,changed_at=clock_timestamp(),withdrawn_at=excluded.withdrawn_at;
 insert into academy_private.consent_events(request_id,parent_id,student_id,purpose,version,action,expected_revision,revision) values(p_request,actor,p_student,p_purpose,p_version,p_action,p_expected_revision,new_revision);
 return new_revision;
end; $$;
revoke all on function public.review_guardian_declare(uuid,text,boolean), public.review_guardian_decide(uuid,uuid,text), public.review_guardian_invite(uuid,uuid), public.review_guardian_accept_invite(text,text,boolean), public.review_consent_notices(uuid,uuid), public.review_my_consent_records(uuid), public.review_consent_change(uuid,uuid,uuid,text,text,text,bigint,boolean) from public,anon,authenticated,service_role;
grant execute on function public.review_guardian_declare(uuid,text,boolean), public.review_guardian_decide(uuid,uuid,text), public.review_guardian_invite(uuid,uuid), public.review_guardian_accept_invite(text,text,boolean), public.review_consent_notices(uuid,uuid), public.review_my_consent_records(uuid), public.review_consent_change(uuid,uuid,uuid,text,text,text,bigint,boolean) to authenticated;
commit;
