import { assignmentStatus, type Assignment, type SubtopicProgress } from '../practice/store';
import type { SessionState } from '../practice/session';

/** Existing resume/assignment priority only. Prerequisite eligibility is not yet available. */
export function nextExistingActivity(
  session: SessionState | null,
  assignments: Assignment[],
  progress: (assignment: Assignment) => SubtopicProgress,
): { kind: 'session'; session: SessionState } | { kind: 'assignment'; assignment: Assignment } | { kind: 'explore' } {
  if (session && !session.completed && !session.exhausted && !session.diagnosticDone) return { kind: 'session', session };
  const next = assignments.filter((item) => assignmentStatus(progress(item)) !== 'completed')
    .sort((a, b) => {
      const left = a.dueAt ? Date.parse(a.dueAt) : NaN, right = b.dueAt ? Date.parse(b.dueAt) : NaN;
      const timeOrder = (Number.isFinite(left) ? left : Infinity) - (Number.isFinite(right) ? right : Infinity);
      return timeOrder || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    })[0];
  return next ? { kind: 'assignment', assignment: next } : { kind: 'explore' };
}
