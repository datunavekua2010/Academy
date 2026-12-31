import { expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';

it('lets a new student request a classroom by code and requires teacher approval', async () => {
 const db=new PGlite();
 try {
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon;`);
  for(const f of ['20261120154717_initial_academy.sql','202611230001_classrooms_review.sql','202611250001_classroom_capacity_review.sql','202611260001_classroom_abuse_review.sql','202611270001_classroom_codes_review.sql','202611280001_admin_teacher_links_review.sql','202611290001_teacher_link_revoke_review.sql','202703050001_classroom_join_requests.sql']) await db.exec(readFileSync(`supabase/migrations/${f}`,'utf8'));
  const [teacher,other,newbie,second,rateTester]=[1,2,3,4,5].map(n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`);
  for(const id of [teacher,other,newbie,second,rateTester]) {await db.query('insert into auth.users values($1)',[id]); await db.query("insert into public.profiles(id,display_name,first_name) values($1,'სატესტო','სატესტო')",[id]);}
  for(const [id,role] of [[teacher,'teacher'],[other,'teacher'],[newbie,'student'],[second,'student'],[rateTester,'student']]) await db.query('insert into public.user_roles values($1,$2)',[id,role]);
  const q=<T=Record<string,unknown>>(s:string,a:unknown[]=[])=>db.query<T>(s,a);
  const as=async(id:string|null)=>{await db.exec(id?'reset role; set role authenticated':'reset role; set role anon'); if(id) await q("select set_config('request.jwt.claim.sub',$1,false)",[id]);};
  const digest=(c:string)=>c.repeat(64).slice(0,64);
  const codeA='a'.repeat(64), codeB='b'.repeat(64);

  await as(teacher);
  const room=(await q<{id:string}>("select public.teacher_classroom_save(null,'Room',1::smallint,'',null) as id")).rows[0].id;
  // Issue a code with capacity 1 through the signed-in teacher wrapper.
  expect((await q<{ok:boolean}>('select public.teacher_classroom_code_create($1,$2,$3::date,$4,$5) as ok',[room,1,'9998-01-01',1,codeA])).rows[0].ok).toBe(true);

  await as(other);
  await expect(q('select public.teacher_classroom_code_create($1,$2,$3::date,$4,$5)',[room,2,'9998-01-01',1,codeB])).rejects.toThrow();
  await expect(q('select public.teacher_classroom_join_requests($1)',[room])).rejects.toThrow();

  // New account: no teacher link exists yet.
  await as(newbie);
  expect(Number((await q<{n:number}>('select count(*) as n from public.teacher_students where student_id=$1',[newbie])).rows[0].n)).toBe(0);
  expect((await q<{status:string}>('select public.student_classroom_join_request($1) as status',[codeA])).rows[0].status).toBe('requested');
  expect((await q<{status:string}>('select public.student_classroom_join_request($1) as status',[codeA])).rows[0].status).toBe('pending');
  expect(Number((await q<{n:number}>('select count(*) as n from public.teacher_students where student_id=$1',[newbie])).rows[0].n)).toBe(0);

  await as(second);
  expect((await q<{status:string}>('select public.student_classroom_join_request($1) as status',[codeA])).rows[0].status).toBe('requested');
  await as(rateTester);
  expect((await q<{status:string}>('select public.student_classroom_join_request($1) as status',[codeB])).rows[0].status).toBe('invalid');
  for(let i=0;i<9;i++) expect((await q<{status:string}>('select public.student_classroom_join_request($1) as status',[codeB])).rows[0].status).toBe('invalid');
  expect((await q<{status:string}>('select public.student_classroom_join_request($1) as status',[codeB])).rows[0].status).toBe('limited');

  await as(teacher);
  const pending=async()=> (await q<{request_id:string;student_id:string;display_name:string}>('select * from public.teacher_classroom_join_requests($1)',[room])).rows;
  const requests=await pending();
  expect(requests.map(r=>r.student_id).sort()).toEqual([newbie,second].sort());
  expect(requests.every(r=>r.display_name==='სატესტო')).toBe(true);
  const firstRequest=requests.find(r=>r.student_id===newbie)!.request_id;
  const secondRequest=requests.find(r=>r.student_id===second)!.request_id;

  await as(other);
  await expect(q('select public.teacher_classroom_join_request_decide($1,true)',[firstRequest])).rejects.toThrow();

  await as(teacher);
  expect((await q<{ok:boolean}>('select public.teacher_classroom_join_request_decide($1,true) as ok',[firstRequest])).rows[0].ok).toBe(true);
  await expect(q('select public.teacher_classroom_join_request_decide($1,false)',[secondRequest])).resolves.toBeTruthy();
  await as(newbie);
  expect((await q<{status:string}>('select public.student_classroom_join_request($1) as status',[codeA])).rows[0].status).toBe('member');
  await as(second);
  expect((await q<{status:string}>('select public.student_classroom_join_request($1) as status',[codeA])).rows[0].status).toBe('requested');

  await as(teacher);
  await expect(q('select public.teacher_classroom_join_request_decide($1,true)',[secondRequest])).rejects.toThrow();
  const diff=await pending();
  expect(diff.map(r=>r.student_id)).toEqual([second]);
  expect((await q<{ok:boolean}>('select public.teacher_classroom_code_revoke($1) as ok',[room])).rows[0].ok).toBe(true);

  await as(rateTester);
  expect((await q<{status:string}>('select public.student_classroom_join_request($1) as status',[codeA])).rows[0].status).toBe('limited');
  await as(second);
  expect((await q<{status:string}>('select public.student_classroom_join_request($1) as status',[codeA])).rows[0].status).toBe('invalid');
  await as(null);
  await expect(q('select public.student_classroom_join_request($1)',[codeA])).rejects.toThrow();

  await db.exec('reset role');
  const links=(await q<{n:number}>('select count(*) as n from public.teacher_students where teacher_id=$1',[teacher])).rows[0].n;
  const members=(await q<{n:number}>('select count(*) as n from public.classroom_students where classroom_id=$1',[room])).rows[0].n;
  expect(Number(links)).toBe(1); expect(Number(members)).toBe(1);
  const states=(await q<{student_id:string;status:string;decided_by:string|null}>('select student_id,status,decided_by from academy_private.classroom_join_requests where classroom_id=$1 order by student_id',[room])).rows;
  expect(states.find(r=>r.student_id===newbie)).toMatchObject({status:'approved',decided_by:teacher});
  expect(states.find(r=>r.student_id===second)).toMatchObject({status:'pending',decided_by:null});
 } finally {await db.close();}
},30000);
