// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { LessonPlayer } from '../src/lessons/LessonPlayer';
import { FoundationPractice } from '../src/lessons/FoundationPractice';
import { LESSON_CONTENT } from '../src/lessons/content';
import { REDESIGNED_G3_IDS } from '../src/lessons/content/g3-redesign';
import { g3FoundationScheduleLessons } from '../src/lessons/content/g3-foundation-schedule';
import { g3WordEquationLessons } from '../src/lessons/content/g3-word-equation-lessons';
import { g3MultiplicationLessons } from '../src/lessons/content/g3-multiplication';
import { g3DivisionQuantityLessons } from '../src/lessons/content/g3-division-quantity';
import { g3OperationsDataLessons } from '../src/lessons/content/g3-operations-data';
import { g3WorldLessons } from '../src/lessons/content/g3-world-lessons';
import { allLessonEntries, getLessonEntry } from '../src/lessons/catalog';
import { lessonHomework, practiceFollowupId } from '../src/lessons/foundationSkills';
import { resetProgressCache, setLessonProgressOwner } from '../src/lessons/progress';
import { evaluateAnswer } from '../src/lessons/check';
import type { QuestionActivity } from '../src/lessons/types';

vi.mock('../src/student/session', () => ({ useStudentSession: () => ({ mode: 'test' }) }));
vi.mock('../src/practice/PracticeProvider', () => ({ usePractice: () => ({ startPractice: vi.fn(), session: null, attempts: [], progressFor: () => ({attempts:0,bestScore:0}) }) }));
beforeEach(() => { localStorage.clear(); setLessonProgressOwner(null); resetProgressCache(); window.scrollTo=vi.fn(); });
afterEach(() => { cleanup(); localStorage.clear(); resetProgressCache(); });
const originals=[...g3WorldLessons,...g3OperationsDataLessons,...g3DivisionQuantityLessons,...g3MultiplicationLessons,...g3WordEquationLessons,...g3FoundationScheduleLessons];
function answer(q:QuestionActivity){
 const r=q.response;
 if(r.type==='choice')fireEvent.click(screen.getAllByRole('radio')[r.options.findIndex(o=>o.id===r.answer)]);
 else if(r.type==='numeric')fireEvent.change(screen.getByRole('textbox'),{target:{value:String(r.answer)}});
 else throw Error(`Unexpected ${r.type}`);
 fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));
}

describe('Grade 3 redesign: first 50 catalog lessons',()=>{
 it('covers exactly the first fifty entries, in catalog order',()=>{
  const ids=allLessonEntries().filter(e=>e.grade===3).slice(0,50).map(e=>e.id);
  expect(REDESIGNED_G3_IDS).toEqual(ids);
  expect(allLessonEntries().filter(e=>e.grade===3)).toHaveLength(80);
 });
 it.each(REDESIGNED_G3_IDS)('%s uses the Grade 9 ten-screen layout and keeps source content',id=>{
  const lesson=LESSON_CONTENT[id],original=originals.find(l=>l.id===id)!;
  expect(getLessonEntry(id)).toBeTruthy();expect(original).toBeTruthy();
  expect(lesson.objective).toBe(original.objective);expect(lesson.screenCount).toBe(10);
  const pages=lesson.activities.filter(a=>a.kind==='explain');const practices=lesson.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='practice');const checks=lesson.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');
  expect(pages).toHaveLength(9);expect(pages.map(p=>p.screen)).toEqual([1,2,3,4,5,6,7,8,9]);const first=pages[0]!;expect(first.blocks?.some(b=>b.type==='demo'&&b.src===`/lessons/g3/${id}.svg`)).toBe(true);
  expect(practices).toHaveLength(9);expect(practices.map(q=>q.screen)).toEqual([1,2,3,4,5,6,7,8,9]);expect(checks).toHaveLength(3);expect(checks.map(q=>q.screen)).toEqual([10,10,10]);
  const allQuestions=lesson.activities.filter((a):a is QuestionActivity=>a.kind==='question');for(const q of checks){if(q.response.type==='choice')expect(evaluateAnswer(q,q.response.answer).verdict).toBe('correct');if(q.response.type==='numeric')expect(evaluateAnswer(q,String(q.response.answer)).verdict).toBe('correct');}
  for(const old of original.activities.filter(a=>a.kind==='question')){if(old.kind!=='question')continue;const kept=allQuestions.find(q=>q.id===old.id);if(!kept)continue;expect(kept.prompt).toBe(old.prompt);expect(kept.response).toEqual(old.response);expect(kept.visual).toEqual(old.visual);expect(kept.skill).toBe(old.skill);}
  pages.forEach(p=>{expect(p.mascot?.intro).toBeTruthy();const embedded=[...(p.kind==='explain'&&p.interactive?[p.interactive]:[]),...(p.kind==='explain'?p.additionalInteractives??[]:[])];for(const x of embedded)if(!String(x.tool.tool).startsWith('zip-'))expect(original.activities.some(a=>a.kind==='explore'&&a.tool===x.tool)).toBe(true);});
  if(original.activities.some(a=>a.kind==='explore'))expect(pages.some(a=>a.kind==='explain'&&(a.interactive||(a.additionalInteractives&&a.additionalInteractives.length)))).toBe(true);
  expect(lesson.completion.minCheckCorrect).toBe(2);
 });
 it.each(REDESIGNED_G3_IDS)('%s keeps its exact homework follow-up IDs',async id=>{
  render(<FoundationPractice lessonId={id} results={{}}/>);
  const expected=lessonHomework(id).map(skill=>practiceFollowupId(id,skill)); expect(expected.length).toBeGreaterThan(0);
  await waitFor(()=>{
   const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1') || '[]');
   expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(expected);
  });
 });
 it('leads a student through a whole redesigned lesson and its original homework',async()=>{
  const lesson=LESSON_CONTENT['g3-u01-l1'];render(<LessonPlayer entry={getLessonEntry(lesson.id)!} lesson={lesson} backTo="/student/lessons"/>);
  for(let i=0;i<lesson.activities.length;i++){const a=lesson.activities[i]!;if(a.kind==='question')answer(a);fireEvent.click(screen.getByRole('button',{name:i===lesson.activities.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));}
  expect(screen.getByText('3 / 3')).toBeTruthy();
  await waitFor(()=>expect(screen.getByText('სავარჯიშოები გაკვეთილის შემდეგ')).toBeTruthy());
 });
 it('lets a student use a preserved original lab embedded in the explanations',()=>{
  const lesson=LESSON_CONTENT['g3-u01-l1'];render(<LessonPlayer entry={getLessonEntry(lesson.id)!} lesson={lesson} backTo="/student/lessons"/>);
  for(let i=0;i<lesson.activities.length;i++){
   if(screen.queryByRole('region',{name:'ლუწი და კენტი'}))break;
   const a=lesson.activities[i]!;if(a.kind==='question')answer(a);
   fireEvent.click(screen.getByRole('button',{name:i===lesson.activities.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));
  }
  const tool=screen.getByRole('region',{name:'ლუწი და კენტი'});
  fireEvent.click(within(tool).getByRole('button',{name:'კენტი'}));
  expect(within(tool).getByRole('status').textContent).toContain('კიდევ სცადე');
  fireEvent.click(within(tool).getByRole('button',{name:'ლუწი'}));
  expect(within(tool).getByRole('status').textContent).toContain('სწორია');
 });
});
