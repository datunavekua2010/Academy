// @vitest-environment jsdom
import {generateQuestion} from "../src/practice/generator";
import {g5FinalLessons} from "../src/lessons/content/g5-final-lessons";
import {afterEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {allLessonEntries} from '../src/lessons/catalog';
import {LESSON_CONTENT} from '../src/lessons/content';
import {parseLessonsRoute} from '../src/lessons/routes';
import {lessonProgressKey} from '../src/lessons/progress';
import {GRADE5_HOMEWORK,GRADE5_REVIEW_SETS,GRADE5_PRACTICE,grade5FollowupId,type Grade5Skill} from '../src/lessons/grade5Foundations';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {evaluateAnswer} from '../src/lessons/check';
import {hasTemplates} from '../src/practice/generator';
import {Grade5CoordinateLab} from '../src/lessons/exercises/Grade5CoordinateLab';
import {Grade5DataLab} from '../src/lessons/exercises/Grade5DataLab';
import {Grade5CatchUp,selectTerm2Catchup} from '../src/lessons/exercises/Grade5CatchUp';
import type {SubtopicRef} from '../src/practice/types';
const start=vi.fn();
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({session:null,startPractice:start,progressFor:(ref:SubtopicRef)=>ref.subtopicId==='u12-01'?{attempts:1,bestScore:60}:{attempts:0,bestScore:0}})}));
afterEach(()=>{cleanup();localStorage.clear();start.mockClear()});
const hw:Record<number,Grade5Skill[]>={47:['g5U14_1','g5U14_2','g5U14_3'],48:['g5U14_4','g5U14_5','g5U15_1'],49:['g5U15_2','g5U15_3','g5U15_4'],50:['g5U15_5','g5U15_6','g5U15_7'],51:['g5U15_8','g5U15_9','g5U15_10'],53:['g5U15_11','g5U15_12','g5U15_13'],54:['g5U15_14','g5U15_15','g5U16_1'],55:['g5U16_2','g5U16_3','g5U16_4'],56:['g5U16_5','g5U16_6','g5U17_1'],58:['g5U17_2','g5U17_3','g5U17_4'],59:['g5U17_5','g5U17_6','g5U17_7'],60:['g5U17_8','g5U18_1','g5U18_2']};
describe('Grade 5 lessons 45–60',()=>{
 it('registers the sequence, seven screens, homework and observed review checks',()=>{
  const ids=allLessonEntries().filter(e=>e.grade===5&&e.unitId==='g5-u20').map(e=>e.id);expect(ids).toEqual(Array.from({length:72},(_,i)=>`g5-u20-l${i+1}`));
  for(let i=45;i<=60;i++){
   const id=`g5-u20-l${i}`,registered=LESSON_CONTENT[id],l=g5FinalLessons.find(x=>x.id===id)!;expect(registered,id).toBeDefined();if(i===45||(i>=47&&i<=52))expect(registered.screenCount).toBe(10);expect(parseLessonsRoute(id)).toEqual({page:'lesson',lessonId:id});expect(lessonProgressKey(id)).toBe(`${id}@grade5-foundations-v1`);expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7]);expect(new Set(l.activities.map(a=>a.id)).size,`${id}: ${l.activities.map(a=>a.id).join(', ')}`).toBe(l.activities.length);if(i<60)expect(l.nextPreview?.lessonId).toBe(`g5-u20-l${i+1}`);
   if(hw[i])expect(GRADE5_HOMEWORK[id]).toEqual(hw[i]);const skills=hw[i]??GRADE5_REVIEW_SETS[id]??[];for(const skill of skills){expect(hasTemplates(GRADE5_PRACTICE[skill]),skill).toBe(true);expect(hasLessonPracticeMapping(grade5FollowupId(id,skill))).toBe(true);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill),`${id}:${skill}`).toBe(true)}
   for(const a of l.activities){if(a.kind!=='question')continue;const r=a.response;const answer=r.type==='numeric'?String(r.answer):r.type==='choice'?r.answer:r.type==='number-bins'?r.answers.join(','):r.type==='coordinate-point'?`${r.x},${r.y}`:undefined;expect(answer,`${id}:${a.id}`).toBeDefined();expect(evaluateAnswer(a,answer!).verdict,`${id}:${a.id}`).toBe('correct');expect(a.hints.length).toBeGreaterThanOrEqual(2)}
  }
 });
 it('prioritizes real term-two weaknesses ahead of unstarted work, not term-one skills',()=>{
  const scores={g5U11_1:{attempts:1,bestScore:100},g5U13_4:{attempts:1,bestScore:32},g5U12_2:{attempts:2,bestScore:75},g5U01_1:{attempts:1,bestScore:2}};
  expect(selectTerm2Catchup(scores)).toEqual(['g5U12_2','g5U13_4','g5U11_2']);
  render(<Grade5CatchUp mode="summary" scope="term2" results={{}} preview={false}/>);const row=screen.getByText(/60\/100/).closest('li')!;fireEvent.click(within(row).getByRole('button',{name:'ვარჯიშის დაწყება'}));expect(start).toHaveBeenCalledWith(GRADE5_PRACTICE.g5U12_1);
 });
 it('supports tapping grid intersections and identifies reversed coordinates',()=>{
  const question=g5FinalLessons.find(x=>x.id==='g5-u20-l47')!.activities.find(a=>a.id==='plot-answer')!; if(question.kind!=='question') throw new Error('not a question'); expect(evaluateAnswer(question,'1,2')).toMatchObject({verdict:'incorrect',feedback:expect.stringContaining('ჯერ x')}); expect(evaluateAnswer(question,'2,1').verdict).toBe('correct');
  render(<Grade5CoordinateLab mode="plot"/>);fireEvent.click(screen.getByRole('button',{name:'წერტილი (1; 2)'}));expect(screen.getByRole('status').textContent).toContain('ჯერ x');fireEvent.click(screen.getByRole('button',{name:'წერტილი (2; 1)'}));expect(screen.getByRole('status').textContent).toContain('სწორია');
 });
 it('checks a picture-chart key and supports tap-only building',()=>{
  render(<Grade5DataLab mode="pictogram"/>);const add=screen.getByRole('button',{name:'ერთის დამატება'});for(let i=0;i<4;i++)fireEvent.click(add);fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(screen.getByRole('status').textContent).toContain('4 × 2 = 8');
 });
});

describe('Grade 5 order and pictogram bank accuracy',()=>{
 it('evaluates the printed order-of-operations expressions over many seeds',()=>{
  for(let seed=0;seed<200;seed++){
   const q=generateQuestion(GRADE5_PRACTICE.g5U16_1,seed,{templateId:'g5-u16-q01'})!;
   const expression=q.prompt.replace('გამოთვალე: ','').replace(/\.$/,'').replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-');
   // Only arithmetic tokens from the authored question are admitted to this independent oracle.
   expect(expression).toMatch(/^[\d\s()+*/-]+$/);
   expect(Number(q.answer)).toBe(Function(`"use strict"; return (${expression});`)());
  }
 });
 it('uses distinct labels and explains the key for both pictogram symbols',()=>{
  const q=generateQuestion(GRADE5_PRACTICE.g5U17_2,0,{templateId:'g5-u17-q06'})!;
  expect(q.prompt).toContain('პირველი ჯგუფი');expect(q.prompt).toContain('მეორე ჯგუფი');
  const r=generateQuestion(GRADE5_PRACTICE.g5U17_2,0,{templateId:'g5-u17-q07'})!;expect(r.prompt).toContain('★ ან ○');
 });
});
