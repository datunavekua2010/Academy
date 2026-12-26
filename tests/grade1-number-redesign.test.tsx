// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { LessonPlayer } from '../src/lessons/LessonPlayer';
import { LESSON_CONTENT } from '../src/lessons/content';
import { g1NumberLessons } from '../src/lessons/content/g1-foundations-numbers';
import { g1PositionLessons } from '../src/lessons/content/g1-foundations-position';
import { g1CountingLessons } from '../src/lessons/content/g1-counting';
import { g1Number100Lessons } from '../src/lessons/content/g1-number100';
import { g1ComparisonLessons } from '../src/lessons/content/g1-comparisons';
import { g1OrderingLessons } from '../src/lessons/content/g1-ordering';
import { g1NumberBonds } from '../src/lessons/content/g1-number-bonds';
import { g1AdditionLessons } from '../src/lessons/content/g1-addition';
import { g1TensOperationsLessons } from '../src/lessons/content/g1-tens-operations';
import { g1SubtractionLessons } from '../src/lessons/content/g1-subtraction';
import { g1ReviewLesson } from '../src/lessons/content/g1-foundations-review';
import { g1Review100 } from '../src/lessons/content/g1-review100';
import { g1AdditionReview } from '../src/lessons/content/g1-addition-review';
import { g1MixedModelsPatterns } from '../src/lessons/content/g1-mixed-models-patterns';
import { g1GeometryTimeLogicLessons } from '../src/lessons/content/g1-geometry-time-logic';
import { g1MoneySharing } from '../src/lessons/content/g1-money-sharing';
import { g1SortingCharts } from '../src/lessons/content/g1-sorting-charts';
import { g1ConsolidatedLessons } from '../src/lessons/content/g1-consolidated';
import { additionalLessons } from '../src/lessons/content/additional-lessons';
import { allLessonEntries } from '../src/lessons/catalog';
const originalLessons = [...g1NumberLessons, ...g1PositionLessons, ...g1CountingLessons, ...g1Number100Lessons, ...g1ComparisonLessons, ...g1OrderingLessons, ...g1NumberBonds, ...g1AdditionLessons, ...g1SubtractionLessons, ...g1TensOperationsLessons, g1ReviewLesson, g1Review100, g1AdditionReview, ...g1MixedModelsPatterns, ...g1GeometryTimeLogicLessons, ...g1MoneySharing, ...g1SortingCharts, ...g1ConsolidatedLessons, ...additionalLessons];
import { REDESIGNED_G1_NUMBER_IDS } from '../src/lessons/content/g1-number-redesign';
import { getLessonEntry } from '../src/lessons/catalog';
import { FoundationPractice } from '../src/lessons/FoundationPractice';
import { lessonHomework, practiceFollowupId } from '../src/lessons/foundationSkills';
import { resetProgressCache, setLessonProgressOwner } from '../src/lessons/progress';
import type { QuestionActivity } from '../src/lessons/types';
vi.mock('../src/student/session', () => ({ useStudentSession: () => ({ mode: 'test' }) }));
vi.mock('../src/practice/PracticeProvider', () => ({ usePractice: () => ({ startPractice: vi.fn(), session: null, attempts: [], progressFor: () => ({attempts:0,bestScore:0}) }) }));
beforeEach(() => { localStorage.clear(); setLessonProgressOwner(null); resetProgressCache(); window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); localStorage.clear(); resetProgressCache(); });

