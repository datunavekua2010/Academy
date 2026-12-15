// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Dashboard } from '../src/student/Dashboard';

const setGrade = vi.fn();
vi.mock('../src/practice/PracticeProvider', () => ({ usePractice: () => ({ grade: 1, setGrade, attempts: [], assignments: [] }) }));
vi.mock('../src/student/session', () => ({ useStudentSession: () => ({ mode: 'test', student: { id: 'preview', firstName: 'ნინო', name: 'ნინო ბერიძე', initials: 'ნბ', grade: 'I კლასი' } }) }));
vi.mock('../src/practice/store', () => ({ overallStats: () => ({ completed: 2, assigned: 4, attempts: 3, correct: 8 }) }));

beforeEach(() => { localStorage.clear(); window.location.hash = '#/student'; setGrade.mockClear(); });
afterEach(() => { cleanup(); localStorage.clear(); window.location.hash = ''; });

describe('student dashboard', () => {
  it('shows all nine grades and displays Grade IX topics and subtopics from curriculum', () => {
    render(<Dashboard />);
    expect(screen.getByRole('heading', { name: /გამარჯობა, ნინო/ })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'ჩემი კურსები' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'კვირის პროგრესი' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'ბოლო აქტივობა' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'აქტივობა' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'პროფილი' }).getAttribute('href')).toBe('#/student/profile');
    expect(screen.getByRole('link', { name: /ივარჯიშე/ }).getAttribute('href')).toBe('#/student/practice');

    const gradeNine = screen.getByRole('button', { name: 'IX' });
    fireEvent.click(gradeNine);
    expect(setGrade).toHaveBeenCalledWith(9);
    expect(gradeNine.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('IX კლასი · 18 თემა')).toBeTruthy();

    const topic = screen.getByText('წრფივი განტოლებები').closest('article');
    expect(topic).not.toBeNull();
    fireEvent.click(within(topic as HTMLElement).getByText('ქვეთემების ნახვა'));
    expect(within(topic as HTMLElement).getByText('მრავალსაფეხურიანი წრფივი განტოლებები')).toBeTruthy();
    expect(within(topic as HTMLElement).getByText('რთული მრავალსაფეხურიანი წრფივი განტოლებები')).toBeTruthy();

    fireEvent.change(screen.getByRole('textbox', { name: 'ძებნა გაკვეთილებში' }), { target: { value: 'დისკრიმინანტი' } });
    const filteredCourses = document.querySelectorAll('.dash-course-card');
    expect(filteredCourses).toHaveLength(1);
    expect(filteredCourses[0].textContent).toContain('კვადრატული გამოსახულებები და განტოლებები');
  });
});
