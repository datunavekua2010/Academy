// Optional disposable local PostgreSQL; never connects to a real Supabase project.
import EmbeddedPostgres from '../.scratch/postgres/node_modules/embedded-postgres/dist/index.js';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {createServer} from 'node:net';
import assert from 'node:assert/strict';
const port=await new Promise((resolve,reject)=>{const s=createServer();s.once('error',reject);s.listen(0,'127.0.0.1',()=>{const port=s.address().port;s.close(e=>e?reject(e):resolve(port));});});
const dir=await mkdtemp('.scratch/postgres/unlink-');
const pg=new EmbeddedPostgres({databaseDir:dir,port,user:'localtest',password:'temporary-local-test',persistent:false,postgresFlags:['-h','127.0.0.1'],onLog:()=>{},onError:()=>{}});
let started=false;const clients=[];
try {
 await pg.initialise();await pg.start();started=true;
 for(let i=0;i<3;i++){const c=pg.getPgClient('postgres','127.0.0.1');await c.connect();await c.query("set statement_timeout='8s'");clients.push(c);}
 const [a,b,monitor]=clients;
 await a.query(`create role anon;create role authenticated;create role service_role;create schema auth;
 create table auth.users(id uuid primary key,email_confirmed_at timestamptz default now(),banned_until timestamptz,deleted_at timestamptz,is_anonymous boolean default false);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated,anon;grant execute on function auth.uid() to authenticated,anon;`);
 for(const f of ['20261120154717_initial_academy.sql','202611220001_tutor_lesson_notes.sql','202611230001_classrooms_review.sql','202611240001_teacher_tests_review.sql','202611250001_classroom_capacity_review.sql','202611260001_classroom_abuse_review.sql','202611270001_classroom_codes_review.sql','202611280001_admin_teacher_links_review.sql','202611290001_teacher_link_revoke_review.sql','202611300001_teacher_write_lock_review.sql','202612010001_homework_review.sql','202612020001_role_lifecycle_review.sql','202612030001_parent_link_review.sql','202612040001_role_regrant_review.sql','202612050001_profile_provision_review.sql','202612060001_parent_dashboard_review.sql','202612070001_evidence_pilot_review.sql','202612080001_profile_reconcile_review.sql','202612090001_parent_link_requests_review.sql','202612100001_parent_data_minimization_review.sql','202612110001_parent_link_rpc_privileges_review.sql'])await a.query(await readFile('supabase/migrations/'+f,'utf8'));
 for(const f of ['parent-consent-candidate.sql','parent-progress-consent-candidate.sql','parent-self-unlink-candidate.sql'])await a.query(await readFile('supabase/review/'+f,'utf8'));
 const id=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`,[admin,parent,child,other]=[1,2,3,4].map(id);
 for(const x of [admin,parent,child,other]){await a.query('insert into auth.users(id) values($1)',[x]);await a.query("insert into public.profiles(id,display_name,first_name) values($1,'Name','Name')",[x]);}
 for(const [x,r] of [[admin,'admin'],[parent,'parent'],[child,'student'],[other,'parent']])await a.query('insert into public.user_roles values($1,$2)',[x,r]);
 await a.query('insert into public.parent_students values($1,$2),($3,$2)',[parent,child,other]);
 await a.query('update academy_private.parent_self_unlink_policy set enabled=true');await a.query('update academy_private.guardian_verification_policy set independent_review_enabled=true');
 await a.query("insert into academy_private.consent_notices values('parent_progress','v1',$1)",['test '.repeat(30)]);await a.query("insert into academy_private.consent_purposes values('parent_progress','v1',true)");
 const actor=async(c,x)=>{await c.query('reset role;set role authenticated');await c.query("select set_config('request.jwt.claim.sub',$1,false)",[x]);};
 const wait=async c=>{for(let i=0;i<150;i++){if((await monitor.query('select wait_event_type from pg_stat_activity where pid=$1',[c.processID])).rows[0]?.wait_event_type==='Lock')return;await new Promise(r=>setTimeout(r,20));}throw new Error('Expected a lock wait');};
 await actor(a,parent);await a.query("select public.review_guardian_declare($1,'parent',true)",[child]);await actor(a,admin);await a.query("select public.review_guardian_decide($1,$2,'verify')",[parent,child]);await actor(a,parent);await actor(b,parent);
 await a.query("select public.review_consent_change($1,$2,$3,'parent_progress','v1','grant',0,true)",[parent,id(100),child]);
 const read=c=>c.query('select * from public.parent_review_recent_attempts($1)',[child]);
 const unlink=(c,n)=>c.query('select public.review_parent_self_unlink($1,$2)',[id(n),child]);
 // Progress read wins; unlink waits until that read transaction commits.
 await a.query('begin');await read(a);const pendingUnlink=unlink(b,101);await wait(b);await a.query('commit');await pendingUnlink;await assert.rejects(()=>read(a));
 // Retrying a historical unlink does not remove a later link.
 await a.query('reset role');await a.query('insert into public.parent_students values($1,$2)',[parent,child]);await actor(a,parent);await unlink(a,101);
 await a.query('reset role');assert.equal((await a.query('select count(*)::int n from public.parent_students where parent_id=$1 and student_id=$2',[parent,child])).rows[0].n,1);
 // Make a synthetic second reviewed relationship solely for reverse ordering.
 await a.query("update academy_private.guardian_authority set state='verified',verification_method='independent_review' where parent_id=$1 and student_id=$2",[parent,child]);await actor(a,parent);
 await a.query('begin');await unlink(a,102);const blocked=read(b).then(()=>false,()=>true);await wait(b);await a.query('commit');assert.equal(await blocked,true);
 await a.query('reset role');assert.equal((await a.query('select count(*)::int n from public.parent_students where parent_id=$1 and student_id=$2',[other,child])).rows[0].n,1);
 console.log('Synthetic PostgreSQL parent read/unlink lock orderings passed.');
}finally{for(const c of clients)await c.end().catch(()=>{});if(started)await pg.stop();await rm(dir,{recursive:true,force:true});}
