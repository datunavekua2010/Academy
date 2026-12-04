import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {g5SpeedLessons} from '../src/lessons/content/g5-speed-lessons';
import {g5Reviews} from '../src/lessons/content/g5-reviews';
import {GRADE5_HOMEWORK,GRADE5_PRACTICE,GRADE5_REVIEW_SETS,grade5FollowupId,type Grade5Skill} from '../src/lessons/grade5Foundations';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
import {lessonProgressKey} from '../src/lessons/progress';
import {allLessonEntries} from '../src/lessons/catalog';
const expected=[['g5U05_7','g5U05_8','g5U06_1'],['g5U06_2','g5U06_3','g5U06_4'],['g5U06_5','g5U06_6']];
describe('Grade 5 division and speed continuation',()=>{
 it('registers lessons with correct ordered homework and SQL mappings',()=>{
  const lessons=[...g5SpeedLessons,g5Reviews.find(l=>l.id==='g5-u20-l19')!];
  expect(allLessonEntries().filter(e=>e.grade===5).slice(0,19).map(e=>e.id)).toEqual(Array.from({length:19},(_,i)=>`g5-u20-l${i+1}`));
  const sql=readFileSync('supabase/migrations/202701230001_grade5_lessons_16_19_followups.sql','utf8');
  for(const [i,l] of lessons.entries()){
   expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7]);
   expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);
   expect(lessonProgressKey(l.id)).toBe(`${l.id}@grade5-foundations-v1`);
   if(i<3){expect(GRADE5_HOMEWORK[l.id]).toEqual(expected[i]);expect(l.nextPreview?.lessonId).toBe(`g5-u20-l${17+i}`);}
   const skills=GRADE5_REVIEW_SETS[l.id]??GRADE5_HOMEWORK[l.id];
   for(const skill of skills){const ref=GRADE5_PRACTICE[skill];expect(hasTemplates(ref)).toBe(true);expect(sql).toContain(`('${grade5FollowupId(l.id,skill)}', 5, '${ref.topicId}', '${ref.subtopicId}')`);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill),skill).toBe(true);}
   for(const a of l.activities){if(a.kind!=='question')continue;const r=a.response;const value=r.type==='numeric'?String(r.answer):r.type==='choice'?r.answer:undefined;expect(value).toBeDefined();expect(evaluateAnswer(a,value!).verdict,`${l.id}:${a.id}`).toBe('correct');if(a.sourceTemplateId){const q=generateQuestion(GRADE5_PRACTICE[a.skill as Grade5Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(a.prompt).toBe(q.prompt);expect(a.explanation).toBe(q.explanation);}}
  }
 });
 it('never distributes more pencils than the purchased quantity across 500 seeds',()=>{
  for(let seed=0;seed<500;seed++){const q=generateQuestion(GRADE5_PRACTICE.g5U06_1,seed,{templateId:'g5-u06-q05'})!;expect(Number(q.answer.replace(/\s/g,'')),q.prompt).toBeGreaterThanOrEqual(0);}
 });
});
