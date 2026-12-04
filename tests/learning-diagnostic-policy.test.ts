import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { describe, expect, it } from 'vitest';

describe('trusted diagnostic and path snapshot', () => {
 it('scores server-held answers, orders by percentage, persists across reads, and prevents cross-user access', async () => {
  const db = new PGlite();
  try {
   await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon;`);
   await db.exec(readFileSync('supabase/migrations/20261120154717_initial_academy.sql','utf8'));
   await db.exec(`create function academy_private.lock_role_lifecycle(p_id uuid,p_role text) returns void language plpgsql as $$ begin perform pg_advisory_xact_lock(hashtextextended(p_id::text||p_role,0)); end $$;`);
   for (const f of ['202612120001_learning_path_provisional.sql','202612130001_learning_path_diagnostic.sql']) await db.exec(readFileSync('supabase/migrations/'+f,'utf8'));
   const a='00000000-0000-4000-8000-000000000001', b='00000000-0000-4000-8000-000000000002';
   for (const id of [a,b]) {
    await db.query('insert into auth.users values($1)',[id]);
    await db.query("insert into public.profiles(id,display_name,first_name) values($1,'Name','Name')",[id]);
    await db.query("insert into public.user_roles values($1,'student')",[id]);
    await db.query('insert into public.student_grades(student_id,grade) values($1,1)',[id]);
   }
   await db.exec("insert into public.curriculum_topics values(1,'first','First',0),(1,'second','Second',1); insert into academy_private.diagnostic_tests(id,grade,title) values('test',1,'Test'); insert into academy_private.diagnostic_skills values('test','first','s'),('test','second','s');");
   for (let i=0;i<20;i++) await db.query("insert into academy_private.diagnostic_questions(test_id,id,topic_id,skill_id,position,prompt,options,answer,points) values('test',$1,$2,'s',$3,$4,'[\"yes\",\"no\"]','yes',$5)",[`q${i}`,i<10?'first':'second',i,`Question ${i}`,i<10?2:1]);
   await db.exec("update academy_private.diagnostic_tests set status='published' where id='test'");
   await expect(db.exec("update academy_private.diagnostic_questions set answer='no' where id='q0'")).rejects.toThrow();
   const as = async(id:string)=>{await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);};
   const call = async(op:string, question:string|null=null, choice:string|null=null) => (await db.query<{ result: any }>('select public.student_diagnostic($1,$2,$3) result',[op,question,choice])).rows[0].result;
   await as(a);
   const provisional=(await db.query<{path:any}>('select public.student_learning_path(true) path')).rows[0].path;
   let run=await call('start'); expect(run.total).toBe(20); expect(run.question).not.toHaveProperty('answer');
   await expect(db.query('select * from academy_private.diagnostic_questions')).rejects.toThrow();
   await expect(call('finish')).rejects.toThrow();
   await expect(call('answer','q3','yes')).rejects.toThrow();
   for(let i=0;i<20;i++) {
    expect(run.question.id).toBe(`q${i}`);
    // First topic: 8/10, second: 3/10. Raw points are 16 vs 3;
    // scores are 80% vs 30%, with the second topic first.
    run=await call('answer',`q${i}`, i<10 ? (i<8?'yes':'no') : (i<13?'yes':'no'));
   }
   expect(run.answered).toBe(20); expect(run.question).toBeNull();
   const done=await call('finish'); expect(done.status).toBe('finished');
   const path=(await db.query<{path:any}>('select public.student_learning_path(false) path')).rows[0].path;
   expect(path.id).not.toBe(provisional.id);
   expect(path.topics.map((x:{id:string})=>x.id)).toEqual(['second','first']);
   expect(path.baseline.scores.first.percent).toBe(80); expect(path.baseline.scores.second.percent).toBe(30);
   expect((await db.query<{path:any}>('select public.student_learning_path(true) path')).rows[0].path).toEqual(path);
   await expect(call('start')).rejects.toThrow();
   expect(await call('finish')).toEqual(done); // A lost response can be retried safely.
   await as(b); expect(await call('read')).toBeNull(); expect((await db.query<{path:any}>('select public.student_learning_path(false) path')).rows[0].path).toBeNull();
   await expect(db.query("update academy_private.learning_path_cycles set diagnostic_baseline='{}'::jsonb")).rejects.toThrow();
   // With equal percentages, a prerequisite for another topic wins the tie.
   await db.exec('reset role');
   await db.exec("insert into academy_private.learning_path_prerequisites values (1,'first','second')");
   await as(b); run=await call('start');
   for(let i=0;i<20;i++) run=await call('answer',`q${i}`, i%10<5?'yes':'no');
   await call('finish');
   const tied=(await db.query<{path:any}>('select public.student_learning_path(false) path')).rows[0].path;
   expect(tied.topics.map((x:{id:string})=>x.id)).toEqual(['second','first']);
   // Nine questions cannot create a definitive snapshot under the default threshold.
   const c='00000000-0000-4000-8000-000000000003';
   await db.exec('reset role');
   await db.query('insert into auth.users values($1)',[c]);
   await db.query("insert into public.profiles(id,display_name,first_name) values($1,'Name','Name')",[c]);
   await db.query("insert into public.user_roles values($1,'student')",[c]);
   await db.query('insert into public.student_grades(student_id,grade) values($1,2)',[c]);
   await db.exec("insert into public.curriculum_topics values(2,'only','Only',0); insert into academy_private.diagnostic_tests(id,grade,title) values('incomplete',2,'Incomplete'); insert into academy_private.diagnostic_skills values('incomplete','only','skill');");
   for (let i=0;i<9;i++) await db.query("insert into academy_private.diagnostic_questions(test_id,id,topic_id,skill_id,position,prompt,options,answer,points) values('incomplete',$1,'only','skill',$2,$3,'[\"yes\",\"no\"]','yes',1)",[`i${i}`,i,`Question ${i}`]);
   await db.exec("update academy_private.diagnostic_tests set status='published' where id='incomplete'");
   await as(c); await expect(call('start')).rejects.toThrow();
   expect((await db.query<{path:any}>('select public.student_learning_path(false) path')).rows[0].path).toBeNull();
  } finally { await db.close(); }
 },30000);
});
