// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { TeacherDashboardSummary } from '../src/teacher/TeacherDashboardSummary';

afterEach(() => cleanup());

it('shows real student and class counts and a per-student accuracy chart', () => {
  render(<TeacherDashboardSummary
    classroomCount={3}
    students={[{ id: 'a', name: 'ანა', grade: 3 }, { id: 'b', name: 'ბეკა', grade: 4 }, { id: 'c', name: 'გიო', grade: 4 }]}
    attempts={[
      { id: '1', studentId: 'a', grade: 3, topicId: 't', subunitId: 'u', assignmentId: null, recordedAt: '2026-01-01T10:00:00Z', correct: 2, incorrect: 1 },
      { id: '2', studentId: 'b', grade: 4, topicId: 't', subunitId: 'u', assignmentId: null, recordedAt: '2026-01-01T10:00:00Z', correct: 4, incorrect: 0 },
    ]}
  />);
  expect(screen.getByText('ჩემი მოსწავლეები').closest('.teacher-panel')!.textContent).toContain('3');
  expect(screen.getByText('კლასები').closest('.teacher-panel')!.textContent).toContain('3');
  const rows = screen.getAllByRole('listitem');
  expect(rows).toHaveLength(2);
  expect(rows[0].textContent).toContain('ბეკა');
  expect(rows[0].textContent).toContain('100% · 4/4');
  expect(rows[1].textContent).toContain('ანა');
  expect(rows[1].textContent).toContain('67% · 2/3');
  expect(screen.getByText(/1 მოსწავლეს ჯერ არ აქვს პასუხები/)).toBeTruthy();
});

it('shows a clear empty state when there are no attempts and no class count', () => {
  render(<TeacherDashboardSummary classroomCount={null} students={[{ id: 'a', name: 'ანა', grade: 3 }]} attempts={[]} />);
  expect(screen.getByText('კლასები').closest('.teacher-panel')!.textContent).toContain('—');
  expect(screen.getByText(/ვარჯიშის შედეგები ჯერ არ არის/)).toBeTruthy();
});
