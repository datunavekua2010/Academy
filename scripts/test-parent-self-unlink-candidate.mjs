// Synthetic local database. Never a production or Supabase integration test.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();
try {
 await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;
 create table auth.users(id uuid primary key,email_confirmed_at timestamptz default now(),banned_until timestamptz,deleted_at timestamptz,is_anonymous boolean default false);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated,anon;grant execute on function auth.uid() to authenticated,anon;`);
 for(const f of ['20261120154717_initial_academy.sql','202611220001_tutor_lesson_notes.sql','202611230001_classrooms_review.sql','202611240001_teacher_tests_review.sql','202611250001_classroom_capacity_review.sql','202611260001_classroom_abuse_review.sql','202611270001_classroom_codes_review.sql','202611280001_admin_teacher_links_review.sql','202611290001_teacher_link_revoke_review.sql','202611300001_teacher_write_lock_review.sql','202612010001_homework_review.sql','202612020001_role_lifecycle_review.sql','202612030001_parent_link_review.sql','202612040001_role_regrant_review.sql','202612050001_profile_provision_review.sql','202612060001_parent_dashboard_review.sql','202612070001_evidence_pilot_review.sql','202612080001_profile_reconcile_review.sql','202612090001_parent_link_requests_review.sql','202612100001_parent_data_minimization_review.sql','202612110001_parent_link_rpc_privileges_review.sql']) await db.exec(readFileSync('supabase/migrations/'+f,'utf8'));
 for(const f of ['parent-consent-candidate.sql','parent-progress-consent-candidate.sql','parent-self-unlink-candidate.sql']) await db.exec(readFileSync('supabase/review/'+f,'utf8'));
 const id=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`,[admin,parent,other,tutor,child,child2]=[1,2,3,4,5,6].map(id),q=(s,p=[])=>db.query(s,p),root=()=>db.exec('reset role');
 const as=async x=>{await root();await db.exec('set role authenticated');await q("select set_config('request.jwt.claim.sub',$1,false)",[x]);};
 for(const x of [admin,parent,other,tutor,child,child2]){await q('insert into auth.users(id) values($1)',[x]);await q("insert into public.profiles(id,display_name,first_name) values($1,'Name','Name')",[x]);}
 for(const [x,r] of [[admin,'admin'],[parent,'parent'],[other,'parent'],[tutor,'teacher'],[child,'student'],[child2,'student']])await q('insert into public.user_roles values($1,$2)',[x,r]);
 await q('insert into public.parent_students values($1,$3),($2,$3),($2,$4)',[parent,other,child,child2]);
 const unlink=(request,student=child)=>q('select public.review_parent_self_unlink($1,$2) as result',[id(request),student]);
 await as(parent);await assert.rejects(()=>unlink(100));
 await root();await q('update academy_private.parent_self_unlink_policy set enabled=true');await q('update academy_private.guardian_verification_policy set independent_review_enabled=true');
 await as(parent);await q("select public.review_guardian_declare($1,'parent',true)",[child]);await as(admin);await q("select public.review_guardian_decide($1,$2,'verify')",[parent,child]);
 await root();await q("insert into academy_private.consent_notices values('parent_progress','v1',$1)",['test '.repeat(30)]);await q("insert into academy_private.consent_purposes values('parent_progress','v1',true)");
 await as(parent);await q("select public.review_consent_change($1,$2,$3,'parent_progress','v1','grant',0,true)",[parent,id(200),child]);
 assert.deepEqual((await q('select * from public.parent_review_recent_attempts($1)',[child])).rows,[]);
 await assert.rejects(()=>unlink(101,child2));await as(tutor);await assert.rejects(()=>unlink(102));
 await as(parent);assert.equal((await unlink(100)).rows[0].result,'unlinked');await assert.rejects(()=>q('select * from public.parent_review_recent_attempts($1)',[child]));
 await q("select public.review_consent_change($1,$2,$3,'parent_progress','v1','withdraw',1,true)",[parent,id(201),child]);
 await root();assert.equal((await q('select count(*)::int n from public.parent_students where parent_id=$1 and student_id=$2',[other,child])).rows[0].n,1);assert.equal((await q('select state from academy_private.guardian_authority where parent_id=$1 and student_id=$2',[parent,child])).rows[0].state,'revoked');assert.equal((await q('select state from academy_private.consent_current where parent_id=$1',[parent])).rows[0].state,'withdrawn');
 // A delayed retry cannot remove a newly established link or reverify authority.
 await q('insert into public.parent_students values($1,$2)',[parent,child]);await as(parent);assert.equal((await unlink(100)).rows[0].result,'unlinked');await assert.rejects(()=>q('select * from public.parent_review_recent_attempts($1)',[child]));
 await root();assert.equal((await q('select count(*)::int n from public.parent_students where parent_id=$1 and student_id=$2',[parent,child])).rows[0].n,1);assert.equal((await q('select count(*)::int n from academy_private.parent_self_unlink_events')).rows[0].n,1);
 await as(other);await assert.rejects(()=>unlink(100));await assert.rejects(()=>q('select * from academy_private.parent_self_unlink_events'));
 await as(parent);await db.exec('begin isolation level repeatable read');await assert.rejects(()=>unlink(103));await db.exec('rollback');
 await root();await q('update academy_private.parent_self_unlink_policy set enabled=false');await as(parent);await assert.rejects(()=>unlink(100));
 for(const role of ['anon','service_role']){await root();await db.exec('set role '+role);await assert.rejects(()=>unlink(104));}
 console.log('Synthetic own-link removal, consent withdrawal, retry and cross-family isolation tests passed.');
}finally{await db.close();}
