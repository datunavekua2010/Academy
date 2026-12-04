// @vitest-environment jsdom
import {g5FractionFoundations} from '../src/lessons/content/g5-fraction-foundations';
import {g5FractionOperations} from '../src/lessons/content/g5-fraction-operations';
import {g5Reviews} from '../src/lessons/content/g5-reviews';
import {g5TermReview} from '../src/lessons/content/g5-term-review';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {LESSON_CONTENT} from '../src/lessons/content';
import {allLessonEntries} from '../src/lessons/catalog';
import {parseLessonsRoute} from '../src/lessons/routes';
import {lessonProgressKey} from '../src/lessons/progress';
import {GRADE5_HOMEWORK,GRADE5_REVIEW_SETS,GRADE5_PRACTICE,grade5FollowupId,type Grade5Skill} from '../src/lessons/grade5Foundations';
import {Grade5FractionLine} from '../src/lessons/exercises/Grade5FractionLine';
import {NumberBins} from '../src/lessons/exercises/NumberBins';
import {selectCatchup,selectPersonal,Grade5CatchUp} from '../src/lessons/exercises/Grade5CatchUp';
import {evaluateAnswer} from '../src/lessons/check';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {rationalValue} from '../src/practice/templates/g5-helpers';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import type {SubtopicRef} from '../src/practice/types';
const start=vi.fn();
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({session:null,startPractice:start,progressFor:(ref:SubtopicRef)=>ref.subtopicId==='u01-01'?{attempts:1,bestScore:72}:{attempts:0,bestScore:0}})}));
afterEach(()=>{cleanup();localStorage.clear();start.mockClear()});
const hw:Record<number,string[]>={20:['g5U07_1','g5U07_2','g5U07_3'],21:['g5U07_4','g5U07_5','g5U07_6'],22:['g5U07_7','g5U07_8','g5U07_9'],23:['g5U07_10','g5U07_11','g5U07_12'],27:['g5U08_1','g5U08_2','g5U08_3'],28:['g5U08_4','g5U08_5','g5U08_6'],29:['g5U08_7','g5U08_8','g5U08_9'],31:['g5U09_1','g5U09_2','g5U09_3'],32:['g5U09_4','g5U09_5','g5U09_6'],33:['g5U09_7','g5U09_8','g5U10_1'],34:['g5U10_2','g5U10_3','g5U10_4'],35:['g5U10_5','g5U11_1','g5U11_2']};
describe('Grade 5 lessons 20–36',()=>{
 it('registers and routes every lesson, with seven screens, isolated progress, and exact homework',()=>{
  expect(allLessonEntries().filter(e=>e.grade===5&&e.unitId==='g5-u20').slice(0,36).map(e=>e.id)).toEqual(Array.from({length:36},(_,i)=>`g5-u20-l${i+1}`));
  for(let i=20;i<=36;i++){const id=`g5-u20-l${i}`;const registered=LESSON_CONTENT[id];const l=[...g5FractionFoundations,...g5FractionOperations,...g5Reviews,...g5TermReview].find(x=>x.id===id)!;expect(registered,id).toBeDefined();if(i!==26)expect(registered.screenCount).toBe(10);expect(parseLessonsRoute(id)).toEqual({page:'lesson',lessonId:id});expect(lessonProgressKey(id)).toBe(`${id}@grade5-foundations-v1`);expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);if(i<36)expect(l.nextPreview?.lessonId).toBe(`g5-u20-l${i+1}`);if(hw[i])expect(GRADE5_HOMEWORK[id]).toEqual(hw[i]);const skills=GRADE5_REVIEW_SETS[id]??GRADE5_HOMEWORK[id]??[];for(const skill of skills){expect(hasTemplates(GRADE5_PRACTICE[skill]),skill).toBe(true);expect(hasLessonPracticeMapping(grade5FollowupId(id,skill))).toBe(true);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill),`${id}:${skill}`).toBe(true);}for(const a of l.activities){if(a.kind!=='question')continue;const r=a.response;const value=r.type==='numeric'?String(r.answer):r.type==='choice'?r.answer:r.type==='number-bins'?r.answers.join(','):undefined;expect(value,`${id}:${a.id}`).toBeDefined();expect(evaluateAnswer(a,value!).verdict,`${id}:${a.id}`).toBe('correct');expect(a.hints.length).toBeGreaterThanOrEqual(2);}}
 });
 it('prioritizes observed weaknesses, separates unstarted work and mixes strengths without ranking',()=>{
  const scores={g5U01_1:{attempts:1,bestScore:100},g5U02_1:{attempts:1,bestScore:25},g5U07_1:{attempts:2,bestScore:65}};
  expect(selectCatchup(scores)).toEqual(['g5U02_1','g5U07_1','g5U01_2']);
  expect(selectPersonal(scores,{g5U07_1:{firstCorrect:0,total:1}})).toEqual(['g5U07_1','g5U02_1','g5U01_1']);
 });
 it('offers below-full-mark practice without overwriting an answer',()=>{
  render(<Grade5CatchUp mode="summary" results={{}} preview={false}/>);expect(screen.getByText(/72\/100/)).toBeTruthy();const row=screen.getByText(/72\/100/).closest('li')!;fireEvent.click(within(row).getByRole('button',{name:'ვარჯიშის დაწყება'}));expect(start).toHaveBeenCalledWith(GRADE5_PRACTICE.g5U01_1);
 });
 it('supports placing a fraction past one and flags reversed neighboring cards',()=>{
  const {rerender}=render(<Grade5FractionLine/>);fireEvent.click(screen.getByRole('button',{name:'ნიშნული 5: 5/4'}));expect(screen.getByRole('status').textContent).toContain('სწორია');
  const onChange=vi.fn();rerender(<NumberBins items={['3/4','1/4','1/2']} bins={['პირველი','მეორე','მესამე']} answers={[2,0,1]} value="1,-1,-1" onChange={onChange} disabled={false}/>);fireEvent.click(within(screen.getByRole('group',{name:'დასალაგებელი ბარათები'})).getByRole('button',{name:'1/4'}));fireEvent.click(screen.getByRole('button',{name:'მესამე'}));expect(screen.getByRole('status').textContent).toContain('მეზობლად');
 });
 it('teaches a selected weak topic and checks an answer with retry feedback',()=>{
  render(<Grade5CatchUp mode="guided" results={{}} preview={false}/>);expect(screen.getByText(/მაგალითი:/)).toBeTruthy();const group=screen.getByRole('radiogroup');const options=within(group).getAllByRole('radio');fireEvent.click(options[0]);fireEvent.click(screen.getByRole('button',{name:'შეამოწმე'}));expect(screen.getByRole('status').textContent).toBeTruthy();
 });
 it('keeps division word problems consistent and mixed numerators nonzero',()=>{
  for(const id of ['g5-u10-q09','g5-u10-q10','g5-u10-q11','g5-u10-q13','g5-u10-q15','g5-u10-q16'])for(let seed=0;seed<200;seed++){
   const skill=id==='g5-u10-q09'||id==='g5-u10-q10'||id==='g5-u10-q11'?'g5U10_4':'g5U10_5';
   const q=generateQuestion(GRADE5_PRACTICE[skill],seed,{templateId:id})!;
   expect(q.prompt, id).not.toMatch(/\d+ 0\/\d+/);
   if(id==='g5-u10-q15'){const values=[...q.prompt.matchAll(/(\d+)\s+(\d+)\/(\d+)|(\d+)\/(\d+)/g)];const a=values[0],b=values[1];expect(Number(q.answer),q.prompt).toBeCloseTo((Number(a[1])+Number(a[2])/Number(a[3]))/(Number(b[4])/Number(b[5])),8);}
  }
 });
 it('converts tenths and hundredths correctly for 500 seeds',()=>{
  for(const [id,den] of [['g5-u11-q01',10],['g5-u11-q02',100]] as const)for(let seed=0;seed<500;seed++){
   const q=generateQuestion(GRADE5_PRACTICE.g5U11_1,seed,{templateId:id})!;const numerator=Number(q.prompt.match(/(\d+)\//)?.[1]);expect(rationalValue(q.answer),q.prompt).toBeCloseTo(numerator/den,10);expect(q.options.some(x=>x.includes('O'))).toBe(false);
  }
 });
 it('checks arithmetic and avoids equivalent distractors across generated fraction seeds',()=>{
  const selected=new Map<string,Grade5Skill>();for(let n=20;n<=36;n++){for(const a of LESSON_CONTENT[`g5-u20-l${n}`].activities)if(a.kind==='question'&&a.sourceTemplateId&&/^g5-u(?:07|08|09|10|11)-/.test(a.sourceTemplateId))selected.set(a.sourceTemplateId,a.skill as Grade5Skill)}
  for(const [id,skill] of selected)for(let seed=0;seed<150;seed++){
   const q=generateQuestion(GRADE5_PRACTICE[skill],seed,{templateId:id})!;expect(q,id).toBeTruthy();const answer=rationalValue(q.answer);if(answer!==null){const same=q.options.filter(o=>{const v=rationalValue(o);return v!==null&&Math.abs(v-answer)<1e-10});expect(same,`${id}: ${q.prompt}`).toEqual([q.answer]);}
   const expression=q.prompt.match(/^გამოთვალე:\s*(\d+(?:\s+\d+\/\d+|\/\d+)?(?:\s*[+−×÷]\s*\d+(?:\s+\d+\/\d+|\/\d+)?)+)/)?.[1];
   if(expression&&answer!==null){const parts=expression.split(/\s*([+−×÷])\s*/);let result=rationalValue(parts[0])!;for(let i=1;i<parts.length;i+=2){const v=rationalValue(parts[i+1])!;result=parts[i]==='+'?result+v:parts[i]==='−'?result-v:parts[i]==='×'?result*v:result/v;}expect(answer,`${id}: ${q.prompt} = ${q.answer}`).toBeCloseTo(result,8);}
   if(id==='g5-u08-q35'||id==='g5-u08-q36'){const fractions=[...q.prompt.matchAll(/(\d+)\/(\d+)/g)].map(m=>Number(m[1])/Number(m[2]));expect(fractions[0]).toBeLessThanOrEqual(1);if(id.endsWith('35'))expect(fractions[0]+fractions[1]).toBeLessThanOrEqual(1);}
  }
 });
});
