// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { LearningPath } from '../src/learning-path/LearningPath';
import { createPreviewSnapshot, parseSnapshot, snapshotMatchesCurriculum } from '../src/learning-path/path';
import { readPath } from '../src/learning-path/store';
import { getGrade } from '../src/practice/curriculum';
import type { GradeId } from '../src/practice/types';
import { getUnit } from '../src/lessons/catalog';

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); localStorage.clear(); });

describe('provisional path', () => {
  it('creates an explicitly incomplete baseline without inventing scores', () => {
    const snapshot = createPreviewSnapshot(1);
    expect(snapshot.baseline.status).toBe('incomplete');
    expect(snapshot.baseline.scores).toEqual({});
    expect(snapshotMatchesCurriculum(snapshot)).toBe(true);
    expect(parseSnapshot({ ...snapshot, baseline: { ...snapshot.baseline, scores: { someTopic: 80 } } })).toBeNull();
    expect(snapshotMatchesCurriculum({ ...snapshot, topics: snapshot.topics.slice(1) })).toBe(false);
  });

  it('accepts a diagnostic ordering without treating that ordering as curriculum drift', () => {
    const original = createPreviewSnapshot(1);
    const topics = [...original.topics].reverse();
    const scores = Object.fromEntries(topics.map((topic) => [topic.id, { earned: 2, possible: 10, percent: 20, questionCount: 10 }]));
    const ranked = { ...original, topics, baseline: { status: 'complete' as const, testId: 'test', runId: 'run', scores, evidence: [] } };
    expect(parseSnapshot(ranked)).not.toBeNull();
    expect(snapshotMatchesCurriculum(ranked)).toBe(true);
  });

  it.each([2, 3, 4, 5, 6, 7, 8] as GradeId[])('shows a clearly unsaved visual curriculum preview for grade %s', async (grade) => {
    render(<LearningPath grade={grade} studentId="preview" preview />);
    const list = await screen.findByRole('list', { name: 'პროგრამის სანახავი რიგი' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(getGrade(grade).topics.length);
    for (const link of within(list).getAllByRole('link')) {
      const unitId = link.getAttribute('href')?.split('/').at(-1);
      expect(unitId && getUnit(unitId), `path link ${unitId}`).toBeTruthy();
    }
    expect(items[0].textContent).toContain(getGrade(grade).topics[0].title);
    expect(screen.getByText(/ჯერ არ არის შენახული და არ აჩვენებს სისუსტეებს ან ათვისებას/)).toBeTruthy();
    expect(screen.queryByRole('list', { name: 'შენახული თემების რიგი' })).toBeNull();
    expect(await readPath(null, true)).toBeNull();
  });

  it('creates and restores the same preview snapshot without replacing its order', async () => {
    const { unmount } = render(<LearningPath grade={2} studentId="preview" preview />);
    fireEvent.click(await screen.findByRole('button', { name: 'დროებითი გზის შექმნა' }));
    expect(await screen.findByText('დროებითი გზა · შეფასება არასრულია')).toBeTruthy();
    const first = await readPath(null, true);
    const order = within(screen.getByRole('list', { name: 'შენახული თემების რიგი' })).getAllByRole('listitem').map((item) => item.textContent);
    unmount();
    render(<LearningPath grade={3} studentId="preview" preview />);
    expect(await screen.findByText(/სასწავლო პროგრამა ან არჩეული კლასი შეიცვალა/)).toBeTruthy();
    expect((await readPath(null, true))?.id).toBe(first?.id);
    expect(within(screen.getByRole('list', { name: 'შენახული თემების რიგი' })).getAllByRole('listitem').map((item) => item.textContent)).toEqual(order);
    expect(screen.queryByText('ათვისებული')).toBeNull();
  });

  it('does not create a local fallback when connected persistence fails', async () => {
    const client = { rpc: vi.fn().mockResolvedValue({ data: null, error: new Error('offline') }) };
    await expect(readPath(client as never, false)).rejects.toThrow();
    expect(localStorage.length).toBe(0);
  });
});
