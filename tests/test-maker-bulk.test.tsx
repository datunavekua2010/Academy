// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CURRICULUM, getTopic } from '../src/practice/curriculum';
import type { GradeId } from '../src/practice/types';
import { TEMPLATE_REGISTRY } from '../src/practice/templates/catalog';
import { drawTemplate } from '../src/teacher/testMakerData';
import { TestMaker } from '../src/teacher/TestMaker';

afterEach(() => cleanup());

function paperReady(grade: GradeId, topicId: string, subtopicId: string) {
  return TEMPLATE_REGISTRY.forSubtopic({ grade, topicId, subtopicId }).filter((template) => {
    for (const seed of [1, 2, 3, 4, 5]) {
      try { drawTemplate(template.id, seed); return true; } catch { /* try another seed */ }
    }
    return false;
  });
}

it('adds several selected bank questions in one step', () => {
  let found: { grade: GradeId; topicId: string; unitId: string; subtopicId: string } | null = null;
  for (const gradeItem of CURRICULUM.filter((item) => item.grade <= 8)) {
    const grade = gradeItem.grade as GradeId;
    for (const topic of gradeItem.topics) {
      for (const unit of topic.units) {
        for (const subtopic of unit.subtopics) {
          if (paperReady(grade, topic.id, subtopic.id).length >= 2) {
            found = { grade, topicId: topic.id, unitId: unit.id, subtopicId: subtopic.id };
            break;
          }
        }
        if (found) break;
      }
    }
    if (found) break;
  }
  if (!found) throw new Error('No subtopic with two paper-ready templates');
  const target = found;

  render(<TestMaker client={null} teacherId={null} />);
  fireEvent.click(screen.getByRole('button', { name: 'დავალებების ბანკი' }));
  fireEvent.click(document.querySelector(`.grade-tab[data-grade="${target.grade}"]`)!);
  const topic = getTopic(target.grade, target.topicId)!;
  fireEvent.click(screen.getByText(topic.title, { selector: '.accordion-topic-text strong' }).closest('button')!);
  const unit = topic.units.find((item) => item.id === target.unitId)!;
  fireEvent.click(screen.getByText(unit.title, { selector: '.accordion-unit-title' }).closest('button')!);
  fireEvent.click(document.querySelector(`[data-subtopic-id="${target.subtopicId}"]`)!);

  expect(screen.getByRole('button', { name: /მონიშნულის დამატება/ }).hasAttribute('disabled')).toBe(true);
  const boxes = screen.getAllByRole('checkbox', { name: 'მონიშვნა' }) as HTMLInputElement[];
  expect(boxes.length).toBeGreaterThanOrEqual(2);
  fireEvent.click(boxes[0]);
  fireEvent.click(boxes[1]);

  const bulk = screen.getByRole('button', { name: 'მონიშნულის დამატება (2)' });
  expect(bulk.hasAttribute('disabled')).toBe(false);
  fireEvent.click(bulk);

  expect(screen.getByText(/2 დავალება · 2 ქულა/)).toBeTruthy();
  expect(screen.getByRole('button', { name: /მონიშნულის დამატება/ }).hasAttribute('disabled')).toBe(true);
});
