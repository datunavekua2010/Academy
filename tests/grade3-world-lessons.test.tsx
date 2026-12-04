// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {g3WorldLessons} from '../src/lessons/content/g3-world-lessons';
import {LESSON_CONTENT} from '../src/lessons/content';
import {getLessonEntry} from '../src/lessons/catalog';
import {parseLessonsRoute} from '../src/lessons/routes';
import {lessonProgressKey,getLessonProgress} from '../src/lessons/progress';
import {GRADE3_HOMEWORK,GRADE3_PRACTICE,grade3FollowupId} from '../src/lessons/grade3Foundations';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {getSubtopic} from '../src/practice/curriculum';
import {hasTemplates} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
import {Grade3WorldLab} from '../src/lessons/exercises/Grade3WorldLab';
import {FoundationPractice} from '../src/lessons/FoundationPractice';
import type {QuestionActivity} from '../src/lessons/types';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[]})}));
beforeEach(()=>localStorage.clear()); afterEach(()=>{cleanup();localStorage.clear()});
const ids=['g3-u10-l1','g3-u10-l2','g3-u10-l3','g3-u10-l4','g3-u10-l5','g3-u11-l1','g3-u11-l2','g3-u11-l3','g3-u13-l1','g3-u13-l2','g3-u12-l4','g3-u12-l5'];
const expected=[['g3Thermometer','g3ConvertUnits'],['g3Ruler','g3FlatSolid'],['g3ClassifyShapes','g3SidesVertices'],['g3Perimeter','g3Angles'],['g3Lines','g3Polygons'],['g3MoneyCount','g3MoneyRound'],['g3MoneyOps','g3Shopping'],['g3MoneyStory'],['g3TimeSequence','g3TimeLine','g3Calendar'],['g3Elapsed'],['g3Event'],['g3Combinations']];
describe('Grade 3 lessons 39–50',()=>{
 it('registers unique questions, seven screens, sequence, routes, hints and separate progress',()=>{
  expect(g3WorldLessons.map(l=>l.id)).toEqual(ids);
  for(const [i,l] of g3WorldLessons.entries()){
   expect(LESSON_CONTENT[l.id].objective).toBe(l.objective);expect(getLessonEntry(l.id)).toBeTruthy();expect(parseLessonsRoute(l.id).page).toBe('lesson');expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);
   const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');expect(checks.length).toBeGreaterThanOrEqual(4);expect(checks.length).toBeLessThanOrEqual(6);expect(new Set(checks.map(a=>JSON.stringify([a.prompt,a.visual]))).size).toBe(checks.length);
   for(const q of l.activities)if(q.kind==='question'){expect(q.hints.length).toBeGreaterThan(0);expect(q.fallbackFeedback).toBeTruthy();}
   expect(l.nextPreview?.lessonId).toBe(ids[i+1] ?? 'g3-u14-l1');expect(lessonProgressKey(l.id)).toBe(`${l.id}@grade3-foundations-v1`);expect(getLessonProgress({[l.id]:{status:'completed'}},l.id)).toBeUndefined();
  }
 });
 it('maps each supplied homework to real bank subtopics and review-only SQL',()=>{
  const sql=readFileSync('supabase/migrations/202701070001_grade3_world_followups.sql','utf8');expect(sql).toContain('REVIEW ONLY');
  ids.forEach((id,i)=>{expect(GRADE3_HOMEWORK[id]).toEqual(expected[i]);for(const skill of GRADE3_HOMEWORK[id]){const ref=GRADE3_PRACTICE[skill];expect(getSubtopic(ref.grade,ref.topicId,ref.subtopicId),skill).toBeTruthy();expect(hasTemplates(ref),skill).toBe(true);expect(hasLessonPracticeMapping(grade3FollowupId(id,skill))).toBe(true);expect(sql).toContain(`('${grade3FollowupId(id,skill)}', 3, '${ref.topicId}', '${ref.subtopicId}')`);}});
 });
 it('accepts every stated answer, supports incomplete and rejects incorrect answers',()=>{
  for(const l of g3WorldLessons)for(const q of l.activities)if(q.kind==='question'){
   const r=q.response;const right=r.type==='choice'?r.answer:r.type==='numeric'?String(r.answer):r.type==='number-bins'?r.answers.join(','):r.type==='ruler-read'?`0,${r.answerCm}`:r.type==='tap-parts'?(r.shape.kind==='triangle'?'1,2,3':'1,2,3,4'):null;
   expect(right,`${l.id}/${q.id}`).not.toBeNull();expect(evaluateAnswer(q,right!).verdict,`${l.id}/${q.id}`).toBe('correct');
   if(r.type==='choice')expect(evaluateAnswer(q,r.options.find(o=>o.id!==r.answer)!.id).verdict).toBe('incorrect');
   if(r.type==='numeric')expect(evaluateAnswer(q,String(r.answer+1)).verdict).toBe('incorrect');
   if(r.type==='ruler-read')expect(evaluateAnswer(q,`2,${r.answerCm}`).verdict).toBe('incorrect');
   if(r.type==='number-bins')expect(evaluateAnswer(q,'').verdict).toBe('incomplete');
  }
 });
 it('walks intervals rather than counting the starting point',()=>{render(<Grade3WorldLab mode="timeline"/>);expect(screen.getByRole('status').textContent).toContain('0 წუთი');fireEvent.click(screen.getByRole('button',{name:'+30 წუთი →'}));expect(screen.getByRole('status').textContent).toContain('30 წუთი');expect(screen.getByRole('status').textContent).toContain('9:30');});
 it('records each pair only once and supports reset',()=>{render(<Grade3WorldLab mode="combinations"/>);const pair=screen.getByRole('button',{name:'წითელი მაისური + შარვალი'});fireEvent.click(pair);fireEvent.click(pair);expect(screen.getByRole('status').textContent).toContain('1 განსხვავებული');fireEvent.click(screen.getByRole('button',{name:'თავიდან'}));expect(screen.getByRole('status').textContent).toContain('0 განსხვავებული');});
 it('fills and removes cells by touch',()=>{render(<Grade3WorldLab mode="polygons"/>);fireEvent.click(screen.getByRole('button',{name:'უჯრა 1'}));expect(screen.getByRole('status').textContent).toContain('1 უჯრა');fireEvent.click(screen.getByRole('button',{name:'უჯრა 1'}));expect(screen.getByRole('status').textContent).toContain('0 უჯრა');});
 it.each(ids)('%s assigns all fixed homework in preview',async id=>{render(<FoundationPractice lessonId={id} results={{}}/>);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(GRADE3_HOMEWORK[id].map(s=>grade3FollowupId(id,s))));});
});
