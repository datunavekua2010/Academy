// @vitest-environment jsdom
import './helpers/signed-in-student';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { StudentApp } from '../src/student/StudentApp';
import { allLessonEntries, allUnits, getLessonEntry, getUnit, nextLessonInUnit, topicsForGrade, RETIRED_LESSON_IDS } from '../src/lessons/catalog';
import { LESSON_CONTENT } from '../src/lessons/content';
import { LEARN_STORAGE_KEY, resetProgressCache } from '../src/lessons/progress';
import type { GradeNumber } from '../src/lessons/types';

beforeEach(() => { localStorage.clear(); resetProgressCache(); window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); localStorage.clear(); resetProgressCache(); window.location.hash = ''; document.body.style.overflow = ''; });

describe('catalog without placeholder lessons', () => {
  it('contains every real lesson, and no empty lessons, units, or topics', () => {
    const entries = allLessonEntries().filter(entry => !entry.planned);
    expect(entries).toHaveLength(Object.values(LESSON_CONTENT).filter(lesson => lesson.status !== 'placeholder' && !RETIRED_LESSON_IDS.has(lesson.id)).length);
    for (const entry of entries) expect(LESSON_CONTENT[entry.id]?.status, entry.id).not.toBe('placeholder');
    for (const lesson of Object.values(LESSON_CONTENT).filter(l => l.status !== 'placeholder' && !RETIRED_LESSON_IDS.has(l.id))) expect(getLessonEntry(lesson.id), lesson.id).toBeDefined();
    for (const unit of allUnits()) expect(unit.lessons.length, unit.id).toBeGreaterThan(0);
    for (const grade of [1,2,3,4,5,6,7] as GradeNumber[]) for (const topic of topicsForGrade(grade)) expect(topic.units.length, topic.id).toBeGreaterThan(0);
    expect([1,2,3,4,5,6,7,8].map(grade => entries.filter(e => e.grade === grade).length)).toEqual([80,80,80,80,80,80,80,80]);
    const grade9 = allLessonEntries().filter(entry => entry.grade === 9);
    expect(grade9).toHaveLength(topicsForGrade(9).flatMap(topic => topic.units).reduce((count, unit) => count + unit.lessons.length, 0));
    expect(grade9).toHaveLength(90);
    for (const topic of topicsForGrade(9)) {
      const lessons = topic.units.flatMap(unit => unit.lessons);
      expect(lessons).toHaveLength(5);
      for (const entry of lessons) {
        expect(entry.planned).toBe(false);
        expect(entry.homeworkRefs).toHaveLength(2);
        expect(LESSON_CONTENT[entry.id]?.status).toBe('published');
        expect(LESSON_CONTENT[entry.id]?.screenCount).toBe(10);
        expect(LESSON_CONTENT[entry.id]?.activities.filter(a => a.kind === 'explain')).toHaveLength(9);
        expect(LESSON_CONTENT[entry.id]?.activities.filter(a => a.kind === 'question' && a.stage === 'check')).toHaveLength(3);
      }
    }
    const grade9Planned = grade9.filter(entry => entry.planned);
    expect(grade9Planned).toHaveLength(0);
    expect(topicsForGrade(9)).toHaveLength(18);
  });

  it('preserves stable ids and skips removed entries in partially populated units', () => {
    expect(getUnit('g6-u01')?.lessons.map(l => l.id)).toEqual(['g6-u01-l1','g6-u01-l2','g6-u01-l4','g6-u01-l5']);
    expect(getLessonEntry('g6-u01-l4')?.number).toBe(4);
    expect(getLessonEntry('g6-u01-l3')).toBeUndefined();
    expect(nextLessonInUnit('g6-u01-l2')?.id).toBe('g6-u01-l4');
    expect(nextLessonInUnit('g6-u01-l5')).toBeUndefined();
    expect(getUnit('g6-u10')).toBeUndefined();
    for (const id of RETIRED_LESSON_IDS) { expect(getLessonEntry(id)).toBeUndefined(); expect(LESSON_CONTENT[id]).toBeDefined(); }
  });

  it('renders only playable lessons in a partially populated unit', () => {
    window.location.hash = '#/student/lessons/g6-u01';
    render(<StudentApp />);
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(4);
    for (const item of items) {
      expect(within(item).getByRole('link')).toBeTruthy();
      expect(within(item).queryByText('მალე')).toBeNull();
    }
  });

  it('handles links to removed lessons and units without erasing old progress', () => {
    localStorage.setItem(LEARN_STORAGE_KEY, JSON.stringify({ 'g6-u10-l3': { status: 'completed' } }));
    resetProgressCache();
    window.location.hash = '#/student/lessons/g6-u10-l3';
    const { unmount } = render(<StudentApp />);
    expect(screen.getByText('ეს გვერდი არ არსებობს.')).toBeTruthy();
    unmount();
    window.location.hash = '#/student/lessons/g6-u10';
    render(<StudentApp />);
    expect(screen.getByText('ბლოკი ვერ მოიძებნა.')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY) ?? '{}')['g6-u10-l3'].status).toBe('completed');
  });
});
