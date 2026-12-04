// Isolated synthetic schema only; never connects to a real project.
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();
try {
 await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,email_confirmed_at timestamptz,banned_until timestamptz,deleted_at timestamptz,is_anonymous boolean default false);create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;grant usage on schema auth to authenticated,anon;grant execute on function auth.uid() to authenticated,anon;`);
 await db.exec(readFileSync('supabase/migrations/20261120154717_initial_academy.sql','utf8'));
 await db.exec(readFileSync('supabase/review/parent-consent-candidate.sql','utf8'));
 const id=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
 const [admin,p1,p2,p3,child,otherChild,p4]=[1,2,3,4,5,6,7].map(id), q=(s,a=[])=>db.query(s,a);
 const root=()=>db.exec('reset role'); const as=async x=>{await root();await db.exec('set role authenticated');await q("select set_config('request.jwt.claim.sub',$1,false)",[x]);};
 for(const x of [admin,p1,p2,p3,child,otherChild,p4]) {await q('insert into auth.users(id,email_confirmed_at) values($1,now())',[x]);await q("insert into public.profiles(id,display_name,first_name) values($1,'Name','Name')",[x]);}
 for(const [x,r] of [[admin,'admin'],[p1,'parent'],[p2,'parent'],[p3,'parent'],[p4,'parent'],[child,'student'],[otherChild,'student']]) await q('insert into public.user_roles values($1,$2)',[x,r]);
 await q('insert into public.parent_students values($1,$2),($3,$2),($4,$5)',[p1,child,p2,p3,otherChild]);
 // Test-only fabricated notice: never shipped as legal copy or a real purpose.
 await q("insert into academy_private.consent_notices values('sample','v1',$1),('sample','v2',$1)",['TEST ONLY '.repeat(20)]);
 await q("insert into academy_private.consent_purposes values('sample','v1',false)");
 await assert.rejects(()=>q("update academy_private.consent_notices set notice_ka='changed' where purpose='sample' and version='v1'"));await assert.rejects(()=>q("delete from academy_private.consent_notices where purpose='sample' and version='v2'"));
 const declare=(student=child,relationship='parent',confirmed=true)=>q('select public.review_guardian_declare($1,$2,$3) as state',[student,relationship,confirmed]);
 const decide=(parent,decision,student=child)=>q('select public.review_guardian_decide($1,$2,$3) as state',[parent,student,decision]);
 const change=(request,student=child,action='grant',expected=0,version='v1',confirm=true)=>q("select public.review_consent_change(auth.uid(),$1,$2,'sample',$3,$4,$5,$6) as revision",[id(request),student,version,action,expected,confirm]);
 await as(p3);await assert.rejects(()=>declare());await assert.rejects(()=>change(101));await assert.rejects(()=>q('select * from public.review_consent_notices(auth.uid(),$1)',[child]));
 await as(p1);await assert.rejects(()=>declare(otherChild));await assert.rejects(()=>declare(child,'parent',false));
 await root();await q('update auth.users set email_confirmed_at=null where id=$1',[p1]);await as(p1);await assert.rejects(()=>declare());
 await root();await q('update auth.users set email_confirmed_at=now() where id=$1',[p1]);await as(p1);
 assert.equal((await declare()).rows[0].state,'pending');await assert.rejects(()=>change(102));await assert.rejects(()=>decide(p1,'verify'));await assert.rejects(()=>q('select * from academy_private.guardian_events'));
 await as(admin);await assert.rejects(()=>decide(p1,'verify'));await root();await q('update academy_private.guardian_verification_policy set independent_review_enabled=true');await as(admin);assert.equal((await decide(p1,'verify')).rows[0].state,'verified');
 await as(p1);
 const invite=async target=>(await q('select public.review_guardian_invite($1,$2) as token',[child,target])).rows[0].token;
 const accept=token=>q("select public.review_guardian_accept_invite($1,'legal_guardian',true) as state",[token]);
 const expired=await invite(p2);await root();await q("update academy_private.guardian_invitations set expires_at=now()-interval '1 second' where target_id=$1",[p2]);await as(p2);await assert.rejects(()=>accept(expired));await assert.rejects(()=>accept('a'.repeat(64)));
 await as(p1);const token=await invite(p2);assert.equal(token.length,64);await as(p3);await assert.rejects(()=>accept(token));await as(p2);assert.equal((await accept(token)).rows[0].state,'pending');await assert.rejects(()=>accept(token));
 await as(p1);const unlinkedToken=await invite(p4);await as(p4);assert.equal((await accept(unlinkedToken)).rows[0].state,'pending');await assert.rejects(()=>change(115));await root();assert.equal((await q('select * from public.parent_students where parent_id=$1 and student_id=$2',[p4,child])).rows.length,0);await as(admin);await assert.rejects(()=>decide(p4,'verify'));
 await as(p1);assert.deepEqual((await q('select * from public.review_consent_notices(auth.uid(),$1)',[child])).rows,[]);await assert.rejects(()=>change(103));
 await root();await q("update academy_private.consent_purposes set enabled=true where purpose='sample'");
 await as(p1);assert.equal((await q('select * from public.review_consent_notices(auth.uid(),$1)',[child])).rows.length,1);await assert.rejects(()=>change(104,child,'grant',0,'v1',false));
 assert.equal(Number((await change(105)).rows[0].revision),1);
 assert.equal(Number((await change(105)).rows[0].revision),1);await assert.rejects(()=>change(105,child,'withdraw',1));
 await as(p2);await assert.rejects(()=>change(106,child,'withdraw',1));await declare(child,'legal_guardian');await as(admin);await decide(p2,'verify');await as(p2);assert.equal(Number((await change(107)).rows[0].revision),1);
 // Revocation of parent link does not prevent withdrawing their own consent.
 await root();await q('delete from public.parent_students where parent_id=$1 and student_id=$2',[p1,child]);
 await as(p1);assert.equal((await q('select * from public.review_my_consent_records(auth.uid())')).rows.length,1);assert.equal(Number((await change(108,child,'withdraw',1)).rows[0].revision),2);
 // Delayed or replayed grants never reactivate a withdrawn record.
 await change(105);await assert.rejects(()=>change(109));
 await root();let row=(await q("select state,revision,withdrawn_at from academy_private.consent_current where parent_id=$1",[p1])).rows[0];assert.equal(row.state,'withdrawn');assert.equal(Number(row.revision),2);assert.ok(row.withdrawn_at);
 await as(p3);assert.equal((await q('select * from public.review_my_consent_records(auth.uid())')).rows.length,0);await assert.rejects(()=>change(110,child,'withdraw',2));
 await as(admin);await decide(p2,'suspend');await as(p2);await assert.rejects(()=>change(111,child,'grant',1));await change(112,child,'withdraw',1);
 await root();await q("update academy_private.consent_purposes set current_version='v2' where purpose='sample'");await q('insert into public.parent_students values($1,$2)',[p1,child]);await as(p1);await assert.rejects(()=>change(113,child,'grant',2,'v1'));await assert.rejects(()=>change(114,child,'grant',2,'v2'));
 await as(p3);await declare(otherChild);await as(admin);await decide(p3,'verify',otherChild);await as(p3);assert.equal(Number((await change(116,otherChild,'grant',0,'v2')).rows[0].revision),1);
 await root();await q("delete from public.user_roles where user_id=$1 and role='parent'",[p3]);await q("insert into public.user_roles values($1,'parent')",[p3]);await as(p3);await assert.rejects(()=>change(117,otherChild,'grant',1,'v2'));assert.equal(Number((await change(118,otherChild,'withdraw',1,'v2')).rows[0].revision),2);
 await db.exec('reset role;set role anon');await assert.rejects(()=>q('select * from public.review_my_consent_records(auth.uid())'));await db.exec('reset role;set role service_role');await assert.rejects(()=>q('select * from academy_private.consent_current'));
 console.log('Synthetic consent authority, isolation, versioning, withdrawal and replay tests passed.');
} finally {await db.close();}
