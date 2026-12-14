// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { getLessonContent, LESSON_CONTENT } from '../src/lessons/content';
import { g8UniqueTenLessons } from '../src/lessons/content/g8-unique-ten';
import { LessonPlayer } from '../src/lessons/LessonPlayer';
import type { Activity, LessonEntry, QuestionActivity } from '../src/lessons/types';

vi.mock('../src/student/session', () => ({ useStudentSession: () => ({ mode: 'test' }) }));
vi.mock('../src/practice/PracticeProvider', () => ({
  usePractice: () => ({ startPractice: vi.fn(), session: null, attempts: [], progressFor: () => ({ attempts: 0, bestScore: 0 }) }),
}));

beforeEach(() => { localStorage.clear(); window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); localStorage.clear(); });

const isQuestion = (a: Activity): a is QuestionActivity => a.kind === 'question';
const entryOf = (id: string): LessonEntry => ({
  id, grade: 8, topicNumber: 17, topicTitle: 'Additional lessons', unitId: 'g8-u22', unitCode: 'U22',
  unitTitle: 'Additional lessons', number: Number(id.slice(-1)), code: `U22.${id.slice(-1)}`, title: id,
});

describe('additional Grade 8 lessons', () => {
  it('registers ten lessons with seven screens each', () => {
    expect(g8UniqueTenLessons).toHaveLength(10);
    expect(g8UniqueTenLessons.map((lesson) => lesson.id)).toEqual(
      Array.from({ length: 10 }, (_, i) => `g8-u22-l${i + 1}`),
    );
    for (const lesson of g8UniqueTenLessons) {
      expect(getLessonContent(lesson.id)).toBe(LESSON_CONTENT[lesson.id]);
      expect(lesson.screenCount).toBe(7);
      const screens = [...new Set(lesson.activities.map((a) => a.screen))].sort((a, b) => (a ?? 0) - (b ?? 0));
      expect(screens).toEqual([1, 2, 3, 4, 5, 6, 7]);
      for (const number of screens) {
        const onScreen = lesson.activities.filter((a) => a.screen === number);
        expect(onScreen.some(isQuestion)).toBe(true);
      }
      const questions = lesson.activities.filter(isQuestion);
      expect(questions.length).toBeGreaterThanOrEqual(7);
      expect(new Set(questions.map((q) => q.response.type)).size).toBeGreaterThanOrEqual(2);
      for (const question of questions) {
        expect(question.explanation.trim()).not.toBe('');
        expect(question.fallbackFeedback?.trim()).toBeTruthy();
        if (question.stage !== 'check') expect(question.hints.length).toBeGreaterThan(0);
      }
    }
  });

  it('renders and completes every screen of all ten lessons', () => {
    for (const lesson of g8UniqueTenLessons) {
      render(<LessonPlayer entry={entryOf(lesson.id)} lesson={lesson} backTo="/student/lessons" />);
      for (const [index, activity] of lesson.activities.entries()) {
        if (isQuestion(activity)) {
          const response = activity.response;
          if (response.type === 'choice') {
            fireEvent.click(screen.getAllByRole('radio')[response.options.findIndex((o) => o.id === response.answer)]);
          } else if (response.type === 'numeric') {
            fireEvent.change(screen.getByRole('textbox'), { target: { value: String(response.answer) } });
          } else if (response.type === 'blanks') {
            const boxes = screen.getAllByRole('textbox');
            response.answers.forEach((answer, i) => fireEvent.change(boxes[i], { target: { value: String(answer) } }));
          } else {
            throw new Error(`unsupported response ${response.type}`);
          }
          fireEvent.click(screen.getByRole('button', { name: 'პასუხის შემოწმება' }));
          expect(screen.queryByRole('button', { name: 'ხელახლა ცდა' })).toBeNull();
        }
        const last = index === lesson.activities.length - 1;
        fireEvent.click(screen.getByRole('button', { name: last ? 'გაკვეთილის დასრულება' : 'გაგრძელება' }));
      }
      expect(screen.getAllByText(/დასრულდა/).length).toBeGreaterThan(0);
      cleanup();
    }
  });
});