describe('Grade 1 lesson redesign', () => {
 it('covers every Grade 1 catalog lesson', () => { expect(new Set(REDESIGNED_G1_NUMBER_IDS)).toEqual(new Set(allLessonEntries().filter(e=>e.grade===1).map(e=>e.id))); });
 it.each(REDESIGNED_G1_NUMBER_IDS)('%s starts with a question, teaches on six screens and checks twice', id => {
  const lesson=LESSON_CONTENT[id], original=originalLessons.find(x=>x.id===id)!;
  expect(lesson.activities[0]).toMatchObject({kind:'question',stage:'challenge',screen:1});
  const lessons=lesson.activities.filter(x=>x.kind==='explain'&&x.stage==='understand');
  expect(lessons).toHaveLength(6);
  lessons.forEach((a,i)=>{expect(a.screen).toBe(i+2);expect(a.mascot?.intro).toBeTruthy();expect(a.kind==='explain' && a.blocks.some(b=>b.type==='text' && (b.text.length+a.prompt.length)>65)).toBe(true);});
  const questions=lesson.activities.filter((x):x is QuestionActivity=>x.kind==='question'&&x.stage==='check');
  expect(questions).toHaveLength(2);
  expect(lesson.activities.filter(x=>x.kind==='question')).toHaveLength(3);
  expect(questions.map(x=>x.screen)).toEqual([8,9]);
  expect(lesson.completion.minCheckCorrect).toBeLessThanOrEqual(2);
  expect(questions.every(q=>original.activities.some(a=>a.id===q.id && a.kind==='question' && a.response===q.response))).toBe(true);
  expect(lessonHomework(id).length).toBeGreaterThan(0);
  expect(lesson.objective).toBe(original.objective);
 });
 it.each(REDESIGNED_G1_NUMBER_IDS)('%s retains its exact mapped follow-up exercises', async id => {
  render(<FoundationPractice lessonId={id} results={{}} />);
  const expected = lessonHomework(id).map(skill => practiceFollowupId(id, skill));
  await waitFor(() => {
   const rows = JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1') || '[]');
   expect(rows.map((row: {lessonId: string}) => row.lessonId)).toEqual(expected);
  });
 });
 it('lets a learner use the ten-frame counting diagram inside an explanation', () => {
  const lesson=LESSON_CONTENT['g1-u02-l1'];
  render(<LessonPlayer entry={getLessonEntry(lesson.id)!} lesson={lesson} backTo="/student/lessons" />);
  const opening=lesson.activities[0] as QuestionActivity;
  if(opening.response.type!=='numeric') throw Error('expected numeric opening');
  fireEvent.change(screen.getByRole('textbox'),{target:{value:String(opening.response.answer)}});
  fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));
  fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  const tool=screen.getByRole('region',{name:'დავიწყოთ დათვლა'});
  fireEvent.click(within(tool).getByRole('button',{name:/უჯრა 1, ცარიელი/}));
  expect(within(tool).getByRole('button',{name:/უჯრა 1, .* სათვლელი/})).toBeTruthy();
  expect(screen.getByRole('heading',{name:'ერთი საგანი — ერთი რიცხვი'})).toBeTruthy();
 });
 it('takes a student through the question, six Axi-led pages, two checks and the unchanged homework follow-up', async () => {
  const lesson=LESSON_CONTENT['g1-u02-l5'];
  render(<LessonPlayer entry={getLessonEntry(lesson.id)!} lesson={lesson} backTo="/student/lessons" />);
  const answer = (q: QuestionActivity) => {
   if(q.response.type!=='choice') throw Error('expected choice');
   fireEvent.click(screen.getAllByRole('radio')[q.response.options.findIndex(x=>x.id===q.response.answer)]);
   fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));
  };
  answer(lesson.activities[0] as QuestionActivity);
  fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  for(const page of lesson.activities.slice(1,7)) {
   expect(screen.getByRole('heading',{name:page.title})).toBeTruthy();
   expect(screen.getByRole('complementary',{name:'Axi'}).textContent).toContain(page.mascot!.intro);
   fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  }
  answer(lesson.activities[7] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  answer(lesson.activities[8] as QuestionActivity);fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));
  expect(screen.getByText('2 / 2')).toBeTruthy();
  await waitFor(()=>expect(screen.getByText('სავარჯიშოები გაკვეთილის შემდეგ')).toBeTruthy());
 });
});
