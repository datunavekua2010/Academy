// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { Dashboard } from '../src/student/Dashboard';
import { topicsForGrade } from '../src/lessons/catalog';

vi.mock('../src/practice/PracticeProvider', async () => ({
  getGrade: (await import('../src/practice/curriculum')).getGrade,
  usePractice: () => ({ grade: 1, attempts: [], assignments: [], session: null }),
}));
vi.mock('../src/student/session', () => ({
  useStudentSession: () => ({
    mode: 'test',
    student: { id: 'preview', firstName: 'ნინო', name: 'ნინო ბერიძე', initials: 'ნბ', grade: 'I კლასი' },
  }),
}));

beforeEach(() => { localStorage.clear(); window.location.hash = '#/student'; });
afterEach(() => { cleanup(); localStorage.clear(); window.location.hash = ''; });

describe('student dashboard workspace', () => {
  it('greets the student and offers a working continue action', () => {
    render(<Dashboard />);

    expect(screen.getByRole('heading', { level: 1, name: /გამარჯობა, ნინო/ })).toBeTruthy();
    expect(screen.getByText('შენი კლასი')).toBeTruthy();
    expect(screen.getAllByText('I კლასი').length).toBeGreaterThan(0);

    const cont = screen.getByRole('link', { name: /ნახე სასწავლო გეგმა/ });
    expect(cont.getAttribute('href')).toBe('#/student/lessons/grade/1');
  });

  it('builds the My Learning cards from the real catalog topics of the student grade', () => {
    const { container } = render(<Dashboard />);

    const topics = topicsForGrade(1)
      .filter((topic) => topic.units.some((unit) => unit.lessons.some((lesson) => !lesson.planned)))
      .slice(0, 3);
    const cards = [...container.querySelectorAll('.dash-learning-card')];
    expect(cards).toHaveLength(topics.length);
    expect(topics.length).toBeGreaterThan(0);

    for (const [index, card] of cards.entries()) {
      expect(card.textContent).toContain(topics[index].title);
      expect(card.querySelector('a')?.getAttribute('href')).toMatch(/^#\/student\/lessons/);
      // No progress is claimed before any lesson has been touched.
      expect(card.querySelector('.dash-progress-track')).toBeNull();
    }
    expect(screen.getByRole('heading', { level: 2, name: 'ჩემი სწავლა' })).toBeTruthy();
  });

  it('marks only the days with recorded sessions in the weekly activity card', () => {
    const { container } = render(<Dashboard />);

    const days = [...container.querySelectorAll('.dash-week-day')];
    expect(days).toHaveLength(7);
    for (const day of days) {
      expect(day.classList.contains('has-activity')).toBe(false);
    }
    expect(screen.getByRole('heading', { level: 2, name: 'აქტივობა' })).toBeTruthy();
  });

  it('states the real assignment and activity totals instead of placeholder progress', () => {
    render(<Dashboard />);

    expect(screen.getByText('ჯერ დავალებები არ არის მინიჭებული.')).toBeTruthy();
    const summary = screen.getByRole('heading', { name: 'აქტივობის შეჯამება' }).closest('section')!;
    expect(within(summary).getByText('სესიები')).toBeTruthy();
    expect(within(summary).getAllByText('0').length).toBeGreaterThanOrEqual(2);
    expect(within(summary).queryByText(/დასრულებული დავალებები/)).toBeNull();
    expect(screen.getByRole('link', { name: /დეტალური პროგრესი/ }).getAttribute('href')).toBe(
      '#/student/progress',
    );
  });

  it('links the learning resources card to the grade curriculum', () => {
    render(<Dashboard />);

    const card = screen.getByRole('heading', { name: 'სასწავლო რესურსები' }).closest('section')!;
    expect(within(card).getByRole('link', { name: 'სასწავლო გზის ნახვა' }).getAttribute('href')).toBe(
      '#/student/lessons/grade/1',
    );
  });
});
