// @vitest-environment jsdom
import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {g3OperationsDataLessons} from '../src/lessons/content/g3-operations-data';
import {LESSON_CONTENT} from '../src/lessons/content';
import {getLessonEntry} from '../src/lessons/catalog';
import {lessonProgressKey,getLessonProgress} from '../src/lessons/progress';
import {GRADE3_HOMEWORK,GRADE3_PRACTICE,grade3FollowupId,type Grade3Skill} from '../src/lessons/grade3Foundations';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {getSubtopic} from '../src/practice/curriculum';
import {evaluateAnswer} from '../src/lessons/check';
import {ResponseInput} from '../src/lessons/exercises/ResponseInput';
import {VennBoard} from '../src/lessons/exercises/SortBoard';
import {sortObjects} from '../src/lessons/exercises/SortAnswers';
import {useState} from 'react';
import type {QuestionActivity,ResponseSpec} from '../src/lessons/types';
afterEach(cleanup);
const ids=['g3-u07-l1','g3-u07-l2','g3-u07-l3','g3-u07-l4','g3-u08-l1','g3-u08-l2','g3-u09-l1','g3-u09-l2','g3-u12-l1','g3-u12-l2','g3-u12-l3'];
describe('Grade 3 lessons 28–38',()=>{
 it('registers seven screens, independent checks, linked sequence and preserved progress',()=>{
  expect(g3OperationsDataLessons.map(l=>l.id)).toEqual(ids);
  for(const [i,l] of g3OperationsDataLessons.entries()){
   expect(LESSON_CONTENT[l.id].objective).toBe(l.objective);expect(getLessonEntry(l.id)).toBeTruthy();expect(l.screenCount).toBe(7);
   expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);
   const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');expect(checks.length).toBeGreaterThanOrEqual(4);expect(checks.length).toBeLessThanOrEqual(6);expect(new Set(checks.map(a=>JSON.stringify([a.prompt,a.visual]))).size).toBe(checks.length);
   for(const a of l.activities)if(a.kind==='question'){expect(a.hints.length,`${l.id}/${a.id}`).toBeGreaterThan(0);expect(a.fallbackFeedback).toBeTruthy();}
   expect(l.nextPreview?.lessonId).toBe(ids[i+1] ?? 'g3-u10-l1');expect(lessonProgressKey(l.id)).toBe(`${l.id}@grade3-foundations-v1`);expect(getLessonProgress({[l.id]:{status:'completed'}},l.id)).toBeUndefined();
  }
 });
 it('uses the specified homework bank and review-only SQL for every lesson',()=>{
  const expected=[['g3Terms','g3Brackets'],['g3CompareSumsProducts','g3CompareDiffQuot'],['g3Scale','g3Distance'],['g3SortOps'],['g3UnknownAdd','g3UnknownSub'],['g3EquationFactor','g3EquationDivision'],['g3Rounding'],['g3RoundingStory','g3Estimate'],['g3Gather'],['g3Diagrams'],['g3Venn','g3Tables']];
  const sql=readFileSync('supabase/migrations/202701060001_grade3_operations_data_followups.sql','utf8');expect(sql).toContain('REVIEW ONLY');
  ids.forEach((id,i)=>{expect(GRADE3_HOMEWORK[id]).toEqual(expected[i]);for(const skill of GRADE3_HOMEWORK[id]){const ref=GRADE3_PRACTICE[skill];expect(getSubtopic(ref.grade,ref.topicId,ref.subtopicId)).toBeTruthy();expect(hasTemplates(ref)).toBe(true);expect(hasLessonPracticeMapping(grade3FollowupId(id,skill))).toBe(true);expect(sql).toContain(`('${grade3FollowupId(id,skill)}', 3, '${ref.topicId}', '${ref.subtopicId}')`);}});
 });
 it('accepts all declared answers, rejects a wrong response and preserves bank questions',()=>{
  for(const l of g3OperationsDataLessons)for(const q of l.activities){if(q.kind!=='question')continue;const r=q.response;
   const correct=r.type==='choice'?r.answer:r.type==='numeric'?String(r.answer):r.type==='number-bins'?r.answers.join(','):r.type==='venn-sort'?(q.stage==='check'?'none,right,left,both':'both,left,right,none'):null;
   expect(correct,`${l.id}/${q.id}`).not.toBeNull();expect(evaluateAnswer(q,correct!).verdict,`${l.id}/${q.id}`).toBe('correct');
   if(r.type==='choice'){const wrong=r.options.find(o=>o.id!==r.answer);expect(wrong).toBeTruthy();expect(evaluateAnswer(q,wrong!.id).verdict).toBe('incorrect');}
   if(r.type==='numeric')expect(evaluateAnswer(q,String(r.answer+1)).verdict).toBe('incorrect');
   if(q.sourceTemplateId){const ref=GRADE3_PRACTICE[q.skill as Grade3Skill];const item=generateQuestion(ref,q.sourceSeed!,{templateId:q.sourceTemplateId})!;expect(q.prompt).toBe(item.prompt);expect(q.explanation).toBe(item.explanation);}
  }
 });
 it('allows tap placement and correction of sorted expression cards',()=>{
  const response:ResponseSpec={type:'number-bins',items:['2 + 3','8 − 2'],bins:['შეკრება','გამოკლება'],answers:[0,1]};
  function View(){const [value,setValue]=useState('');return <><ResponseInput response={response} value={value} onChange={v=>setValue(String(v))} onSubmit={()=>{}} disabled={false} label="დახარისხება"/><output data-testid="answer">{value}</output></>}
  render(<View/>);fireEvent.click(screen.getByRole('button',{name:'2 + 3'}));fireEvent.click(screen.getByRole('button',{name:'გამოკლება'}));expect(screen.getByText(/შეამოწმე ჯგუფის წესი/)).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'ამოღება: 2 + 3'}));fireEvent.click(screen.getByRole('button',{name:'2 + 3'}));fireEvent.click(screen.getByRole('button',{name:'შეკრება'}));fireEvent.click(screen.getByRole('button',{name:'8 − 2'}));fireEvent.click(screen.getByRole('button',{name:'გამოკლება'}));expect(screen.getByTestId('answer').textContent).toBe('0,1');
 });
 it('distinguishes rounding results by place',()=>{const checks=g3OperationsDataLessons[6].activities.filter(a=>a.kind==='question'&&a.stage==='check');expect(new Set(checks.map(a=>a.kind==='question'?a.skill:null))).toEqual(new Set(['g3RoundTens','g3RoundHundreds','g3RoundThousands']));});
 it('supports drag and tap for Venn placements',()=>{
  const q=g3OperationsDataLessons[10].activities.find(a=>a.id==='venn-sort') as QuestionActivity;
  if(q.response.type!=='venn-sort')throw Error('wrong response');const objects=sortObjects(q.response.objects);
  function View(){const [placement,setPlacement]=useState(['','','','']);return <><VennBoard objects={objects} leftLabel="წითელი" rightLabel="წრე" placement={placement} onChange={setPlacement} label="ვენის დიაგრამა"/><output data-testid="answer">{placement.join(',')}</output></>}
  render(<View/>);const group=screen.getByRole('group',{name:'ვენის დიაგრამა'});const tray=within(group).getByLabelText('დასალაგებელი საგნები');const first=within(tray).getAllByRole('button')[0];const data={setData:viSet,getData:()=> '0'};function viSet(){}fireEvent.dragStart(first,{dataTransfer:data});fireEvent.drop(within(group).getByRole('button',{name:/ორივე.*0 საგანი/}),{dataTransfer:data});expect(screen.getByTestId('answer').textContent).toBe('both,,,');fireEvent.click(within(group).getByRole('button',{name:/^მხოლოდ მარცხენაში:/}));expect(screen.getByTestId('answer').textContent).toBe('both,left,,');
 });
});
