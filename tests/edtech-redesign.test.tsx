// @vitest-environment jsdom
import './helpers/signed-in-student';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StudentApp } from '../src/student/StudentApp';
import { EDTECH_REDESIGN_IDS } from '../src/lessons/LessonPlayer';
import { LESSON_CONTENT } from '../src/lessons/content';
import { getLessonEntry, topicsForGrade } from '../src/lessons/catalog';

const gradeIds = (grade: 1 | 2 | 3): string[] =>
  topicsForGrade(grade as never).flatMap((t) => t.units.flatMap((u) => u.lessons.map((l) => l.id)));

type AnyAct = any;
function toolsOf(lessonId: string): string[] {
  const lesson = LESSON_CONTENT[lessonId] as any;
  const out: string[] = [];
  for (const a of lesson.activities as AnyAct[]) {
    if (a.kind === 'explore' && a.tool?.tool) out.push(String(a.tool.tool));
    if (a.kind === 'explain') {
      for (const t of [a.interactive, ...(a.additionalInteractives ?? [])].filter(Boolean)) {
        if (t?.tool?.tool) out.push(String(t.tool.tool));
      }
    }
  }
  return out;
}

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

describe('edtech lesson-UI redesign scope (all grades)', () => {
  it('covers every catalog lesson in Grades 1-9, in catalog order', () => {
    const all = [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((g) => gradeIds(g as never));
    expect(EDTECH_REDESIGN_IDS).toEqual(all);
    for (const id of EDTECH_REDESIGN_IDS) {
      const entry = getLessonEntry(id);
      expect(LESSON_CONTENT[id] || entry?.planned, id).toBeTruthy();
    }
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

  it('applies in Grades 1 and 2 and beyond (Grade 3 included)', () => {
    go('#/student/lessons/g1-u11-l1');
    expect(screen.getByTestId('lesson-player').classList.contains('lp-root--edtech')).toBe(true);
    cleanup();

    go('#/student/lessons/g2-u16-l8');
    expect(screen.getByTestId('lesson-player').classList.contains('lp-root--edtech')).toBe(true);
    cleanup();

    go(`#/student/lessons/${gradeIds(3)[0]}`);
    const root = screen.getByTestId('lesson-player');
    expect(root.classList.contains('lp-root--edtech')).toBe(true);
    expect(root.getAttribute('data-edtech-redesign')).toBe('true');
    expect(document.querySelector('.lp-segments')).toBeTruthy();
  });

  it('shows wrong/correct feedback as a footer sheet, not inline', () => {
    // g1-u02-l4 opens with a choice question (options 4 / 9 / 6, correct: 9)
    go('#/student/lessons/g1-u02-l4');
    fireEvent.click(screen.getByRole('radio', { name: '4' }));
    click('პასუხის შემოწმება');
    const sheet = document.querySelector('.lp-actions .lp-feedback-sheet');
    expect(sheet?.classList.contains('is-no')).toBe(true);
    expect(sheet?.textContent).toContain('თითქმის!');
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

  it('blacks out lesson content across all grades', () => {
    go('#/student/lessons/g1-u02-l1');
    expect(screen.getByTestId('lesson-player').classList.contains('lp-content-black')).toBe(true);
    cleanup();

    go('#/student/lessons/g1-u02-l2');
    expect(screen.getByTestId('lesson-player').classList.contains('lp-content-black')).toBe(true);
    cleanup();

    go('#/student/lessons/g2-u16-l8');
    expect(screen.getByTestId('lesson-player').classList.contains('lp-content-black')).toBe(true);
    cleanup();

    go(`#/student/lessons/${gradeIds(3)[0]}`);
    expect(screen.getByTestId('lesson-player').classList.contains('lp-content-black')).toBe(true);
  });
});

describe('ZIP widgets in Grade 2', () => {
  it('every Grade 2 lesson has at least one interactive exploration', () => {
    for (const id of gradeIds(2)) expect(toolsOf(id).length, id).toBeGreaterThan(0);
  });

  it('51 Grade 2 lessons carry a ZIP widget beside the teaching page', () => {
    const withZip = gradeIds(2).filter((id) => toolsOf(id).some((t) => t.startsWith('zip-')));
    expect(withZip).toHaveLength(51);
    expect(toolsOf('g2-u02-l4')).toContain('zip-base-ten');
    expect(toolsOf('g2-u09-l4')).toContain('zip-number-line');
    expect(toolsOf('g2-u03-l2')).toContain('zip-ten-frame');
    expect(toolsOf('g2-u14-l1')).toContain('zip-pattern');
  });

  it('previously tool-less lessons gained their first lab', () => {
    expect(toolsOf('g2-u03-l3')).toContain('zip-number-line');
    expect(toolsOf('g2-u07-l3')).toContain('zip-base-ten');
    expect(toolsOf('g2-u08-l5')).toContain('zip-number-line');
    expect(toolsOf('g2-u16-l1')).toContain('zip-base-ten');
    expect(toolsOf('g2-u16-l5')).toContain('g2-data-geometry');
    expect(toolsOf('g2-u16-l6')).toContain('g2-data-geometry');
    expect(toolsOf('g2-u16-l7')).toContain('money-lab');
    expect(toolsOf('g2-u16-l8')).toContain('zip-pattern');
  });
});

describe('ZIP widgets in Grades 3-9', () => {
  it('places a fitting ZIP widget in every grade from 3 to 9', () => {
    for (const g of [3, 4, 5, 6, 7, 8, 9]) {
      const withZip = gradeIds(g as never).filter((id) => toolsOf(id).some((t) => t.startsWith('zip-')));
      expect(withZip.length, `grade ${g}`).toBeGreaterThan(0);
    }
  });

  it('matches widgets to topics', () => {
    expect(toolsOf('g3-u01-l2')).toContain('zip-base-ten');
    expect(toolsOf('g3-u14-l1')).toContain('zip-pattern');
    expect(toolsOf('g4-u01-l3')).toContain('zip-base-ten');
    expect(toolsOf('g5-u20-l1')).toContain('zip-base-ten');
    expect(toolsOf('g5-u20-l3')).toContain('zip-number-line');
    expect(toolsOf('g6-u20-l8')).toContain('zip-number-line');
    expect(toolsOf('g8-u01-l3')).toContain('zip-number-line');
    expect(toolsOf('g9-u01-l3')).toContain('zip-number-line');
  });
});
