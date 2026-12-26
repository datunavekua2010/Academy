import {ADDITIONAL_LESSONS,GRADE7_COMPLETION_LESSONS} from './additionalLessonPlan';
import { useSyncExternalStore } from 'react';

/**
 * Lesson progress, saved in the browser (same approach as the practice store:
 * one versioned localStorage key, guarded so a blocked/full store never breaks
 * the page).
 */

export const LEARN_STORAGE_KEY = 'axiom-academy.learn.v1';
let storageKey = LEARN_STORAGE_KEY;

export interface LessonProgress {
  status: 'started' | 'completed';
  /** Independent-check results of the best completed run. */
  checkCorrect?: number;
  checkTotal?: number;
  /** First-attempt results on tagged independent questions, not verified mastery. */
  skills?: Record<string, { firstCorrect: number; total: number }>;
  completedAt?: string;
  /** Page completion and formative check evidence are separate, not verified mastery. */
  grade8Pages?: {completed:number[]; checks:number[]};
}
export type ProgressMap = Record<string, LessonProgress>;

// These catalog IDs were explicitly reassigned to new Grade 1 lessons. Keep old
// records intact, but never present completion of the old material as completion
// of the replacement content.
export function lessonProgressKey(lessonId: string): string {
  if (/^g8-u(?:0[1-9]|1[0-6])-l[1-5]$/.test(lessonId)) return `${lessonId}@grade8-design-v2`;
  const additional = [...ADDITIONAL_LESSONS, ...GRADE7_COMPLETION_LESSONS].find(item => item.id === lessonId && /^g[4-7]-/.test(item.id));
  if (additional) return `${lessonId}@grade${lessonId[1]}-foundations-v1`;
  return /^g7-u20-l(?:[1-9]|[1234][0-9]|5[0-7])$/.test(lessonId)
    ? `${lessonId}@grade7-foundations-v1`
    : /^g6-u20-l(?:[1-9]|[123456][0-9]|7[0-2])$/.test(lessonId)
    ? `${lessonId}@grade6-foundations-v1`
    : /^g5-u20-l(?:[1-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9]|6[0-9]|7[0-2])$/.test(lessonId)
    ? `${lessonId}@grade5-foundations-v1`
    : /^g4-u(?:01-l[1-6]|02-l[1-3]|03-l[1-6]|04-l[1-4]|05-l1|06-l1|07-l[1-4]|08-l[1-2]|09-l[1-3]|10-l[1-3]|11-l[1-6]|12-l[1-2]|19-l[1-4]|22-l1|23-l1|24-l[1-3]|25-l1|26-l[1-3]|27-l1|28-l[1-4]|29-l(?:[1-9]|1[0-3])|30-l1|31-l1)$/.test(lessonId)
    ? `${lessonId}@grade4-foundations-v1`
    : /^g3-u01-l[1-4]$|^g3-u02-l[1-3]$|^g3-u03-l[1-8]$|^g3-u04-l[1-6]$|^g3-u05-l[1-3]$|^g3-u06-l[1-3]$|^g3-u07-l[1-4]$|^g3-u08-l[1-2]$|^g3-u09-l[1-2]$|^g3-u12-l[1-5]$|^g3-u10-l[1-5]$|^g3-u11-l[1-3]$|^g3-u13-l[1-2]$|^g3-u14-l[1-4]$|^g3-u15-l[12]$|^g3-u16-l(?:[1-9]|1[0-6])$/.test(lessonId)
    ? `${lessonId}@grade3-foundations-v1`
    : /^g2-u(?:01-l5|02-l[45]|03-l5|05-l5|06-l5|07-l[45]|09-l[3-5]|10-l[45]|12-l5|13-l5|15-l2)$/.test(lessonId) || /^g2-u01-l[1-4]$/.test(lessonId) || /^g2-u02-l[1-3]$/.test(lessonId) || /^g2-u04-l[1-5]$/.test(lessonId) || /^g2-u06-l[1-4]$/.test(lessonId) || /^g2-u07-l[1-3]$/.test(lessonId) || /^g2-u08-l[1-5]$/.test(lessonId) || /^g2-u10-l[1-3]$/.test(lessonId) || /^g2-u11-l[1-5]$/.test(lessonId) || /^g2-u13-l[1-4]$/.test(lessonId) || /^g2-u14-l[1-5]$/.test(lessonId) || /^g2-u15-l1$/.test(lessonId) || /^g2-u12-l[1-4]$/.test(lessonId) || /^g2-u09-l[1-2]$/.test(lessonId) || /^g2-u05-l[1-4]$/.test(lessonId) || /^g2-u03-l[1-4]$/.test(lessonId)
    ? `${lessonId}@grade2-foundations-v1`
    : /^g1-u0[3-9]-l1$/.test(lessonId) || /^g1-u14-l[34]$/.test(lessonId) || /^g1-u10-l[1-2]$/.test(lessonId) || /^g1-u01-l[1-4]$/.test(lessonId) || /^g1-u02-l[1-6]$/.test(lessonId)
    ? `${lessonId}@grade1-foundations-v1`
    : lessonId;
}
export const getLessonProgress = (progress: ProgressMap, lessonId: string): LessonProgress | undefined => progress[lessonProgressKey(lessonId)];

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function read(): ProgressMap {
  try {
    const raw = storage()?.getItem(storageKey);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: ProgressMap = {};
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      const v = value as Partial<LessonProgress> | null;
      if (v && (v.status === 'started' || v.status === 'completed')) out[id] = v as LessonProgress;
    }
    return out;
  } catch {
    return {};
  }
}

