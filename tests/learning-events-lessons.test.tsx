// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { setLearningEventSink, type LearningEvent } from '../src/practice/learningEvents';

vi.mock('../src/practice/PracticeProvider', () => ({
  usePractice: () => ({ startPractice: () => undefined, session: null }),
}));
vi.mock('../src/router', () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
  navigate: () => undefined,
}));

import { Grade8FirstLesson, FIRST_G8_PAGES } from '../src/lessons/Grade8FirstLesson';
import { resetProgressCache } from '../src/lessons/progress';
import type { LessonEntry } from '../src/lessons/types';

const STUDENT = '00000000-0000-4000-8000-000000000001';
const entry = { id: 'g8-test-lesson', grade: 8, code: 'VIII.1', title: 'ტესტი' } as LessonEntry;
const events: LearningEvent[] = [];

beforeEach(() => {
  window.localStorage.clear();
  resetProgressCache();
  window.scrollTo = vi.fn();
  events.length = 0;
  setLearningEventSink({ studentId: STUDENT, deliver: (event) => events.push(event) });
});
afterEach(() => {
  setLearningEventSink(null);
  cleanup();
  window.localStorage.clear();
  resetProgressCache();
});

it('emits lesson_check_answered when a Grade 8 page check is submitted', () => {
  render(<Grade8FirstLesson entry={entry} backTo="/student" />);
  fireEvent.click(screen.getByRole('button', { name: 'გაგრძელება' }));
  const check = FIRST_G8_PAGES[0].check;
  const section = within(screen.getByRole('heading', { name: 'გაიგე თუ არა?' }).closest('section')!);
  fireEvent.click(section.getByRole('radio', { name: check.options[check.answer] }));
  fireEvent.click(section.getByRole('button', { name: 'შეამოწმე' }));
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({
    eventType: 'lesson_check_answered',
    studentId: STUDENT,
    grade: 8,
    sessionId: null,
    payload: { lessonId: 'g8-test-lesson', checkId: 'page-1-check', response: check.options[check.answer], correct: true, attempt: 1 },
  });
  fireEvent.click(section.getByRole('radio', { name: check.options[(check.answer + 1) % check.options.length] }));
  fireEvent.click(section.getByRole('button', { name: 'შეამოწმე' }));
  expect(events).toHaveLength(2);
  expect(events[1].payload).toMatchObject({ correct: false, attempt: 2 });
});
