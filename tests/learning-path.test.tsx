// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

const mockRpc = vi.hoisted(() => vi.fn());
vi.mock('../src/lib/supabase', () => ({
  supabaseConfiguration: { mode: 'connected', client: { rpc: mockRpc } },
}));

import { LearningPath } from '../src/learning-path/LearningPath';
import { parseSnapshot, snapshotMatchesCurriculum, type PathSnapshot } from '../src/learning-path/path';
import { getGrade } from '../src/practice/curriculum';
import type { GradeId } from '../src/practice/types';
import { getUnit } from '../src/lessons/catalog';

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); mockRpc.mockReset(); });
afterEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); });

function legacySnapshot(): PathSnapshot {
  const topics = getGrade(1).topics.map((topic, position) => ({ id: topic.id, title: topic.title, position }));
  return {
    id: 'legacy-1', grade: 1, curriculumVersion: 'topics-md5:legacy', status: 'active',
    createdAt: '2026-12-01T00:00:00.000Z',
    baseline: {
      status: 'complete', testId: 'test', runId: 'run',
      scores: Object.fromEntries(topics.map((topic) => [topic.id, { earned: 2, possible: 10, percent: 20, questionCount: 10 }])),
      evidence: [],
    },
    topics,
  };
}

describe('diagnostic page without a learning path', () => {
  it('still parses a legacy stored snapshot for reading and detects curriculum drift', () => {
    const snapshot = legacySnapshot();
    expect(parseSnapshot(snapshot)).not.toBeNull();
    expect(snapshotMatchesCurriculum(snapshot)).toBe(true);
    expect(snapshotMatchesCurriculum({ ...snapshot, topics: snapshot.topics.slice(1) })).toBe(false);
    expect(parseSnapshot({ ...snapshot, baseline: { status: 'incomplete', reason: 'x', scores: { someTopic: 80 } } })).toBeNull();
  });

  it.each([5, 6, 7, 8] as GradeId[])('shows the unsaved programme topics in curriculum order for preview grade %s', async (grade) => {
    render(<LearningPath grade={grade} studentId="preview" preview />);
    const list = await screen.findByRole('list', { name: 'პროგრამის თემები' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(getGrade(grade).topics.length);
    for (const link of within(list).getAllByRole('link')) {
      const unitId = link.getAttribute('href')?.split('/').at(-1);
      expect(unitId && getUnit(unitId), `path link ${unitId}`).toBeTruthy();
    }
    expect(items[0].textContent).toContain(getGrade(grade).topics[0].title);
    expect(screen.getByText(/ჯერ არ არის შენახული და არ აჩვენებს სისუსტეებს ან ათვისებას/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'დროებითი გზის შექმნა' })).toBeNull();
    expect(screen.queryByText('ათვისებული')).toBeNull();
  });

  it.each([1, 2, 3, 4] as const)('shows the Grade %s preview diagnostic instead of a topic list', async (grade) => {
    render(<LearningPath grade={grade} studentId="preview" preview />);
    expect(await screen.findByRole('heading', { name: `${['', 'პირველი', 'მეორე', 'მესამე', 'მეოთხე'][grade]} კლასის საწყისი შეფასება` })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'დაწყება' })).toBeTruthy();
    expect(screen.queryByRole('list', { name: 'პროგრამის თემები' })).toBeNull();
  });

  it('saves the signed-in diagnostic result, shows percentages in curriculum order, and never calls the path RPC', async () => {
    const firstTopic = getGrade(5).topics[0];
    const question = { status: 'in_progress', runId: 'run-1', answered: 0, total: 1, question: { id: 'q1', prompt: '2 + 2 = ?', options: ['3', '4'] } };
    mockRpc.mockImplementation(async (name: string, args: { p_op: string }) => {
      expect(name).toBe('student_diagnostic');
      if (args.p_op === 'read') return { data: question, error: null };
      if (args.p_op === 'answer') return { data: { ...question, answered: 1, question: null }, error: null };
      return { data: { status: 'finished', runId: 'run-1', testId: 'g5-hard-1', scores: { [firstTopic.id]: { earned: 3, possible: 5, percent: 60, questionCount: 5 } } }, error: null };
    });
    render(<LearningPath grade={5} studentId="student-1" preview={false} />);
    fireEvent.click(await screen.findByRole('radio', { name: '4' }));
    fireEvent.click(screen.getByRole('button', { name: 'პასუხის შენახვა' }));
    fireEvent.click(await screen.findByRole('button', { name: 'შედეგის შენახვა' }));
    expect(await screen.findByText(/შეფასების შედეგი შენახულია/)).toBeTruthy();
    const items = within(screen.getByRole('list', { name: 'თემები შეფასების შედეგებით' })).getAllByRole('listitem');
    expect(items).toHaveLength(getGrade(5).topics.length);
    expect(items[0].textContent).toContain(firstTopic.title);
    expect(items[0].textContent).toContain('60%');
    // Topics without a score stay in place after the scored one.
    expect(items[1].textContent).toContain(getGrade(5).topics[1].title);
    expect(items[1].textContent).toContain('ამ თემაზე კითხვა არ იყო');
    expect(mockRpc.mock.calls.every(([name]) => name === 'student_diagnostic')).toBe(true);
  });
});