let cache: ProgressMap | null = null;
const listeners = new Set<() => void>();

/** Keep lesson progress separate from the demo and other accounts on this browser. */
export function setLessonProgressOwner(studentId: string | null): void {
  const next = studentId ? `${LEARN_STORAGE_KEY}:${studentId}` : LEARN_STORAGE_KEY;
  if (next === storageKey) return;
  storageKey = next;
  cache = null;
  listeners.forEach((listener) => listener());
}

function snapshot(): ProgressMap {
  if (cache === null) cache = read();
  return cache;
}

function write(next: ProgressMap): void {
  cache = next;
  try {
    storage()?.setItem(storageKey, JSON.stringify(next));
  } catch {
    /* ignore: progress stays in memory for this visit */
  }
  listeners.forEach((l) => l());
}

export function markStarted(lessonId: string): void {
  const key = lessonProgressKey(lessonId);
  const current = snapshot()[key];
  if (current) return; // never downgrade a completed lesson
  write({ ...snapshot(), [key]: { status: 'started' } });
}

export function recordLessonReview(lessonId: string, skills: NonNullable<LessonProgress['skills']>): void {
  const key = lessonProgressKey(lessonId);
  const previous = snapshot()[key] ?? { status: 'started' as const };
  write({ ...snapshot(), [key]: { ...previous, skills } });
}

export function markCompleted(lessonId: string, checkCorrect: number, checkTotal: number, skills?: LessonProgress['skills']): void {
  const key = lessonProgressKey(lessonId);
  const previous = snapshot()[key];
  const better = previous?.status === 'completed' && previous.checkTotal === checkTotal && (previous.checkCorrect ?? 0) > checkCorrect;
  write({
    ...snapshot(),
    [key]: better ? { ...previous, ...(skills ? { skills } : {}) } : { status: 'completed', checkCorrect, checkTotal, ...(skills ? { skills } : {}), completedAt: new Date().toISOString() },
  });
}

/** Manually mark/unmark a lesson as completed (catalog checkbox). Marking
 * preserves any recorded check evidence; unmarking downgrades to 'started'
 * so a later real completion can restore the recorded results. */
export function setLessonCompleted(lessonId: string, completed: boolean): void {
  const key = lessonProgressKey(lessonId);
  const previous = snapshot()[key];
  if (completed) {
    if (previous?.status === 'completed') return;
    write({ ...snapshot(), [key]: { ...previous, status: 'completed', completedAt: previous?.completedAt ?? new Date().toISOString() } });
  } else {
    if (!previous || previous.status !== 'completed') return;
    write({ ...snapshot(), [key]: { ...previous, status: 'started' } });
  }
}

/** Store Grade 8 page completion separately from formative checks. */
export function markGrade8Page(lessonId: string, page: number, checkCorrect = false): void {
  if (!Number.isInteger(page) || page < 1 || page > 8) return;
  const key = lessonProgressKey(lessonId);
  const previous = snapshot()[key] ?? { status: 'started' as const };
  const current = previous.grade8Pages ?? {completed: [], checks: []};
  const completed = checkCorrect ? current.completed : [...new Set([...current.completed, page])].sort((a,b)=>a-b);
  const checks = checkCorrect ? [...new Set([...current.checks, page])].sort((a,b)=>a-b) : current.checks;
  const done = completed.length === 8;
  write({...snapshot(), [key]: {...previous, status: done ? 'completed' : previous.status, grade8Pages: {completed, checks}, ...(done && !previous.completedAt ? {completedAt: new Date().toISOString()} : {})}});
}

/** Test helper: forget the in-memory copy so the next read hits storage. */
export function resetProgressCache(): void {
  cache = null;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const emptyProgress: ProgressMap = {};
const emptySnapshot = () => emptyProgress;
const noSubscription = () => () => {};

export function useLessonProgress(preview = false): ProgressMap {
  return useSyncExternalStore(preview ? noSubscription : subscribe, preview ? emptySnapshot : snapshot, preview ? emptySnapshot : snapshot);
}
