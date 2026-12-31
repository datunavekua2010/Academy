// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { TeacherApp } from '../src/teacher/TeacherApp';
import { hasTemplates, templateCount } from '../src/practice/generator';
import { getGrade } from '../src/practice/curriculum';

beforeEach(() => { window.location.hash = '#/teacher/exercises'; window.scrollTo = vi.fn(); localStorage.clear(); });
afterEach(() => { cleanup(); window.location.hash = ''; localStorage.clear(); });

it('opens the full exercise catalog for grades I–IX without lesson or student links', () => {
  const { container } = render(<TeacherApp />);
  expect(screen.getByRole('heading', { level: 2, name: 'სავარჯიშოები კლასების მიხედვით' })).toBeTruthy();
  const tabs = screen.getAllByRole('tab');
  expect(tabs).toHaveLength(9);
  const results = () => container.querySelector('.teacher-catalog-results')?.textContent ?? '';
  expect(results()).toContain('I კლასი');
  fireEvent.click(tabs[8]);
  expect(tabs[8].getAttribute('aria-selected')).toBe('true');
  expect(results()).toContain('IX კლასი');
  const catalog = container.querySelector('.teacher-catalog')!;
  expect(catalog.querySelectorAll('a')).toHaveLength(0);
  expect(catalog.querySelector('.student-page')).toBeNull();
  expect(screen.queryByRole('link', { name: 'გაკვეთილები' })).toBeNull();
  expect(screen.queryByRole('link', { name: /საწყისი შეფასება/ })).toBeNull();
  expect(screen.queryByText(/მასწავლებლის მიერ მინიჭებული/)).toBeNull();
});

it('lists subtopics with question-type counts and filters the catalog', () => {
  const grade1 = getGrade(1);
  const topic = grade1.topics[0];
  const subtopic = topic.units[0].subtopics[0];
  const { container } = render(<TeacherApp />);
  fireEvent.click(container.querySelector('.accordion-topic-trigger')!);
  fireEvent.click(container.querySelector('.accordion-unit-trigger')!);
  const heading = screen.getByRole('heading', { level: 3, name: subtopic.title });
  const row = heading.closest('.teacher-exercise-row')!;
  const ref = { grade: 1 as const, topicId: topic.id, subtopicId: subtopic.id };
  expect(row.textContent).toContain(hasTemplates(ref) ? `${templateCount(ref)} ტიპის კითხვა` : 'კითხვები ჯერ არ არის დამატებული');

  fireEvent.change(screen.getByLabelText('თემის ან ქვეთემის ძიება'), { target: { value: 'სიტყვა-რომელიც-არ-არსებობს' } });
  expect(screen.getByText(/სავარჯიშო ვერ მოიძებნა/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'ფილტრების გასუფთავება' }));
  expect(screen.queryByText(/სავარჯიშო ვერ მოიძებნა/)).toBeNull();
});
