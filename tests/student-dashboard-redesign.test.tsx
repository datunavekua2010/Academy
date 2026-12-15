// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Dashboard } from '../src/student/Dashboard';

vi.mock('../src/practice/PracticeProvider', () => ({ usePractice: () => ({ grade: 1, attempts: [], assignments: [] }) }));
vi.mock('../src/student/session', () => ({ useStudentSession: () => ({ mode: 'test', student: { id: 'preview', firstName: 'ნინო', name: 'ნინო ბერიძე', initials: 'ნბ', grade: 'I კლასი' } }) }));
vi.mock('../src/practice/store', () => ({ overallStats: () => ({ completed: 2, assigned: 4, attempts: 3, correct: 8 }) }));

beforeEach(() => { localStorage.clear(); window.location.hash = '#/student'; });
afterEach(() => { cleanup(); localStorage.clear(); window.location.hash = ''; });

describe('student dashboard', () => {
  it('renders the sidebar-style learning overview with working course search and destinations', () => {
    render(<Dashboard />);
    expect(screen.getByRole('heading', { name: /გამარჯობა, ნინო/ })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'ჩემი კურსები' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'კვირის პროგრესი' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'ბოლო აქტივობა' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'აქტივობა' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'პროფილი' }).getAttribute('href')).toBe('#/student/profile');
    expect(screen.getByRole('link', { name: /ივარჯიშე/ }).getAttribute('href')).toBe('#/student/practice');
    expect(screen.getByRole('link', { name: /კურსების ნახვა/ }).getAttribute('href')).toBe('#/student/lessons');
    const search = screen.getByRole('textbox', { name: 'ძებნა გაკვეთილებში' });
    fireEvent.change(search, { target: { value: 'გეომეტრია' } });
    expect(screen.getByText('გეომეტრია და გაზომვა')).toBeTruthy();
    expect(screen.queryByText('რიცხვები და მოქმედებები')).toBeNull();
    expect(within(screen.getByRole('complementary', { name: 'სწავლის მიმოხილვა' })).getByText('3 ვარჯიშის სესია')).toBeTruthy();
  });
});
