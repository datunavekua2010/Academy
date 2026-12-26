// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { LESSON_CONTENT } from '../src/lessons/content';
import { g2FoundationLessons } from '../src/lessons/content/g2-foundation-lessons';
import { g2AddSubLessons } from '../src/lessons/content/g2-addition-subtraction';
import { g2ConsolidatedLessons } from '../src/lessons/content/g2-consolidated';
import { g2ComparisonModelLessons } from '../src/lessons/content/g2-comparison-models';
import { g2DataMeasureMoneyLessons } from '../src/lessons/content/g2-data-measure-money';
import { g2TimeLogicFractionLessons } from '../src/lessons/content/g2-time-logic-fractions';
import { additionalLessons } from '../src/lessons/content/additional-lessons';
import { allLessonEntries } from '../src/lessons/catalog';
import { REDESIGNED_G2_IDS } from '../src/lessons/content/g2-redesign';
import { LessonPlayer } from '../src/lessons/LessonPlayer';
import { FoundationPractice } from '../src/lessons/FoundationPractice';
import { getLessonEntry } from '../src/lessons/catalog';
import { lessonHomework, practiceFollowupId } from '../src/lessons/foundationSkills';
import { resetProgressCache, setLessonProgressOwner } from '../src/lessons/progress';
import type { QuestionActivity } from '../src/lessons/types';

vi.mock('../src/student/session', () => ({ useStudentSession: () => ({ mode: 'test' }) }));
vi.mock('../src/practice/PracticeProvider', () => ({ usePractice: () => ({ startPractice: vi.fn(), session: null, attempts: [], progressFor: () => ({attempts:0,bestScore:0}) }) }));
beforeEach(() => { localStorage.clear(); setLessonProgressOwner(null); resetProgressCache(); window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); localStorage.clear(); resetProgressCache(); });
const originals = [...additionalLessons, ...g2ConsolidatedLessons, ...g2TimeLogicFractionLessons, ...g2DataMeasureMoneyLessons, ...g2ComparisonModelLessons, ...g2AddSubLessons, ...g2FoundationLessons];

