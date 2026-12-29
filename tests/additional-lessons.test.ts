/** @vitest-environment jsdom */
import {describe,it,expect} from 'vitest';
import {ADDITIONAL_LESSONS,GRADE7_COMPLETION_LESSONS} from '../src/lessons/additionalLessonPlan';
import {getLessonContent} from '../src/lessons/content';
import {additionalLessons} from '../src/lessons/content/additional-lessons';
import {getLessonEntry,RETIRED_LESSON_IDS} from '../src/lessons/catalog';
import {lessonHomework,PRACTICE_REFS,practiceFollowupId} from '../src/lessons/foundationSkills';
import {hasLessonPracticeMapping,lessonFollowups} from '../src/lessons/followups';
import {hasTemplates,generateQuestion,generateBatch} from '../src/practice/generator';
import {readFileSync} from 'node:fs';
import {evaluateAnswer} from '../src/lessons/check';
import {lessonProgressKey,getLessonProgress} from '../src/lessons/progress';
import {GRADE6_HOMEWORK,GRADE6_TERM1_SKILLS} from '../src/lessons/grade6Foundations';

describe('supplementary lessons',()=>{
 for(const grade of [1,2,3,4,5,6,7]) it(`registers supplementary grade ${grade} lessons and matching homework`,async()=>{
  const specs=ADDITIONAL_LESSONS.filter(s=>s.id.startsWith(`g${grade}-`) && !RETIRED_LESSON_IDS.has(s.id));expect(specs).toHaveLength(grade===4?6:8);
  for(const spec of specs){
   expect(getLessonEntry(spec.id)?.title).toBe(spec.title);
   const registered=getLessonContent(spec.id)!;expect(registered).toBeDefined();const redesigned=grade<=6;const lesson=redesigned?additionalLessons.find(x=>x.id===spec.id)!:registered;expect(registered.screenCount).toBe(10);expect(lesson.screenCount).toBe(redesigned?7:10);
   const checks=lesson.activities.filter(a=>a.kind==='question'&&a.stage==='check');expect(checks.length).toBeGreaterThanOrEqual(grade<=6?3:grade===7?3:3);if(redesigned)expect(registered.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(grade===3||grade===4||grade===5||grade===6?3:2);if(grade===7)expect(registered.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);
   for(const a of checks){if(a.kind!=='question')throw Error('question');const r=a.response;const answer=r.type==='numeric'?String(r.answer):r.type==='choice'?r.answer:r.type==='coordinate-point'?`${r.x},${r.y}`:undefined;expect(answer).toBeDefined();expect(evaluateAnswer(a,answer!).verdict).toBe('correct');}
   if(grade>=4){expect(lessonProgressKey(spec.id)).toBe(`${spec.id}@grade${grade}-foundations-v1`);const sql=readFileSync('supabase/migrations/202702110001_grade4_7_supplementary_followups.sql','utf8');const ref=PRACTICE_REFS[spec.skill];expect(sql).toContain(`('${practiceFollowupId(spec.id,spec.skill)}',${grade},'${ref.topicId}','${ref.subtopicId}')`);}
   expect(lessonHomework(spec.id)).toEqual([spec.skill]);
   const ref=PRACTICE_REFS[spec.skill];expect(ref.grade).toBe(grade);expect(hasTemplates(ref)).toBe(true);
   const followup=practiceFollowupId(spec.id,spec.skill);expect(hasLessonPracticeMapping(followup)).toBe(true);
   localStorage.clear();const rows=await lessonFollowups(null,true,followup);expect(rows[0]).toMatchObject(ref);
  }
 });
});

it('Grade 5 improper-fraction homework only offers the listed fractions with one correct choice',()=>{
 const ref=PRACTICE_REFS.g5U07_7;
 for(let seed=0;seed<200;seed++){
  const q=generateQuestion(ref,seed,{templateId:'g5-u07-q29'})!;
  const listed=q.prompt.match(/\d+\/\d+/g)!;
  expect(q.options.slice().sort()).toEqual(listed.slice().sort());
  const improper=listed.filter(s=>{const [n,d]=s.split('/').map(Number);return n>=d});
  expect(improper).toEqual([q.answer]);
 }
});

it('keeps existing grade six term-one review scope and order unchanged',()=>{
 const main=Object.entries(GRADE6_HOMEWORK).filter(([id])=>/^g6-u20-l(?:[1-9]|1[0-9]|2[01])$/.test(id));
 expect(GRADE6_TERM1_SKILLS).toEqual([...new Set(main.flatMap(([,skills])=>skills))]);
});
it('does not treat old unversioned placeholder progress as completion',()=>{
 for(const spec of [...ADDITIONAL_LESSONS.filter(s=>/^g[4-7]-/.test(s.id)),...GRADE7_COMPLETION_LESSONS]){
  const progress={[spec.id]:{status:'completed' as const}};
  expect(getLessonProgress(progress,spec.id)).toBeUndefined();
  expect(progress[spec.id].status).toBe('completed');
 }
});
it('homework banks generate complete, gradewise batches',()=>{
 const skills=[...new Set([...ADDITIONAL_LESSONS.filter(s=>/^g[4-7]-/.test(s.id)),...GRADE7_COMPLETION_LESSONS].map(s=>s.skill))];
 for(const skill of skills) for(let seed=0;seed<10;seed++){
  const ref=PRACTICE_REFS[skill];const batch=generateBatch(ref,10,{seed});expect(batch,skill).toHaveLength(10);
  for(const q of batch){expect(q.grade).toBe(ref.grade);expect(q.topicId).toBe(ref.topicId);expect(q.subtopicId).toBe(ref.subtopicId);if(!q.interaction && q.answerMode!=='number' && q.answerMode!=='text' && q.answerMode!=='time')expect(q.options,`${skill}:${q.templateId}`).toContain(q.answer);}
 }
});

it('does not advertise a retired lesson as the next lesson',()=>{
 expect(getLessonContent('g4-u14-l4')?.nextPreview).toBeUndefined();
 expect(getLessonEntry('g4-u14-l1')).toBeUndefined();
 expect(getLessonEntry('g4-u14-l5')).toBeUndefined();
});

it('registers the fifteen new grade seven lessons with correctly mapped homework',async()=>{
 expect(GRADE7_COMPLETION_LESSONS).toHaveLength(15);
 const sql=readFileSync('supabase/migrations/202702120001_grade7_completion_followups.sql','utf8');
 expect(sql).toContain('REVIEW ONLY');
 for(const spec of GRADE7_COMPLETION_LESSONS){
  const lesson=getLessonContent(spec.id)!; const ref=PRACTICE_REFS[spec.skill];
  expect(getLessonEntry(spec.id)?.title).toBe(spec.title);expect(lesson.screenCount).toBe(10);
  expect([...new Set(lesson.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7,8,9,10]);
  expect(lessonProgressKey(spec.id)).toBe(`${spec.id}@grade7-foundations-v1`);
  expect(lessonHomework(spec.id)).toEqual([spec.skill]);expect(hasTemplates(ref)).toBe(true);
  const key=practiceFollowupId(spec.id,spec.skill);expect(hasLessonPracticeMapping(key)).toBe(true);
  expect(sql).toContain(`('${key}',7,'${ref.topicId}','${ref.subtopicId}')`);
  localStorage.clear();expect((await lessonFollowups(null,true,key))[0]).toMatchObject(ref);
  for(const activity of lesson.activities.filter(a=>a.kind==='question')){
   if(activity.kind!=='question')continue;const r=activity.response;const answer=r.type==='choice'?r.answer:r.type==='numeric'?String(r.answer):undefined;
   expect(answer,spec.id).toBeDefined();expect(evaluateAnswer(activity,answer!).verdict).toBe('correct');
  }
 }
});
