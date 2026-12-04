import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {LESSON_CONTENT} from '../src/lessons/content';
import {g2ComparisonModelLessons} from '../src/lessons/content/g2-comparison-models';
import {GRADE2_HOMEWORK,GRADE2_REVIEW_SETS,GRADE2_PRACTICE,grade2FollowupId,type Grade2Skill} from '../src/lessons/grade2Foundations';
import {getLessonEntry} from '../src/lessons/catalog';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {getLessonProgress,lessonProgressKey} from '../src/lessons/progress';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
const ids=['g2-u06-l1','g2-u06-l2','g2-u06-l3','g2-u06-l4','g2-u07-l1','g2-u07-l2','g2-u07-l3','g2-u08-l1','g2-u08-l2','g2-u08-l3','g2-u08-l4','g2-u08-l5','g2-u09-l1','g2-u09-l2'];
describe('Grade 2 lessons 27–40',()=>{
 it('registers only supplied lessons, isolates old progress, and maps review and homework',()=>{
  expect(g2ComparisonModelLessons).toHaveLength(14);
  for(const id of ids){const l=LESSON_CONTENT[id];expect(l).toBeTruthy();expect(getLessonEntry(id)).toBeTruthy();expect(lessonProgressKey(id)).toBe(`${id}@grade2-foundations-v1`);expect(getLessonProgress({[id]:{status:'completed'}},id)).toBeUndefined();expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);const skills=GRADE2_REVIEW_SETS[id]??GRADE2_HOMEWORK[id];expect(skills.length).toBeGreaterThan(0);for(const skill of skills){expect(hasTemplates(GRADE2_PRACTICE[skill])).toBe(true);expect(hasLessonPracticeMapping(grade2FollowupId(id,skill))).toBe(true);}}
  expect(LESSON_CONTENT['g2-u09-l3']).toBeTruthy();expect(LESSON_CONTENT['g2-u05-l5']).toBeTruthy();
 });
 it('preserves bank question prompts, choices, keys and feedback',()=>{
  for(const l of g2ComparisonModelLessons)for(const a of l.activities){if(a.kind!=='question'||!a.sourceTemplateId)continue;const q=generateQuestion(GRADE2_PRACTICE[a.skill as Grade2Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(a.prompt).toBe(q.prompt);expect(a.explanation).toBe(q.explanation);expect(a.response.type).toBe('choice');if(a.response.type==='choice'){expect(a.response.options.map(o=>o.text)).toEqual(q.options);expect(evaluateAnswer(a,a.response.options.find(o=>o.text===q.answer)!.id).verdict).toBe('correct');expect(evaluateAnswer(a,a.response.options.find(o=>o.text!==q.answer)!.id).verdict).toBe('incorrect');}}
 });
 it('provides two independent checks per review skill and reviewed SQL mappings',()=>{
  const sql=readFileSync('supabase/migrations/202612260001_grade2_compare_models_rounding_followups.sql','utf8');
  for(const id of ids){const skills=GRADE2_REVIEW_SETS[id]??GRADE2_HOMEWORK[id];for(const skill of skills){const ref=GRADE2_PRACTICE[skill];expect(sql).toContain(`('${grade2FollowupId(id,skill)}', 2, '${ref.topicId}', '${ref.subtopicId}')`);if(GRADE2_REVIEW_SETS[id])expect(g2ComparisonModelLessons.find(l=>l.id===id)!.activities.filter(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill)).toHaveLength(2);}}
 });
 it('scores tap/drag sorting as complete only when all cards are correctly placed',()=>{
  for(const id of ['g2-u06-l4','g2-u08-l4']){const q=LESSON_CONTENT[id].activities.find(a=>a.kind==='question'&&a.response.type==='number-bins');if(!q||q.kind!=='question'||q.response.type!=='number-bins')throw Error('missing sort');expect(evaluateAnswer(q,q.response.answers.join(',')).verdict).toBe('correct');expect(evaluateAnswer(q,'-1,-1,-1,-1').verdict).toBe('incomplete');expect(evaluateAnswer(q,'1,0,1,0').verdict).toBe('incorrect');}
 });
 it('keeps comparison practice parity and boundary group keys correct across seeds',()=>{
  for(let seed=0;seed<200;seed++){
   const parity=generateQuestion(GRADE2_PRACTICE.g2GreatLeast,seed,{templateId:'g2-u06-11'})!;
   const numbers=Array.from({length:5},(_,i)=>Number(parity.vars[`n${i+1}`]));expect(Number(parity.answer)).toBe(Math.max(...numbers.filter(n=>n%2===0)));
   const sort=generateQuestion(GRADE2_PRACTICE.g2SortGreater,seed,{templateId:'g2-u06-43'})!;
   const nums=Array.from({length:5},(_,i)=>Number(sort.vars[`n${i+1}`]));
   expect(sort.answer).toBe(`ნაკლები: ${nums.filter(n=>n<50).join(', ')} | მეტი ან ტოლი: ${nums.filter(n=>n>=50).join(', ')}`);
  }
 });
 it('rounds exact values and ties up across 200 seeds',()=>{
  const specs=[['g2Round5','g2-u09-02',5],['g2Round10','g2-u09-07',10],['g2Round10','g2-u09-08',10],['g2Round20','g2-u09-14',20],['g2RoundSum','g2-u09-19',10],['g2RoundSum','g2-u09-20',10],['g2RoundDifference','g2-u09-25',10],['g2RoundDifference','g2-u09-26',10]] as const;
  for(const [skill,id,step] of specs)for(let seed=0;seed<200;seed++){const q=generateQuestion(GRADE2_PRACTICE[skill],seed,{templateId:id})!;const v=q.vars;const n=skill==='g2RoundSum'?Number(v.a)+Number(v.b):skill==='g2RoundDifference'?Number(v.a)-Number(v.b):Number(v.n);expect(Number(q.answer),`${id}:${seed}`).toBe(Math.round(n/step)*step);expect(q.prompt).not.toContain('\\n');}
 });
});
