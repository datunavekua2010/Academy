import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { describe, expect, it } from 'vitest';
import { CURRICULUM } from '../src/practice/curriculum';
import { TEMPLATE_REGISTRY } from '../src/practice/templates/catalog';
import { parseSnapshot } from '../src/learning-path/path';

describe('Grade 8 backend migration', () => {
 it('adds the complete curriculum, stores grade and attempts, and preserves access boundaries', async () => {
  const db = new PGlite();
  try {
   await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
    create table auth.users(id uuid primary key, email_confirmed_at timestamptz, banned_until timestamptz, deleted_at timestamptz, is_anonymous boolean);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon;`);
   await db.exec(readFileSync('supabase/review/fresh-security-schema.sql','utf8'));
   for (const f of ['202612120001_learning_path_provisional.sql','202612130001_learning_path_diagnostic.sql','202702130001_grade8_backend.sql']) await db.exec(readFileSync('supabase/migrations/'+f,'utf8'));
   const count = async (table:string) => Number((await db.query<{n:string}>(`select count(*) n from public.${table} where grade=8`)).rows[0].n);
   const grade = CURRICULUM.find(g=>g.grade===8)!;
   expect(await count('curriculum_topics')).toBe(grade.topics.length);
   expect(await count('curriculum_units')).toBe(grade.topics.flatMap(t=>t.units).length);
   expect(await count('curriculum_subunits')).toBe(grade.topics.flatMap(t=>t.units.flatMap(u=>u.subtopics)).length);
   expect(await count('exercise_templates')).toBe(TEMPLATE_REGISTRY.all.filter(t=>t.grade===8).length);
   const rows = (await db.query<{template_id:string;topic_id:string;subunit_id:string}>("select template_id,topic_id,subunit_id from public.exercise_templates where grade=8 order by template_id")).rows;
   const expected = TEMPLATE_REGISTRY.all.filter(t=>t.grade===8).map(t=>({template_id:t.id,topic_id:t.topicId,subunit_id:t.subtopicId})).sort((a,b)=>a.template_id < b.template_id ? -1 : a.template_id > b.template_id ? 1 : 0);
   expect(rows).toEqual(expected);
   const student='00000000-0000-4000-8000-000000000001', other='00000000-0000-4000-8000-000000000002';
   for(const id of [student,other]) {
    await db.query('insert into auth.users(id,email_confirmed_at) values($1,now())',[id]);
    await db.query("insert into public.profiles(id,display_name,first_name) values($1,'Student','Student')",[id]);
    await db.query("insert into public.user_roles values($1,'student')",[id]);
    await db.query('insert into public.student_grades(student_id,grade) values($1,8)',[id]);
   }
   await expect(db.query('update public.student_grades set grade=9 where student_id=$1',[student])).rejects.toThrow();
   const as=async(id:string)=>{await db.exec('reset role; set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);};
   await as(student);
   const path=(await db.query<{path:unknown}>('select public.student_learning_path(true) path')).rows[0].path;
   expect(parseSnapshot(path)?.grade).toBe(8); expect(parseSnapshot(path)?.topics).toHaveLength(16);
   const result=JSON.stringify({id:'g8-attempt',score:4,correct:1,incorrect:0,answers:[],finishedAt:new Date().toISOString()});
   await db.query("insert into public.exercise_attempts(student_id,attempt_id,grade,topic_id,subunit_id,result) values($1,'g8-attempt',8,'g8-real-numbers','u01-01',$2::jsonb)",[student,result]);
   await expect(db.query("insert into public.exercise_attempts(student_id,attempt_id,grade,topic_id,subunit_id,result) values($1,'spoof',8,'g8-real-numbers','u01-01',$2::jsonb)",[other,result])).rejects.toThrow();
   await as(other);
   expect((await db.query('select * from public.exercise_attempts where student_id=$1',[student])).rows).toHaveLength(0);
   expect((await db.query<{path:unknown}>('select public.student_learning_path(false) path')).rows[0].path).toBeNull();
   await db.exec('reset role');
   const admin='00000000-0000-4000-8000-000000000005', target='00000000-0000-4000-8000-000000000006';
   await db.query('insert into auth.users(id,email_confirmed_at) values($1,now()),($2,now())',[admin,target]);
   await db.query("insert into public.profiles(id,display_name,first_name) values($1,'Admin','Admin')",[admin]);
   await db.query("insert into public.user_roles values($1,'admin')",[admin]);
   await as(admin);
   await db.query("select public.admin_provision_academy_profile('00000000-0000-4000-8000-000000000007',$1,'student','Learner','Learner',8::smallint,'AUTH-8')",[target]);
   await db.exec('reset role');
   expect((await db.query<{grade:number}>('select grade from public.student_grades where student_id=$1',[target])).rows[0].grade).toBe(8);
   const teacher='00000000-0000-4000-8000-000000000003';
   await db.query('insert into auth.users(id,email_confirmed_at) values($1,now())',[teacher]);
   await db.query("insert into public.profiles(id,display_name,first_name) values($1,'Teacher','Teacher')",[teacher]);
   await db.query("insert into public.user_roles values($1,'teacher')",[teacher]);
   await db.query('insert into public.teacher_students values($1,$2)',[teacher,student]);
   await as(teacher);
   const room=(await db.query<{id:string}>("select public.teacher_classroom_save(null,'Grade 8',8::smallint,'',null) id")).rows[0].id;
   expect(room).toBeTruthy();
   await expect(db.query("select public.teacher_classroom_save(null,'Grade 9',9::smallint,'',null)")).rejects.toThrow();
   const refs=JSON.stringify([{grade:8,topicId:'g8-real-numbers',subtopicId:'u01-01'}]);
   const request='00000000-0000-4000-8000-000000000004';
   const create=()=>db.query<{ids:string[]}>("select public.teacher_homework_create($1,$2,'Practice','',now()+interval '7 days',$3::jsonb) ids",[request,student,refs]);
   const ids=(await create()).rows[0].ids;expect(ids).toHaveLength(1);
   const testContent={title:'Grade 8',instructions:'',grade:8,minutes:null,nameField:true,dateField:true,branding:false,questions:[],sections:[{id:'one',grade:8,quantity:1,topicId:'g8-real-numbers',unitId:'g8-u01',subtopicId:'u01-01',templateId:''}]};
   // Unit ID is sourced from the seeded registry, not assumed from lesson IDs.
   const unit=grade.topics[0].units[0];testContent.sections[0].unitId=unit.id;
   expect((await db.query('select * from public.teacher_test_save(null,null,$1::jsonb)',[JSON.stringify(testContent)])).rows).toHaveLength(1);
   testContent.sections[0].grade=9;
   await expect(db.query('select * from public.teacher_test_save(null,null,$1::jsonb)',[JSON.stringify(testContent)])).rejects.toThrow();
   await as(student);
   expect((await db.query('select id from public.homework_assignments where id=$1',[ids[0]])).rows).toHaveLength(1);
   await as(other);
   expect((await db.query('select id from public.homework_assignments where id=$1',[ids[0]])).rows).toHaveLength(0);
  } finally { await db.close(); }
 }, 60000);
});
