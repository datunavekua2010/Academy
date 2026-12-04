// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {LESSON_CONTENT} from '../src/lessons/content';
import {g5YearEndLessons} from '../src/lessons/content/g5-year-end-lessons';
import {allLessonEntries} from '../src/lessons/catalog';
import {GRADE5_HOMEWORK,GRADE5_PRACTICE,GRADE5_REVIEW_SETS,grade5FollowupId} from '../src/lessons/grade5Foundations';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {hasTemplates,generateQuestion} from '../src/practice/generator';
import {lessonProgressKey,resetProgressCache,LEARN_STORAGE_KEY} from '../src/lessons/progress';
import {evaluateAnswer} from '../src/lessons/check';
import {Grade5YearSummary} from '../src/lessons/exercises/Grade5YearSummary';
import type {SubtopicRef} from '../src/practice/types';
const start=vi.fn();
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({session:null,startPractice:start,progressFor:(r:SubtopicRef)=>r.subtopicId==='u18-03'?{attempts:1,bestScore:60}:{attempts:0,bestScore:0}})}));
afterEach(()=>{cleanup();localStorage.clear();resetProgressCache();start.mockClear()});
describe('Grade 5 year end',()=>{
 it('has a complete seven-screen sequence and coverage for all assigned practice',()=>{
  expect(allLessonEntries().filter(e=>e.grade===5&&e.unitId==='g5-u20')).toHaveLength(72);
  for(let i=61;i<=72;i++){
   const id=`g5-u20-l${i}`,l=g5YearEndLessons.find(x=>x.id===id)!;expect(LESSON_CONTENT[id].screenCount).toBe(10);expect(l,id).toBeTruthy();expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7]);expect(new Set(l.activities.map(a=>a.id)).size,id).toBe(l.activities.length);expect(lessonProgressKey(id)).toBe(`${id}@grade5-foundations-v1`);if(i<72)expect(l.nextPreview?.lessonId).toBe(`g5-u20-l${i+1}`);
   const skills=GRADE5_HOMEWORK[id]??GRADE5_REVIEW_SETS[id]??[];for(const skill of skills){expect(hasTemplates(GRADE5_PRACTICE[skill]),skill).toBe(true);expect(hasLessonPracticeMapping(grade5FollowupId(id,skill)),skill).toBe(true);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill),`${id} ${skill}`).toBe(true)}
   for(const a of l.activities)if(a.kind==='question'){
    const r=a.response;let answer:string;
    if(r.type==='numeric')answer=String(r.answer);else if(r.type==='choice')answer=r.answer;else if(r.type==='number-bins')answer=r.answers.join(',');else if(r.type==='grid-route'){let {row,col}=r.start;const points=[`${row},${col}`];for(const m of r.moves)for(let step=0;step<(m.n??1);step++){row+=m.dir==='down'?1:m.dir==='up'?-1:0;col+=m.dir==='right'?1:m.dir==='left'?-1:0;points.push(`${row},${col}`)}answer=points.join(',')}else throw Error(`${id}:${a.id}: unexpected ${r.type}`);
    expect(evaluateAnswer(a,answer).verdict,`${id}:${a.id}`).toBe('correct');expect(a.hints.length).toBeGreaterThanOrEqual(2);
   }
  }
  expect(GRADE5_HOMEWORK['g5-u20-l61']).toEqual(['g5U18_3','g5U18_4','g5U18_5']);expect(GRADE5_HOMEWORK['g5-u20-l68']).toEqual(['g5U19_10','g5U19_11','g5U19_12']);expect(GRADE5_HOMEWORK['g5-u20-l72']).toBeUndefined();
 });
 it('only labels observed results and links weak practice without issuing a certificate',()=>{
  localStorage.setItem(LEARN_STORAGE_KEY,JSON.stringify({[lessonProgressKey('g5-u20-l1')]:{status:'completed',skills:{g5U01_1:{firstCorrect:2,total:2}}},[lessonProgressKey('g5-u20-l72')]:{status:'completed',skills:{g5U19_1:{firstCorrect:0,total:1}}}}));resetProgressCache();
  render(<Grade5YearSummary preview={false} results={{g5U19_2:{firstCorrect:0,total:1}}}/>);
  expect(screen.getByText(/დასრულებული გაკვეთილები 1–71: 1\/71/)).toBeTruthy();expect(screen.getByText(/დიდი რიცხვების შედარება — 2\/2/)).toBeTruthy();expect(screen.getByText(/რიცხვითი მიმდევრობები/)).toBeTruthy();expect(screen.getByText(/სერტიფიკატის გაცემის კრიტერიუმები/)).toBeTruthy();
  const elapsed=screen.getByText('გასული დრო').closest('li')!;fireEvent.click(elapsed.querySelector('button')!);expect(start).toHaveBeenCalledWith(GRADE5_PRACTICE.g5U18_3);
 });
 it('restores final-review goals on return without claiming a certificate',()=>{
  localStorage.setItem(LEARN_STORAGE_KEY,JSON.stringify({[lessonProgressKey('g5-u20-l72')]:{status:'completed',skills:{g5U19_1:{firstCorrect:0,total:1}}}}));resetProgressCache();
  render(<Grade5YearSummary preview={false} results={{}}/>);expect(screen.getByText('კანონზომიერების დარღვევა')).toBeTruthy();expect(screen.getByText(/ეს შეჯამება სერტიფიკატი არ არის/)).toBeTruthy();
 });
 it('uses non-overlapping composite rectangles rather than an impossible rectangle',()=>{for(let seed=0;seed<100;seed++){const item=generateQuestion(GRADE5_PRACTICE.g5U19_7,seed,{templateId:'g5-u19-q34'})!;expect(item.prompt).toContain('გადაუფარავი');}});
});
