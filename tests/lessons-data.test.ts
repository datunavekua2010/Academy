import { describe, expect, it } from 'vitest';
import { LESSON_CATALOG } from '../src/lessons/catalogData';
import { allLessonEntries, allUnits, getLessonEntry, getUnit, nextLessonInUnit, RETIRED_LESSON_IDS } from '../src/lessons/catalog';
import { LESSON_CONTENT } from '../src/lessons/content';
import { evaluateAnswer } from '../src/lessons/check';
import { initialAttempt, showNextHint, submitAnswer, clearFeedback } from '../src/lessons/attempt';
import { parseLessonsRoute } from '../src/lessons/routes';
import type { Question, ResponseSpec } from '../src/lessons/types';

describe('lesson catalog (available hierarchy)', () => {
  it('keeps seven grades and exposes only implemented lessons', () => {
    expect(LESSON_CATALOG.map(g => g.grade)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(allLessonEntries()).toHaveLength(820);
    expect(allLessonEntries().filter(entry => entry.grade === 9)).toHaveLength(180);
    expect(allUnits().every(unit => unit.lessons.length > 0)).toBe(true);
    for (const entry of allLessonEntries()) expect(LESSON_CONTENT[entry.id]?.status).not.toBe('placeholder');
  });

  it('preserves unique, stable identifiers and skips gaps when continuing', () => {
    const ids = allLessonEntries().map(l => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(getLessonEntry('g6-u10-l3')).toBeUndefined();
    expect(getUnit('g6-u01')?.lessons.map(l => l.number)).toEqual([1,2,4,5]);
    expect(nextLessonInUnit('g6-u01-l2')?.id).toBe('g6-u01-l4');
    expect(nextLessonInUnit('g6-u01-l5')).toBeUndefined();
  });
});

describe('lesson content registry', () => {
  it('only attaches real content to lessons that exist in the catalog', () => {
    for (const [id, lesson] of Object.entries(LESSON_CONTENT)) {
      expect(lesson.id).toBe(id);
      if (lesson.status !== 'placeholder' && !RETIRED_LESSON_IDS.has(id)) expect(getLessonEntry(id)).toBeTruthy();
    }
  });
});

describe('route parsing', () => {
  it('maps sub-paths of "lessons"', () => {
    expect(parseLessonsRoute('')).toEqual({ page: 'library' });
    expect(parseLessonsRoute('g6-u10')).toEqual({ page: 'unit', unitId: 'g6-u10' });
    expect(parseLessonsRoute('g6-u10-l3/')).toEqual({ page: 'unknown' });
    expect(parseLessonsRoute('g6-u01-l4/')).toEqual({ page: 'lesson', lessonId: 'g6-u01-l4' });
    expect(parseLessonsRoute('g9-u10')).toEqual({ page: 'unit', unitId: 'g9-u10' });
    expect(parseLessonsRoute('g6-u10-l6')).toEqual({ page: 'unknown' });
    expect(parseLessonsRoute('g1-u02-l6')).toEqual({ page: 'lesson', lessonId: 'g1-u02-l6' });
  });
});

const q = (response: ResponseSpec, extra: Partial<Question> = {}): Question => ({ response, hints: ['h1', 'h2'], explanation: 'e', ...extra });

describe('answer checking', () => {
  const expr = q({ type: 'expression', answer: '5x' }, {
    misconceptions: [{ id: 'sq', answers: ['5x^2'], feedback: 'same variable' }],
    fallbackFeedback: 'fallback',
  });

  it('accepts equivalent spellings of an expression', () => {
    for (const ok of ['5x', '5 x', 'x*5', '5·x', '+5x']) expect(evaluateAnswer(expr, ok).verdict).toBe('correct');
  });

  it('gives the same-variable explanation for 5x² however it is typed', () => {
    for (const wrong of ['5x²', '5x^2', '5 x ^ 2', '5*x*x']) {
      const r = evaluateAnswer(expr, wrong);
      expect(r.verdict).toBe('incorrect');
      expect(r.misconceptionId).toBe('sq');
      expect(r.feedback).toBe('same variable');
    }
  });

  it('falls back when no misconception matches', () => {
    expect(evaluateAnswer(expr, '7x')).toMatchObject({ verdict: 'incorrect', feedback: 'fallback' });
  });

  it('does not accept a value that is right but unsimplified', () => {
    for (const text of ['3x+2x', '(3+2)x', '2x + 3x']) {
      const r = evaluateAnswer(expr, text);
      expect(r.verdict).toBe('incorrect');
      expect(r.notSimplified).toBe(true);
    }
  });

  it('treats empty or unreadable input as incomplete (no attempt used)', () => {
    for (const text of ['', '   ', '5x+', '((', '$$']) expect(evaluateAnswer(expr, text).verdict).toBe('incomplete');
    expect(evaluateAnswer(q({ type: 'numeric', answer: 5 }), 'abc').verdict).toBe('incomplete');
    expect(evaluateAnswer(q({ type: 'choice', options: [], answer: 'a' }), '').verdict).toBe('incomplete');
    expect(evaluateAnswer(q({ type: 'blanks', template: '{1}', answers: [5] }), ['']).verdict).toBe('incomplete');
  });

  it('checks numbers (comma decimals, unicode minus) and blanks', () => {
    expect(evaluateAnswer(q({ type: 'numeric', answer: 2.5 }), '2,5').verdict).toBe('correct');
    expect(evaluateAnswer(q({ type: 'numeric', answer: -4 }), '−4').verdict).toBe('correct');
    const numeric = q({ type: 'numeric', answer: 5 }, { misconceptions: [{ id: 'six', answers: [6], feedback: 'f6' }] });
    expect(evaluateAnswer(numeric, '6').misconceptionId).toBe('six');
    const blanks = q({ type: 'blanks', template: '{1} + {2}', answers: [2, 3] }, { misconceptions: [{ id: 'swap', answers: ['3,2'], feedback: 'swapped' }] });
    expect(evaluateAnswer(blanks, ['2', '3']).verdict).toBe('correct');
    expect(evaluateAnswer(blanks, ['3', '2']).misconceptionId).toBe('swap');
  });

  it('keeps expression algebra honest', () => {
    const e = (answer: string, input: string) => evaluateAnswer(q({ type: 'expression', answer }), input).verdict;
    expect(e('10m', '10m')).toBe('correct');
    expect(e('10m', '9m')).toBe('incorrect');
    expect(e('x^2', 'x*x')).toBe('correct');
    expect(e('x^2', '2x')).toBe('incorrect');
    expect(e('2x+3', '3+2x')).toBe('correct');
    expect(e('x-3', 'x−3')).toBe('correct');
  });
});

describe('attempt state machine', () => {
  const question = q({ type: 'numeric', answer: 5 }, { hints: ['one', 'two'] });

  it('allows retries, then closes the question and never hands out a free pass', () => {
    let s = initialAttempt();
    s = submitAnswer(s, question, 'practice', '');
    expect(s.attempts).toBe(0);
    s = submitAnswer(s, question, 'practice', '4');
    expect(s).toMatchObject({ status: 'answering', attempts: 1 });
    s = clearFeedback(s);
    s = submitAnswer(s, question, 'practice', '3');
    s = submitAnswer(s, question, 'practice', '2');
    expect(s.status).toBe('exhausted');
    expect(submitAnswer(s, question, 'practice', '5').status).toBe('exhausted');
  });

  it('counts first-try only without hints', () => {
    expect(submitAnswer(initialAttempt(), question, 'check', '5')).toMatchObject({ status: 'correct', firstTry: true });
    const hinted = showNextHint(initialAttempt(), question);
    expect(submitAnswer(hinted, question, 'check', '5').firstTry).toBe(false);
    expect(submitAnswer(submitAnswer(initialAttempt(), question, 'check', '4'), question, 'check', '5').firstTry).toBe(false);
  });

  it('serves hints one at a time and stops at the last', () => {
    let s = initialAttempt();
    s = showNextHint(s, question);
    s = showNextHint(s, question);
    s = showNextHint(s, question);
    expect(s.hintsShown).toBe(2);
  });

  it('independent-check questions allow two attempts', () => {
    let s = initialAttempt();
    s = submitAnswer(s, question, 'check', '1');
    s = submitAnswer(clearFeedback(s), question, 'check', '2');
    expect(s.status).toBe('exhausted');
  });
});
