// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Dashboard } from '../src/student/Dashboard';

const setGrade = vi.fn();
const startPractice = vi.fn();
const ZERO_PROGRESS = { bestScore: 0, lastScore: null, attempts: 0, completed: false, correct: 0, incorrect: 0, lastAttemptAt: null };
vi.mock('../src/practice/PracticeProvider', () => ({
  usePractice: () => ({
    grade: 1,
    setGrade,
    attempts: [],
    assignments: [],
    progressFor: () => ZERO_PROGRESS,
    progressForAssignment: () => ZERO_PROGRESS,
    startPractice,
  }),
}));

beforeEach(() => { localStorage.clear(); window.location.hash = '#/student'; setGrade.mockClear(); startPractice.mockClear(); });
afterEach(() => { cleanup(); localStorage.clear(); window.location.hash = ''; });

describe('student dashboard', () => {
  it('shows the exercise hero, all nine grades and Grade IX topics and subtopics from curriculum', () => {
    render(<Dashboard />);
    expect(screen.getByRole('heading', { name: 'ისწავლე და ივარჯიშე' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'კლასი, თემა, ქვეთემა' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /გამოტოვებული დავალებები/ }).getAttribute('href')).toBe('#/student/homework');

    fireEvent.click(screen.getByRole('button', { name: 'დაწყება' }));
    expect(startPractice).toHaveBeenCalledTimes(1);
    expect(startPractice.mock.calls[0][0].grade).toBe(1);
    expect(window.location.hash).toBe('#/student/practice');

    const gradeNine = screen.getByRole('button', { name: /IXკლასი/ });
    fireEvent.click(gradeNine);
    expect(setGrade).toHaveBeenCalledWith(9);
    expect(gradeNine.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText(/18 თემა/)).toBeTruthy();

    const topic = screen.getByText('წრფივი განტოლებები').closest('article');
    expect(topic).not.toBeNull();
    fireEvent.click(within(topic as HTMLElement).getByRole('button', { name: /წრფივი განტოლებები/ }));
    expect(within(topic as HTMLElement).getByText('მრავალსაფეხურიანი წრფივი განტოლებები')).toBeTruthy();
    expect(within(topic as HTMLElement).getByText('რთული მრავალსაფეხურიანი წრფივი განტოლებები')).toBeTruthy();

    fireEvent.change(screen.getByRole('textbox', { name: 'თემის ან ქვეთემის ძიება' }), { target: { value: 'დისკრიმინანტი' } });
    const filteredTopics = document.querySelectorAll('.xd-root article');
    expect(filteredTopics).toHaveLength(1);
    expect(filteredTopics[0].textContent).toContain('კვადრატული გამოსახულებები და განტოლებები');
  });
});
