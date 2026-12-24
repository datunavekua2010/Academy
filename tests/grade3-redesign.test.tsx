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
import type { QuestionActivity } from '../src/lessons/types';

vi.mock('../src/student/session', () => ({ useStudentSession: () => ({ mode: 'test' }) }));
vi.mock('../src/practice/PracticeProvider', () => ({ usePractice: () => ({ startPractice: vi.fn(), session: null, attempts: [], progressFor: () => ({attempts:0,bestScore:0}) }) }));
beforeEach(() => { localStorage.clear(); setLessonProgressOwner(null); resetProgressCache(); window.scrollTo=vi.fn(); });
afterEach(() => { cleanup(); localStorage.clear(); resetProgressCache(); });
const originals=[...g3WorldLessons,...g3OperationsDataLessons,...g3DivisionQuantityLessons,...g3MultiplicationLessons,...g3WordEquationLessons,...g3FoundationScheduleLessons];

describe('Grade 3 redesign: first 50 catalog lessons',()=>{
 it('covers exactly the first fifty entries, in catalog order',()=>{
  const ids=allLessonEntries().filter(e=>e.grade===3).slice(0,50).map(e=>e.id);
  expect(REDESIGNED_G3_IDS).toEqual(ids);
  expect(allLessonEntries().filter(e=>e.grade===3)).toHaveLength(80);
 });
 it.each(REDESIGNED_G3_IDS)('%s has an unscored opener, six Axi pages and two unchanged checks',id=>{
  const lesson=LESSON_CONTENT[id],original=originals.find(l=>l.id===id)!;
  expect(getLessonEntry(id)).toBeTruthy();expect(original).toBeTruthy();
  expect(lesson.objective).toBe(original.objective);expect(lesson.activities).toHaveLength(9);
  expect(lesson.activities[0]).toMatchObject({kind:'question',stage:'challenge',screen:1});
  const pages=lesson.activities.slice(1,7); expect(new Set(pages.map(a=>a.title)).size).toBe(6);
  pages.forEach((page,i)=>{
   expect(page).toMatchObject({kind:'explain',stage:'understand',screen:i+2});
   expect(page.mascot?.intro).toBeTruthy();
   if(page.kind!=='explain')throw Error('expected explanation');
   expect(page.prompt.length).toBeGreaterThan(10);
   expect(page.prompt.length+page.blocks.filter(b=>b.type==='text').map(b=>b.type==='text'?b.text:'').join('').length).toBeGreaterThan(65);
   if(page.interactive && !String(page.interactive.tool.tool).startsWith('zip-')) expect(original.activities.some(a=>a.kind==='explore'&&a.tool===page.interactive!.tool)).toBe(true);
  });
  const qs=lesson.activities.filter((a):a is QuestionActivity=>a.kind==='question');
  expect(qs.map(q=>q.stage)).toEqual(['challenge','check','check']);
  expect(qs.map(q=>q.screen)).toEqual([1,8,9]);
  expect(new Set(qs.map(q=>JSON.stringify([q.prompt,q.visual,q.response]))).size).toBe(3);
  qs.forEach(q=>{
   const source=original.activities.find(a=>a.id===q.id);
   expect(source?.kind).toBe('question');
   if(source?.kind==='question'){expect(q.prompt).toBe(source.prompt);expect(q.visual).toEqual(source.visual);expect(q.response).toEqual(source.response);expect(q.skill).toBe(source.skill);}
  });
  expect(lesson.completion.minCheckCorrect).toBeLessThanOrEqual(2);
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
  const answer=(q:QuestionActivity)=>{
   if(q.response.type!=='choice') throw Error('Expected choice');
   fireEvent.click(screen.getAllByRole('radio')[q.response.options.findIndex(o=>o.id===q.response.answer)]);
   fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));
  };
  answer(lesson.activities[0] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  for(const page of lesson.activities.slice(1,7)){
   expect(screen.getAllByRole('heading',{name:page.title}).length).toBeGreaterThan(0);
   expect(screen.getByRole('complementary',{name:'Axi'}).textContent).toContain(page.mascot!.intro);
   fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  }
  answer(lesson.activities[7] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  answer(lesson.activities[8] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));
  expect(screen.getByText('2 / 2')).toBeTruthy();
  await waitFor(()=>expect(screen.getByText('სავარჯიშოები გაკვეთილის შემდეგ')).toBeTruthy());
 });
 it('lets a student use a preserved original lab embedded in the explanations',()=>{
  const lesson=LESSON_CONTENT['g3-u01-l1'];render(<LessonPlayer entry={getLessonEntry(lesson.id)!} lesson={lesson} backTo="/student/lessons"/>);
  const q=lesson.activities[0] as QuestionActivity;if(q.response.type!=='choice')throw Error('Expected choice');
  fireEvent.click(screen.getAllByRole('radio')[q.response.options.findIndex(o=>o.id===q.response.answer)]);
  fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  const tool=screen.getByRole('region',{name:'ლუწი და კენტი'});
  fireEvent.click(within(tool).getByRole('button',{name:'კენტი'}));
  expect(within(tool).getByRole('status').textContent).toContain('კიდევ სცადე');
  fireEvent.click(within(tool).getByRole('button',{name:'ლუწი'}));
  expect(within(tool).getByRole('status').textContent).toContain('სწორია');
 });
});
