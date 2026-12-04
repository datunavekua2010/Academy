import {describe,it,expect} from 'vitest';
import {g4Lessons28to41} from '../src/lessons/content/g4-lessons-28-41';
import {lessonHomework} from '../src/lessons/foundationSkills';
import {lessonProgressKey} from '../src/lessons/progress';
import {evaluateAnswer} from '../src/lessons/check';

const l=g4Lessons28to41.find(x=>x.id==='g4-u12-l2')!;
describe('Grade 4 age and hourly-rate lesson',()=>{
 it('keeps its progress key, seven-screen structure, and exact homework',()=>{
  expect(lessonProgressKey(l.id)).toBe('g4-u12-l2@grade4-foundations-v1');
  expect(l.screenCount).toBe(7);
  expect(lessonHomework(l.id)).toEqual(['g4U12_5','g4U12_6','g4U12_7']);
  expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6]);
 });
 it('teaches invariant age differences, repeated quantities, reverse costs and method selection',()=>{
  const ids=['age-difference','age-later','amount-table','hourly-total','hourly-reverse','method-age-known','method-age','method-time','method-cost'];
  for(const id of ids){const a=l.activities.find(x=>x.id===id);expect(a?.kind,id).toBe('question');if(a?.kind==='question')expect(a.hints.length,id).toBeGreaterThanOrEqual(2);}
  const numeric:Record<string,number>={'age-difference':3,'age-later':3,'amount-table':12,'hourly-total':15,'hourly-reverse':4,'method-cost':14};
  for(const [id,answer] of Object.entries(numeric)){const a=l.activities.find(x=>x.id===id)!;if(a.kind!=='question')throw Error(id);expect(evaluateAnswer(a,String(answer)).verdict).toBe('correct');expect(evaluateAnswer(a,String(answer+1)).verdict).toBe('incorrect');}
 });
 it('assesses the three specified subtopics with existing bank questions and feedback',()=>{
  const qs=l.activities.filter(a=>a.kind==='question'&&a.stage==='check');expect(qs).toHaveLength(6);
  for(const skill of lessonHomework(l.id)) expect(qs.filter(a=>a.kind==='question'&&a.skill===skill).length).toBeGreaterThanOrEqual(2);
  for(const q of qs){if(q.kind!=='question')throw Error('unexpected');expect(q.sourceTemplateId).toMatch(/^g4-u12-/);expect(q.hints.length).toBeGreaterThanOrEqual(2);expect(q.explanation).toBeTruthy();}
 });
});
