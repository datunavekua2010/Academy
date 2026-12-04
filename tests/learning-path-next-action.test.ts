import { describe, expect, it } from 'vitest';
import { nextExistingActivity } from '../src/learning-path/nextAction';
import type { Assignment, SubtopicProgress } from '../src/practice/store';
import type { SessionState } from '../src/practice/session';

const ref = { grade: 1 as const, topicId: 'x', subtopicId: 'y' };
const assignment = (id: string, dueAt: string): Assignment => ({ id, key: id, ref, dueAt, assignedAt: '2026-01-01', assignedBy: 'teacher' });
const pending: SubtopicProgress = { completed: false, attempts: 0, bestScore: 0, lastScore: null, correct: 0, incorrect: 0, lastAttemptAt: null };
const session = { ref, completed: false, exhausted: false } as SessionState;

describe('existing next activity priority', () => {
  it('resumes an unfinished session before assignments', () => {
    expect(nextExistingActivity(session, [assignment('a', '2026-01-02')], () => pending).kind).toBe('session');
  });
  it('chooses earliest unfinished assignment and resolves equal deadlines by id', () => {
    const list = [assignment('b', '2026-01-03'), assignment('a', '2026-01-03'), assignment('done', '2026-01-02')];
    const progress = (a: Assignment) => a.id === 'done' ? { ...pending, completed: true } : pending;
    expect(nextExistingActivity(null, list, progress)).toEqual({ kind: 'assignment', assignment: list[1] });
    expect(nextExistingActivity(null, [...list].reverse(), progress)).toEqual({ kind: 'assignment', assignment: list[1] });
    expect(nextExistingActivity(null, [], progress).kind).toBe('explore');
  });
  it('does not call a finished or exhausted session resumable', () => {
    expect(nextExistingActivity({ ...session, completed: true }, [], () => pending).kind).toBe('explore');
    expect(nextExistingActivity({ ...session, exhausted: true }, [], () => pending).kind).toBe('explore');
  });
});
