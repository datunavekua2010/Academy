// Synthetic database only. No real identities, support service, or Supabase.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const db = new PGlite();
try {
 await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;
 create table auth.users(id uuid primary key,email_confirmed_at timestamptz,banned_until timestamptz,deleted_at timestamptz,is_anonymous boolean default false);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated,anon;grant execute on function auth.uid() to authenticated,anon;`);
 for(const file of ['supabase/migrations/20261120154717_initial_academy.sql','supabase/review/parent-consent-candidate.sql','supabase/review/parent-support-case-candidate.sql']) await db.exec(readFileSync(file,'utf8'));
 const id=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
 const [parent,other,tutor,child,admin]=[1,2,3,4,5].map(id), q=(s,p=[])=>db.query(s,p), root=()=>db.exec('reset role');
 const as=async who=>{await root();await db.exec('set role authenticated');await q("select set_config('request.jwt.claim.sub',$1,false)",[who]);};
 for(const x of [parent,other,tutor,child,admin]){await q('insert into auth.users(id,email_confirmed_at) values($1,now())',[x]);await q("insert into public.profiles(id,display_name,first_name) values($1,'Name','Name')",[x]);}
 for(const [x,r] of [[parent,'parent'],[other,'parent'],[tutor,'teacher'],[child,'student'],[admin,'admin']]) await q('insert into public.user_roles values($1,$2)',[x,r]);
 await q('insert into public.parent_students values($1,$2)',[parent,child]);
 const open=(req,student=child,category='relationship_dispute')=>q('select public.review_parent_support_open($1,$2,$3) as state',[id(req),student,category]);
 const close=req=>q('select public.review_parent_support_close($1) as state',[id(req)]);
 const list=()=>q('select * from public.review_my_parent_support_cases()');
 await as(parent);await assert.rejects(()=>open(100));await assert.rejects(list);
 await root();await q('update academy_private.parent_support_policy set enabled=true');
 await as(parent);await assert.rejects(()=>open(100)); // a link alone is not a declaration
 await q("select public.review_guardian_declare($1,'parent',true)",[child]);
 await root();await q('update academy_private.guardian_verification_policy set independent_review_enabled=true');await as(admin);await q("select public.review_guardian_decide($1,$2,'verify')",[parent,child]);
 await root();await q("insert into academy_private.consent_notices values('sample','v1',$1)",['test '.repeat(30)]);await q("insert into academy_private.consent_purposes values('sample','v1',true)");
 await as(parent);await q("select public.review_consent_change($1,$2,$3,'sample','v1','grant',0,true)",[parent,id(200),child]);
 assert.equal((await open(100)).rows[0].state,'open');assert.equal((await open(100)).rows[0].state,'open');
 await assert.rejects(()=>open(100,child,'account_recovery'));await assert.rejects(()=>open(101,other));await assert.rejects(()=>open(101,child,'other'));
 assert.equal((await list()).rows.length,1);await assert.rejects(()=>close(100));
 await as(other);await assert.rejects(()=>open(100));await assert.rejects(()=>open(102));assert.equal((await list()).rows.length,0);await assert.rejects(()=>close(100));
 await as(tutor);await assert.rejects(()=>open(103));await assert.rejects(()=>close(100));assert.equal((await list()).rows.length,0);
 await as(admin);assert.equal((await close(100)).rows[0].state,'closed');assert.equal((await close(100)).rows[0].state,'closed');assert.equal((await list()).rows.length,0);
 await as(parent);assert.equal((await open(100)).rows[0].state,'closed');
 // Role/link loss allows a logged-in requester to ask for assistance, never access.
 await root();await q('delete from public.parent_students where parent_id=$1 and student_id=$2',[parent,child]);await q("delete from public.user_roles where user_id=$1 and role='parent'",[parent]);
 await as(parent);assert.equal((await open(104,child,'account_recovery')).rows[0].state,'open');
 await q("select public.review_consent_change($1,$2,$3,'sample','v1','withdraw',1,true)",[parent,id(201),child]);
 await root();assert.equal((await q('select state from academy_private.guardian_authority where parent_id=$1 and student_id=$2',[parent,child])).rows[0].state,'revoked');assert.equal((await q('select count(*)::int n from public.parent_students where parent_id=$1',[parent])).rows[0].n,0);
 const events=await q('select request_id,actor_id,event from academy_private.parent_support_events order by id');assert.deepEqual(events.rows.map(x=>x.event),['opened','closed','opened']);assert.equal(events.rows[1].actor_id,admin);
 // An administrator cannot close their own case, including a multi-role parent.
 await q("insert into public.user_roles values($1,'admin')",[parent]);await as(parent);await assert.rejects(()=>close(104));
 await root();await q("update auth.users set banned_until=now()+interval '1 day' where id=$1",[admin]);await as(admin);await assert.rejects(()=>close(104));
 await root();await q('update auth.users set banned_until=null where id=$1',[admin]);await as(admin);await close(104);
 await root();assert.equal((await q("select state from academy_private.consent_current where parent_id=$1 and student_id=$2 and purpose='sample'",[parent,child])).rows[0].state,'withdrawn');
 await as(parent);await assert.rejects(()=>q("select public.review_consent_change($1,$2,$3,'sample','v1','grant',2,true)",[parent,id(202),child]));
 await root();await q('update auth.users set email_confirmed_at=null where id=$1',[parent]);await as(parent);await assert.rejects(list);await root();await q('update auth.users set email_confirmed_at=now() where id=$1',[parent]);
 await as(parent);await assert.rejects(()=>q('select * from academy_private.parent_support_events'));await db.exec('begin isolation level repeatable read');await assert.rejects(list);await db.exec('rollback');
 await root();await q('update academy_private.parent_support_policy set enabled=false');await as(parent);await assert.rejects(()=>open(104,child,'account_recovery'));await assert.rejects(list);
 for(const role of ['anon','service_role']){await root();await db.exec('set role '+role);await assert.rejects(()=>list());await assert.rejects(()=>q('select * from academy_private.parent_support_cases'));}
 console.log('Synthetic parent support case authorization, audit, role-loss and no-access tests passed.');
} finally {await db.close();}
