// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {useState} from 'react';
import {g3LogicFractionLessons} from '../src/lessons/content/g3-logic-fractions';
import {LESSON_CONTENT} from '../src/lessons/content';
import {getLessonEntry} from '../src/lessons/catalog';
import {parseLessonsRoute} from '../src/lessons/routes';
import {lessonProgressKey,getLessonProgress} from '../src/lessons/progress';
import {GRADE3_HOMEWORK,GRADE3_PRACTICE,grade3FollowupId,type Grade3Skill} from '../src/lessons/grade3Foundations';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {getSubtopic} from '../src/practice/curriculum';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
import {hasEqualPieces,piecesOf} from '../src/lessons/exercises/FractionGeometry';
import {divisionOf} from '../src/lessons/exercises/ShapeGeometry';
import {Grade3LogicLab} from '../src/lessons/exercises/Grade3LogicLab';
import {ResponseInput} from '../src/lessons/exercises/ResponseInput';
import {FoundationPractice} from '../src/lessons/FoundationPractice';
import type {QuestionActivity,ResponseSpec} from '../src/lessons/types';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[]})}));
beforeEach(()=>localStorage.clear());afterEach(()=>{cleanup();localStorage.clear()});
const ids=['g3-u14-l3','g3-u14-l4','g3-u15-l1'];
const expected=[['g3Intervals','g3Elimination','g3BalanceLogic'],['g3Conditions','g3SortingLogic'],['g3WholeParts','g3Halves']];
describe('Grade 3 lessons 53–55',()=>{
 it('registers seven screens, checks, exact sequence, routes and versioned progress',()=>{
  expect(g3LogicFractionLessons.slice(0,3).map(l=>l.id)).toEqual(ids);
  expect(LESSON_CONTENT['g3-u14-l1']).toBeTruthy();expect(LESSON_CONTENT['g3-u14-l2']).toBeTruthy();
  for(const [i,l] of g3LogicFractionLessons.slice(0,3).entries()){
   expect(LESSON_CONTENT[l.id].activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(2);expect(getLessonEntry(l.id)).toBeTruthy();expect(parseLessonsRoute(l.id).page).toBe('lesson');expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);
   const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');expect(checks.length).toBeGreaterThanOrEqual(4);expect(checks.length).toBeLessThanOrEqual(6);expect(new Set(checks.map(a=>JSON.stringify([a.prompt,a.visual]))).size).toBe(checks.length);
   for(const q of l.activities)if(q.kind==='question'){expect(q.hints.length).toBeGreaterThan(0);expect(q.fallbackFeedback).toBeTruthy();}
   expect(l.nextPreview?.lessonId).toBe(ids[i+1] ?? 'g3-u15-l2');expect(lessonProgressKey(l.id)).toBe(`${l.id}@grade3-foundations-v1`);expect(getLessonProgress({[l.id]:{status:'completed'}},l.id)).toBeUndefined();
  }
 });
 it('maps exactly the requested homework to bank subtopics and review-only SQL',()=>{
  const sql=readFileSync('supabase/migrations/202701080001_grade3_logic_fractions_followups.sql','utf8');expect(sql).toContain('REVIEW ONLY');
  ids.forEach((id,i)=>{expect(GRADE3_HOMEWORK[id]).toEqual(expected[i]);for(const skill of GRADE3_HOMEWORK[id]){const ref=GRADE3_PRACTICE[skill];expect(getSubtopic(ref.grade,ref.topicId,ref.subtopicId),skill).toBeTruthy();expect(hasTemplates(ref),skill).toBe(true);expect(hasLessonPracticeMapping(grade3FollowupId(id,skill))).toBe(true);expect(sql).toContain(`('${grade3FollowupId(id,skill)}', 3, '${ref.topicId}', '${ref.subtopicId}')`);}});
 });
 it('accepts the answers, rejects errors, and preserves source bank items',()=>{
  for(const l of g3LogicFractionLessons.slice(0,3))for(const q of l.activities)if(q.kind==='question'){
   const r=q.response;const right=r.type==='choice'?r.answer:r.type==='numeric'?String(r.answer):r.type==='number-bins'?r.answers.join(','):r.type==='fraction-pick'?'1':null;
   expect(right,`${l.id}/${q.id}`).not.toBeNull();expect(evaluateAnswer(q,right!).verdict,`${l.id}/${q.id}`).toBe('correct');
   if(r.type==='choice')expect(evaluateAnswer(q,r.options.find(o=>o.id!==r.answer)!.id).verdict).toBe('incorrect');
   if(r.type==='numeric')expect(evaluateAnswer(q,String(r.answer+1)).verdict).toBe('incorrect');
   if(r.type==='number-bins')expect(evaluateAnswer(q,'').verdict).toBe('incomplete');
   if(r.type==='fraction-pick'){expect(hasEqualPieces(r.shape)).toBe(true);expect(piecesOf(r.shape)).toEqual([1,2]);expect(evaluateAnswer(q,'2').verdict).toBe('correct');expect(evaluateAnswer(q,'1,2').verdict).toBe('incorrect');}
   if(q.sourceTemplateId){const item=generateQuestion(GRADE3_PRACTICE[q.skill as Grade3Skill],q.sourceSeed!,{templateId:q.sourceTemplateId})!;expect(q.prompt).toBe(item.prompt);expect(q.explanation).toBe(item.explanation);}
  }
 });
 it('uses mathematically equal and unequal areas in the fraction illustrations',()=>{
  const find=(id:string)=>g3LogicFractionLessons[2].activities.find(a=>a.id===id) as QuestionActivity;
  for(const id of ['warm','equal-q','c2']){const q=find(id);if(q.response.type!=='choice')throw Error('choice');const [a,b]=q.response.options.map(o=>{if(o.visual?.type!=='g3-whole-shape')throw Error('visual');return o.visual.shape});expect(hasEqualPieces(a),id).toBe(true);expect(hasEqualPieces(b),id).toBe(false);}
  const q=find('whole');if(q.response.type!=='choice')throw Error('choice');const [a,b]=q.response.options.map(o=>{if(o.visual?.type!=='g3-whole-shape')throw Error('visual');return o.visual.shape});expect(divisionOf(a).pieces).toHaveLength(1);expect(divisionOf(b).pieces).toHaveLength(2);
 });
 it('marks the four gaps between five trees and can undo a tap',()=>{render(<Grade3LogicLab mode="gaps"/>);for(let i=1;i<=4;i++)fireEvent.click(screen.getByRole('button',{name:`შუალედი ${i}`}));expect(screen.getByRole('status').textContent).toContain('ხუთ ხეს შორის ოთხი შუალედია');fireEvent.click(screen.getByRole('button',{name:'შუალედი 1'}));expect(screen.getByRole('status').textContent).toContain('3 შუალედი');});
 it('highlights the interval only on request and identifies failed conditions while preserving remaining candidates',()=>{
  const {container}=render(<Grade3LogicLab mode="interval"/>);expect(container.querySelectorAll('.g3-timeline .active')).toHaveLength(0);fireEvent.click(screen.getByRole('button',{name:'მინიშნება: რიცხვითი ღერძი'}));expect(container.querySelectorAll('.g3-timeline .active')).toHaveLength(4);
  fireEvent.click(screen.getByRole('button',{name:'17'}));expect(screen.getByRole('status').textContent).toContain('17 საზღვრებს შორის არ არის');expect(within(screen.getByRole('group',{name:'დარჩენილი ვარიანტები'})).queryByRole('button',{name:'17'})).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'2. იყოფა 5-ზე'}));fireEvent.click(screen.getByRole('button',{name:'19'}));expect(screen.getByRole('status').textContent).toContain('19 არ იყოფა 5-ზე');fireEvent.click(screen.getByRole('button',{name:'20'}));expect(screen.getByRole('status').textContent).toContain('20 იყოფა 5-ზე');expect(within(screen.getByRole('group',{name:'დარჩენილი ვარიანტები'})).getByRole('button',{name:'20'})).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'17 ↩'}));expect(within(screen.getByRole('group',{name:'დარჩენილი ვარიანტები'})).getByRole('button',{name:'17'})).toBeTruthy();
 });
 it('points to the missed condition on a multiple-condition retry',()=>{const q=g3LogicFractionLessons[1].activities.find(a=>a.id==='advanced-q') as QuestionActivity;expect(evaluateAnswer(q,'1').feedback).toContain('კენტია');expect(evaluateAnswer(q,'2').feedback).toContain('არ იყოფა');expect(evaluateAnswer(q,'3').feedback).toContain('არ არის');expect(evaluateAnswer(q,'0').verdict).toBe('correct');});
 it('supports misplaced-card correction and drag or tap into destinations',()=>{
  const r=g3LogicFractionLessons[1].activities.find(a=>a.id==='sort') as QuestionActivity;if(r.response.type!=='number-bins')throw Error('wrong response');const response:ResponseSpec=r.response;
  function View(){const [v,setV]=useState('');return <><ResponseInput response={response} value={v} onChange={x=>setV(String(x))} onSubmit={()=>{}} disabled={false} label="დალაგება"/><output data-testid="result">{v}</output></>}
  render(<View/>);fireEvent.click(screen.getByRole('button',{name:'125'}));fireEvent.click(screen.getByRole('button',{name:'უმცირესი'}));expect(screen.getByText(/125 ამ ჯგუფს არ შეესაბამება/)).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'ამოღება: 125'}));
  const drag={setData:vi.fn(),getData:()=> '0'};fireEvent.dragStart(screen.getByRole('button',{name:'125'}),{dataTransfer:drag});fireEvent.drop(screen.getByRole('button',{name:'დანარჩენები'}).parentElement!,{dataTransfer:drag});expect(screen.getByTestId('result').textContent).toContain('2');
 });
 it.each(ids)('%s assigns all fixed homework',async id=>{render(<FoundationPractice lessonId={id} results={{}}/>);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(GRADE3_HOMEWORK[id].map(s=>grade3FollowupId(id,s))));});
});
