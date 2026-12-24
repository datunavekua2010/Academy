// @vitest-environment jsdom
import './helpers/signed-in-student';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StudentApp } from '../src/student/StudentApp';
import { EDTECH_REDESIGN_G1_IDS } from '../src/lessons/LessonPlayer';
import { LESSON_CONTENT } from '../src/lessons/content';
import { topicsForGrade } from '../src/lessons/catalog';

const grade1Ids = (): string[] =>
  topicsForGrade(1 as never).flatMap((t) => t.units.flatMap((u) => u.lessons.map((l) => l.id)));
const firstGrade2Id = (): string =>
  topicsForGrade(2 as never).flatMap((t) => t.units.flatMap((u) => u.lessons))[0].id;

function go(hash: string) {
  window.location.hash = hash;
  return render(<StudentApp />);
}
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = vi.fn();
});
afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.location.hash = '';
});

describe('edtech lesson-UI redesign scope (all Grade 1 lessons)', () => {
  it('covers every Grade 1 lesson in the catalog (80), in catalog order', () => {
    expect(EDTECH_REDESIGN_G1_IDS).toEqual(grade1Ids());
    expect(EDTECH_REDESIGN_G1_IDS).toHaveLength(80);
    for (const id of EDTECH_REDESIGN_G1_IDS) expect(LESSON_CONTENT[id], id).toBeTruthy();
  });

  it('renders the redesign shell with segmented progress on g1-u02-l1', () => {
    go('#/student/lessons/g1-u02-l1');
    const root = screen.getByTestId('lesson-player');
    expect(root.classList.contains('lp-root--edtech')).toBe(true);
    expect(root.getAttribute('data-edtech-redesign')).toBe('true');

    const lesson = LESSON_CONTENT['g1-u02-l1'];
    const segments = document.querySelectorAll('.lp-segments > span');
    expect(segments).toHaveLength(lesson.screenCount ?? lesson.activities.length);
    expect(segments[0].classList.contains('is-current')).toBe(true);
    // the accessible continuous bar is still in the DOM (visually replaced)
    expect(screen.getByRole('progressbar', { name: 'გაკვეთილის პროგრესი' })).toBeTruthy();
  });

  it('applies deep in the grade (g1-u11-l1) but not to other grades', () => {
    go('#/student/lessons/g1-u11-l1');
    expect(screen.getByTestId('lesson-player').classList.contains('lp-root--edtech')).toBe(true);
    cleanup();

    go(`#/student/lessons/${firstGrade2Id()}`);
    const root = screen.getByTestId('lesson-player');
    expect(root.classList.contains('lp-root--edtech')).toBe(false);
    expect(root.getAttribute('data-edtech-redesign')).toBeNull();
    expect(document.querySelector('.lp-segments')).toBeNull();
  });

  it('shows wrong/correct feedback as a footer sheet, not inline', () => {
    // g1-u02-l4 opens with a choice question (options 4 / 9 / 6, correct: 9)
    go('#/student/lessons/g1-u02-l4');
    fireEvent.click(screen.getByRole('radio', { name: '4' }));
    click('პასუხის შემოწმება');
    const sheet = document.querySelector('.lp-actions .lp-feedback-sheet');
    expect(sheet?.classList.contains('is-no')).toBe(true);
    expect(sheet?.textContent).toContain('თითქმის!');
    // the per-question feedback text rides along in the sheet
    expect(sheet?.textContent?.length).toBeGreaterThan('თითქმის!'.length);
    expect(document.querySelector('.lp-question .lp-feedback-sheet')).toBeNull();
    expect(document.querySelectorAll('.lp-feedback')).toHaveLength(1);

    // retry -> correct answer -> good sheet
    click('ხელახლა ცდა');
    fireEvent.click(screen.getByRole('radio', { name: '9' }));
    click('პასუხის შემოწმება');
    const good = document.querySelector('.lp-actions .lp-feedback-sheet');
    expect(good?.classList.contains('is-ok')).toBe(true);
    expect(good?.textContent).toContain('სწორია!');
  });
});
