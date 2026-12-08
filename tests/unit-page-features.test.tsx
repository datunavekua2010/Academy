// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { UnitPage } from '../src/lessons/UnitPage';
import { getUnit } from '../src/lessons/catalog';
import { LESSON_CONTENT } from '../src/lessons/content';
import { LEARN_STORAGE_KEY, lessonProgressKey, resetProgressCache } from '../src/lessons/progress';

const unit = getUnit('g5-u04')!;
const ready = unit.lessons.filter((lesson) => !lesson.planned && LESSON_CONTENT[lesson.id]);
const [doneLesson, startedLesson] = ready;

function seed(map: Record<string, unknown>) {
  window.localStorage.setItem(LEARN_STORAGE_KEY, JSON.stringify(map));
  resetProgressCache();
}

beforeEach(() => {
  window.localStorage.clear();
  resetProgressCache();
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  resetProgressCache();
});

describe('unit page facts, ring and resume card', () => {
  it('shows catalog facts and the completion ring', () => {
    seed({ [lessonProgressKey(doneLesson.id)]: { status: 'completed', checkCorrect: 3, checkTotal: 3 } });
    render(<UnitPage unitId="g5-u04" />);

    const chips = [...document.querySelectorAll('.unit-fact')].map((chip) => chip.textContent);
    expect(chips).toEqual([
      `${unit.lessons.length} გაკვეთილი`,
      `${ready.length} მზადაა`,
      '1 დასრულებული',
    ]);

    const expected = Math.round((1 / ready.length) * 100);
    expect(screen.getByRole('img', { name: `ბლოკის პროგრესი ${expected}%` })).toBeTruthy();
  });

  it('offers a resume card for a started lesson', () => {
    seed({ [lessonProgressKey(startedLesson.id)]: { status: 'started' } });
    render(<UnitPage unitId="g5-u04" />);

    const card = document.querySelector('.resume-card') as HTMLAnchorElement;
    expect(card).toBeTruthy();
    expect(card.getAttribute('href')).toBe(`#/student/lessons/${startedLesson.id}`);
    expect(card.textContent).toContain(startedLesson.title);
    expect(card.textContent).toContain('გააგრძელე სადაც შეჩერდი');
  });

  it('shows no resume card when nothing is in progress', () => {
    render(<UnitPage unitId="g5-u04" />);
    expect(document.querySelector('.resume-card')).toBeNull();
  });

  it('pages to the next unit in the same topic', () => {
    render(<UnitPage unitId="g5-u04" />);
    const pager = screen.getByRole('navigation', { name: 'ბლოკების ნავიგაცია' });
    const next = within(pager).getByRole('link', { name: /შემდეგი ბლოკი/ });
    expect(next.getAttribute('href')).toBe('#/student/lessons/g5-u05');
  });
});
