import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {g2TimeLogicFractionLessons} from '../src/lessons/content/g2-time-logic-fractions';
import {LESSON_CONTENT} from '../src/lessons/content';
import {getLessonEntry} from '../src/lessons/catalog';
import {GRADE2_HOMEWORK,GRADE2_PRACTICE,grade2FollowupId,type Grade2Skill} from '../src/lessons/grade2Foundations';
import {lessonProgressKey} from '../src/lessons/progress';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
import {denominatorOf} from '../src/lessons/exercises/FractionGeometry';
const ids=['g2-u12-l4','g2-u13-l1','g2-u13-l2','g2-u13-l3','g2-u13-l4','g2-u14-l1','g2-u14-l2','g2-u14-l3','g2-u14-l4','g2-u14-l5','g2-u15-l1'];
describe('Grade 2 lessons 52–62',()=>{
 it('registers unique activities, seven screens, progress isolation, and approved bank homework',()=>{
  expect(g2TimeLogicFractionLessons.map(x=>x.id)).toEqual(ids);
  const sql=readFileSync('supabase/migrations/202612280001_grade2_time_logic_fractions_followups.sql','utf8');
  for(const [i,id] of ids.entries()){
   const l=LESSON_CONTENT[id];expect(getLessonEntry(id)).toBeTruthy();expect(l.screenCount).toBe(10);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7,8,9]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);expect(l.nextPreview?.lessonId).toBe(id==='g2-u12-l4'?'g2-u12-l5':id==='g2-u13-l4'?'g2-u13-l5':id==='g2-u15-l1'?'g2-u15-l2':ids[i+1]);expect(lessonProgressKey(id)).toBe(`${id}@grade2-foundations-v1`);
   const checks=l.activities.filter(a=>a.kind==='question'&&a.stage==='check');expect(checks.length).toBe(2);
   for(const skill of GRADE2_HOMEWORK[id]){const ref=GRADE2_PRACTICE[skill];expect(ref.subtopicId).not.toContain('mixed-review');expect(hasTemplates(ref)).toBe(true);expect(hasLessonPracticeMapping(grade2FollowupId(id,skill))).toBe(true);expect(sql).toContain(`('${grade2FollowupId(id,skill)}', 2, '${ref.topicId}', '${ref.subtopicId}')`);}
  }
  expect(GRADE2_HOMEWORK['g2-u12-l4'].map(s=>GRADE2_PRACTICE[s].subtopicId)).toEqual(['u12-making-one-lari','u12-estimating-money']);
 });
 it('preserves the bank-generated text and scores its actual key',()=>{
  for(const l of g2TimeLogicFractionLessons)for(const a of l.activities){if(a.kind!=='question'||!a.sourceTemplateId)continue;const item=generateQuestion(GRADE2_PRACTICE[a.skill as Grade2Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(a.prompt).toBe(item.prompt);expect(a.explanation).toBe(item.explanation);if(a.response.type==='choice'){expect(a.response.options.map(x=>x.text)).toEqual(item.options);expect(evaluateAnswer(a,a.response.options.find(o=>o.text===item.answer)!.id).verdict).toBe('correct');expect(evaluateAnswer(a,a.response.options.find(o=>o.text!==item.answer)!.id).verdict).toBe('incorrect');}else if(a.response.type==='numeric')expect(evaluateAnswer(a,item.answer).verdict).toBe('correct');else throw Error(a.id);}
 });
 it('checks flexible money, clock and equal fraction parts',()=>{
  const find=(id:string,aid:string)=>{const a=g2TimeLogicFractionLessons.find(l=>l.id===id)!.activities.find(a=>a.id===aid);if(!a||a.kind!=='question')throw Error(aid);return a;};
  const money=find(ids[0],'make-lari');expect(evaluateAnswer(money,'50,50').verdict).toBe('correct');expect(evaluateAnswer(money,'20,20,20,20,20').verdict).toBe('correct');expect(evaluateAnswer(money,'50,20').verdict).toBe('incorrect');
  const clock=find(ids[1],'set-clock');expect(evaluateAnswer(clock,'7,15').verdict).toBe('correct');expect(evaluateAnswer(clock,'7,30').verdict).toBe('incorrect');
  for(const [name,n] of [['pick-half',2],['pick-third',3],['pick-quarter',4]] as const){const q=find(ids[10],name);if(q.response.type!=='fraction-pick')throw Error(name);expect(denominatorOf(q.response.shape)).toBe(n);for(let i=1;i<=n;i++)expect(evaluateAnswer(q,String(i)).verdict).toBe('correct');expect(evaluateAnswer(q,'1,2').verdict).toBe('incorrect');}
 });
 it('uses correct Georgian half-hour wording in comparison and review bank templates across seeds',()=>{
  const next:Record<string,string>={'2':'სამის ნახევარი','3':'ოთხის ნახევარი','4':'ხუთის ნახევარი','5':'ექვსის ნახევარი','6':'შვიდის ნახევარი','7':'რვის ნახევარი','8':'ცხრის ნახევარი','9':'ათის ნახევარი','11':'თორმეტის ნახევარი'};
  for(let seed=0;seed<200;seed++)for(const [skill,id] of [['g2ClockCompare','g2-u13-11'],['g2TimeReview','g2-u13-55']] as const){const q=generateQuestion(GRADE2_PRACTICE[skill],seed,{templateId:id})!;const hour=id.endsWith('11')?q.answer.split(':')[0]:String(q.vars.h);expect(q.answer).toContain(next[hour]);}
 });
});
