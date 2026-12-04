import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {expect,it} from 'vitest';

it('separates diagnostics and enforces student, linked-teacher and parent boundaries',async()=>{
 const db=new PGlite();
 try {
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users(id uuid primary key, email_confirmed_at timestamptz, banned_until timestamptz, deleted_at timestamptz, is_anonymous boolean);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon;`);
  await db.exec(readFileSync('supabase/review/fresh-security-schema.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702140001_adaptive_diagnostic_results.sql','utf8'));
  const student='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002',teacher='00000000-0000-4000-8000-000000000003',outsider='00000000-0000-4000-8000-000000000004',parent='00000000-0000-4000-8000-000000000005';
  for(const [id,role] of [[student,'student'],[other,'student'],[teacher,'teacher'],[outsider,'teacher'],[parent,'parent']]){await db.query('insert into auth.users values($1)',[id]);await db.query("insert into public.profiles(id,display_name,first_name) values($1,'Name','Name')",[id]);await db.query('insert into public.user_roles values($1,$2)',[id,role]);}
  await db.query('insert into public.teacher_students values($1,$2)',[teacher,student]);await db.query('insert into public.parent_students values($1,$2)',[parent,student]);
  await db.exec("insert into public.curriculum_topics values(1,'Sekreba','Addition',0);insert into public.curriculum_units values(1,'Sekreba','u','Unit',0);insert into public.curriculum_subunits values(1,'Sekreba','u','SuratiT-10','Add',0)");
  const as=async(id:string)=>{await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);};
  await as(student);
  await db.query("insert into public.adaptive_diagnostic_results(student_id,diagnostic_id,grade,topic_id,subunit_id,result) values($1,'00000000-0000-4000-8000-000000000010',1,'Sekreba','SuratiT-10','{}')",[student]);
  await expect(db.query("insert into public.adaptive_diagnostic_results(student_id,diagnostic_id,grade,topic_id,subunit_id,result) values($1,'00000000-0000-4000-8000-000000000011',1,'Sekreba','SuratiT-10','{}')",[other])).rejects.toThrow();
  expect((await db.query('select * from public.adaptive_diagnostic_results')).rows).toHaveLength(1);
  await expect(db.query("update public.adaptive_diagnostic_results set result='{}'")).rejects.toThrow();
  expect((await db.query('select * from public.exercise_attempts')).rows).toHaveLength(0);
  await as(other);expect((await db.query('select * from public.adaptive_diagnostic_results')).rows).toHaveLength(0);
  await as(teacher);expect((await db.query('select * from public.adaptive_diagnostic_results')).rows).toHaveLength(1);
  await expect(db.query("insert into public.adaptive_diagnostic_results(student_id,diagnostic_id,grade,topic_id,subunit_id,result) values($1,'00000000-0000-4000-8000-000000000012',1,'Sekreba','SuratiT-10','{}')",[student])).rejects.toThrow();
  await as(outsider);expect((await db.query('select * from public.adaptive_diagnostic_results')).rows).toHaveLength(0);
  await as(parent);expect((await db.query('select * from public.adaptive_diagnostic_results')).rows).toHaveLength(0);
  await db.exec('reset role');await db.query("delete from public.user_roles where user_id=$1 and role='student'",[student]);await as(teacher);expect((await db.query('select * from public.adaptive_diagnostic_results')).rows).toHaveLength(0);
  await db.exec('reset role;set role anon');await expect(db.query('select * from public.adaptive_diagnostic_results')).rejects.toThrow();
 } finally {await db.close();}
},30000);