describe('Grade 2 redesigned lessons', () => {
 it('covers all 80 Grade 2 catalog lessons', () => {
  expect(REDESIGNED_G2_IDS).toHaveLength(80);
  expect(new Set(REDESIGNED_G2_IDS)).toEqual(new Set(allLessonEntries().filter(e=>e.grade===2).map(e=>e.id)));
 });
 it.each(REDESIGNED_G2_IDS)('%s has an opening, six Axi explanations and two source checks', id => {
  const lesson=LESSON_CONTENT[id]; const original=originals.find(x=>x.id===id)!;
  expect(getLessonEntry(id)).toBeTruthy();
  expect(lesson.activities).toHaveLength(9);
  expect(lesson.activities[0]).toMatchObject({kind:'question',stage:'challenge',screen:1});
  const pages=lesson.activities.slice(1,7);
  expect(new Set(pages.map(page=>page.title)).size).toBe(6);
  pages.forEach((page,i)=>{
   expect(page).toMatchObject({kind:'explain',stage:'understand',screen:i+2});
   expect(page.mascot?.intro).toBeTruthy();
   if(page.kind !== 'explain') throw Error('Expected explanation');
   expect(page.prompt.length+page.blocks.filter(b=>b.type==='text').map(b=>b.type==='text'?b.text:'').join('').length).toBeGreaterThan(65);
   if(page.interactive) expect(original.activities.some(a=>a.kind==='explore'&&a.tool===page.interactive!.tool) || String(page.interactive!.tool.tool).startsWith('zip-') || ['g2-data-geometry','money-lab'].includes(page.interactive!.tool.tool)).toBe(true);
  });
  const questions=lesson.activities.filter((a):a is QuestionActivity=>a.kind==='question');
  expect(questions.map(a=>a.stage)).toEqual(['challenge','check','check']);
  expect(new Set(questions.map(q=>q.prompt)).size).toBe(3);
  for(const q of questions) {
   const source=original.activities.find(a=>a.id===q.id);
   expect(source?.kind).toBe('question');
   if(source?.kind==='question') {expect(q.response).toEqual(source.response);expect(q.prompt).toBe(source.prompt);expect(q.skill).toBe(source.skill);}
  }
  expect(lesson.objective).toBe(original.objective);
  expect(lesson.completion.minCheckCorrect).toBeLessThanOrEqual(2);
 });
 it.each(REDESIGNED_G2_IDS)('%s retains the mapped homework', async id => {
  render(<FoundationPractice lessonId={id} results={{}} />);
  const expected=lessonHomework(id).map(skill=>practiceFollowupId(id,skill));
  expect(expected.length).toBeGreaterThan(0);
  await waitFor(()=>{
   const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1') || '[]');
   expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(expected);
  });
 });
 it('plays all pages with Axi, checks twice and shows homework', async () => {
  const lesson=LESSON_CONTENT['g2-u01-l4'];
  render(<LessonPlayer entry={getLessonEntry(lesson.id)!} lesson={lesson} backTo="/student/lessons" />);
  const answer=(q:QuestionActivity)=>{
   if(q.response.type!=='choice') throw Error('Expected choice');
   fireEvent.click(screen.getAllByRole('radio')[q.response.options.findIndex(o=>o.id===q.response.answer)]);
   fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));
  };
  answer(lesson.activities[0] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  for(const page of lesson.activities.slice(1,7)) {
   expect(screen.getAllByRole('heading',{name:page.title}).length).toBeGreaterThan(0);
   expect(screen.getByRole('complementary',{name:'Axi'}).textContent).toContain(page.mascot!.intro);
   fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  }
  answer(lesson.activities[7] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  answer(lesson.activities[8] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));
  expect(screen.getByText('2 / 2')).toBeTruthy();
  await waitFor(()=>expect(screen.getByText('სავარჯიშოები გაკვეთილის შემდეგ')).toBeTruthy());
 });
 it('keeps a working chart embedded in an explanation',()=>{
  const lesson=LESSON_CONTENT['g2-u01-l1'];
  render(<LessonPlayer entry={getLessonEntry(lesson.id)!} lesson={lesson} backTo="/student/lessons" />);
  const opening=lesson.activities[0] as QuestionActivity;
  if(opening.response.type!=='choice') throw Error('Expected choice');
  fireEvent.click(screen.getAllByRole('radio')[opening.response.options.findIndex(o=>o.id===opening.response.answer)]);
  fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  const tool=screen.getByRole('region',{name:'ასეულის ცხრილი'});
  fireEvent.click(within(tool).getByRole('button',{name:'რიცხვი 32'}));
  expect(within(tool).getByRole('status').textContent).toContain('სწორია');
 });
});

describe('short Grade 2 review lessons', () => {
 it.each(['g2-u07-l3','g2-u08-l5'])('%s reports only observed results and retains fixed homework', async id => {
  const lesson=LESSON_CONTENT[id];
  render(<LessonPlayer entry={getLessonEntry(id)!} lesson={lesson} backTo="/student/lessons" />);
  const answer=(q:QuestionActivity)=>{
   if(q.response.type!=='choice') throw Error('Expected choice review question');
   fireEvent.click(screen.getAllByRole('radio')[q.response.options.findIndex(o=>o.id===q.response.answer)]);
   fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));
  };
  answer(lesson.activities[0] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  for(let i=0;i<6;i++) fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  answer(lesson.activities[7] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  answer(lesson.activities[8] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));
  expect(screen.getByText(/ორი კითხვა ყველა მიმართულების შესაფასებლად საკმარისი არ არის/)).toBeTruthy();
  expect(screen.queryByText(/არასაკმარისი პასუხი; დამატებითი გამეორება/)).toBeNull();
  expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('10');
  fireEvent.click(screen.getByRole('button',{name:'შერჩეული სავარჯიშოები'}));
  expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('11');
  await waitFor(()=>{
   const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1') || '[]');
   expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(lessonHomework(id).map(skill=>practiceFollowupId(id,skill)));
  });
  expect(screen.queryByText(/არასაკმარისი პასუხი; დამატებითი გამეორება/)).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));
  expect(screen.getByText('2 / 2')).toBeTruthy();
 });
});
