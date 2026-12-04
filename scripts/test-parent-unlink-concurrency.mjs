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
 await a.query(await readFile('supabase/migrations/202702150001_parent_self_unlink.sql','utf8'));
 const id=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`,[admin,parent,child,other]=[1,2,3,4].map(id);
 for(const x of [admin,parent,child,other]){await a.query('insert into auth.users(id) values($1)',[x]);await a.query("insert into public.profiles(id,display_name,first_name) values($1,'Name','Name')",[x]);}
 for(const [x,r] of [[admin,'admin'],[parent,'parent'],[child,'student'],[other,'parent']])await a.query('insert into public.user_roles values($1,$2)',[x,r]);
 await a.query('insert into public.parent_students values($1,$2),($3,$2)',[parent,child,other]);
 const actor=async(c,x)=>{await c.query('reset role;set role authenticated');await c.query("select set_config('request.jwt.claim.sub',$1,false)",[x]);};
 const wait=async c=>{for(let i=0;i<150;i++){if((await monitor.query('select wait_event_type from pg_stat_activity where pid=$1',[c.processID])).rows[0]?.wait_event_type==='Lock')return;await new Promise(r=>setTimeout(r,20));}throw new Error('Expected a lock wait');};
 const unlink=(c,n)=>c.query('select public.parent_unlink_child($1,$2) as result',[id(n),child]);
 const revoke=(c,n)=>c.query("select public.admin_parent_link_change($1,$2,$3,'revoke','case-1') as result",[id(n),parent,child]);
 await actor(a,parent);await actor(b,admin);
 // Parent wins; an administrator's concurrent revoke waits and observes absence.
 await a.query('begin');await unlink(a,100);const blockedRevoke=revoke(b,101);await wait(b);await a.query('commit');assert.equal((await blockedRevoke).rows[0].result,false);
 await a.query('reset role');await a.query('insert into public.parent_students values($1,$2)',[parent,child]);await actor(a,parent);await unlink(a,100);
 await a.query('reset role');assert.equal((await a.query('select count(*)::int n from public.parent_students where parent_id=$1 and student_id=$2',[parent,child])).rows[0].n,1);
 // Admin wins; the subsequent unlink cannot claim a second removal.
 await b.query('begin');await revoke(b,102);await actor(a,parent);const blockedUnlink=unlink(a,103).then(()=>false,()=>true);await wait(a);await b.query('commit');assert.equal(await blockedUnlink,true);
 await a.query('reset role');assert.equal((await a.query('select count(*)::int n from public.parent_students where parent_id=$1 and student_id=$2',[other,child])).rows[0].n,1);
 assert.equal((await a.query('select count(*)::int n from academy_private.parent_unlink_events')).rows[0].n,1);
 console.log('Parent unlink/admin revoke ordering passed on separate synthetic PostgreSQL connections.');
}finally{for(const c of clients)await c.end().catch(()=>{});if(started)await pg.stop();await rm(dir,{recursive:true,force:true});}
