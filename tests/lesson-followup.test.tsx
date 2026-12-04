// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LessonFollowup, SavedLessonFollowups } from '../src/lessons/LessonFollowup';
import { FoundationPractice } from '../src/lessons/FoundationPractice';
import { lessonFollowups } from '../src/lessons/followups';
import { FOUNDATION_HOMEWORK, REVIEW_SKILLS, REVIEW_100_SKILLS, foundationFollowupId } from '../src/lessons/grade1Foundations';
const fixture = vi.hoisted(() => ({ start: vi.fn(), session: null as unknown }));
vi.mock('../src/student/session', () => ({ useStudentSession: () => ({ mode: 'test' }) }));
vi.mock('../src/practice/PracticeProvider', () => ({ usePractice: () => ({ startPractice: fixture.start, session: fixture.session, attempts: [] }) }));
beforeEach(() => { localStorage.clear(); window.location.hash = '#/student/lessons/g1-u01-l1'; fixture.start.mockReset(); fixture.session = null; });
afterEach(() => { cleanup(); localStorage.clear(); window.location.hash = ''; });
describe('lesson bank follow-up', () => {
 it('records matching multi-skill exercises once and starts the existing engine', async () => {
  render(<FoundationPractice lessonId="g1-u01-l2" results={{}} />);
  await waitFor(async () => expect((await lessonFollowups(null, true)).length).toBe(2));
  expect(await screen.findAllByRole('button', {name:'ვარჯიშის დაწყება'})).toHaveLength(2);
  await lessonFollowups(null, true, foundationFollowupId('g1-u01-l2','relations'));
  expect((await lessonFollowups(null, true)).length).toBe(2);
  fireEvent.click(screen.getAllByRole('button', {name:'ვარჯიშის დაწყება'})[0]);
  expect(fixture.start).toHaveBeenCalledWith({ grade: 1, topicId: 'mdebareoba', subtopicId: 'zeda-qveda' });
  expect(window.location.hash).toBe('#/student/practice');
 });
 it('does not replace an unfinished session and can restore the saved follow-up', async () => {
  await lessonFollowups(null, true, foundationFollowupId('g1-u01-l1','position'));
  fixture.session = { completed: false, exhausted: false };
  render(<SavedLessonFollowups />);
  fireEvent.click(await screen.findByRole('button', { name: 'მიმდინარე ვარჯიში' }));
  expect(fixture.start).not.toHaveBeenCalled();
 });
 it('registers all reviewed mappings', async () => {
  for (const [lesson, skills] of Object.entries({...FOUNDATION_HOMEWORK, 'g1-u02-l6': REVIEW_SKILLS})) for (const skill of skills) {
   const id = foundationFollowupId(lesson, skill); const rows = await lessonFollowups(null, true, id);
   expect(rows.some((row) => row.lessonId === id)).toBe(true);
  }
 });
 it('only saves review skills with sufficient first-attempt evidence', async () => {
  render(<FoundationPractice lessonId="g1-u02-l6" results={{counting:{total:2,firstCorrect:1}, tens:{total:1,firstCorrect:0}, ordinal:{total:2,firstCorrect:2}}} />);
  await waitFor(async () => expect(await lessonFollowups(null, true)).toHaveLength(1));
  expect((await lessonFollowups(null, true))[0].lessonId).toBe(foundationFollowupId('g1-u02-l6','counting'));
 });
 it('offers review rather than a mastery claim when 100-quiz evidence is insufficient', async () => {
  const results = Object.fromEntries(REVIEW_100_SKILLS.map(skill => [skill, {total:2, firstCorrect:2}]));
  results.objectsU03 = {total:1, firstCorrect:1};
  render(<FoundationPractice lessonId="g1-u12-l5" results={results} />);
  await waitFor(async () => expect(await lessonFollowups(null, true)).toHaveLength(1));
  expect(screen.getByText(/არასაკმარისი პასუხი; დამატებითი გამეორება/)).toBeTruthy();
  expect((await lessonFollowups(null, true))[0].lessonId).toBe(foundationFollowupId('g1-u12-l5','objectsU03'));
 });
 it('blocks obsolete and unreviewed exercise matches', async () => {
  await expect(lessonFollowups(null,true,'g1-u01-l1')).rejects.toThrow();
  render(<LessonFollowup lessonId="g1-u02-l1" />);
  expect(screen.getByText(/შესაბამისობა ჯერ არ არის დადასტურებული/)).toBeTruthy();
 });
});
