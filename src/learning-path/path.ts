import { getGrade } from '../practice/curriculum';
import type { GradeId } from '../practice/types';

/** No practice score or client lesson state is promoted to diagnostic evidence. */
export interface PathTopic { id: string; title: string; position: number }
export interface PathSnapshot {
  id: string;
  grade: GradeId;
  curriculumVersion: string;
  topics: PathTopic[];
  baseline: { status: 'incomplete'; reason: string; scores: Record<string, never> } |
    { status: 'complete'; testId: string; runId: string; scores: Record<string, { earned: number; possible: number; percent: number; questionCount: number }>; evidence: unknown[] };
  status: 'active';
  createdAt: string;
}

export function parseSnapshot(value: unknown): PathSnapshot | null {
  if (!value || typeof value !== 'object') return null;
  const x = value as Record<string, unknown>;
  const baseline = x.baseline as Record<string, unknown> | null;
  if (typeof x.id !== 'string' || !x.id || !Number.isInteger(x.grade) || Number(x.grade) < 1 || Number(x.grade) > 8 ||
      typeof x.curriculumVersion !== 'string' || !x.curriculumVersion || typeof x.createdAt !== 'string' ||
      !Number.isFinite(Date.parse(x.createdAt)) || x.status !== 'active' || !baseline || !baseline.scores ||
      typeof baseline.scores !== 'object' || Array.isArray(baseline.scores) || !Array.isArray(x.topics) || !x.topics.length) return null;
  if (baseline.status === 'incomplete') {
    if (typeof baseline.reason !== 'string' || Object.keys(baseline.scores).length) return null;
  } else if (baseline.status === 'complete') {
    if (typeof baseline.testId !== 'string' || typeof baseline.runId !== 'string' || !Array.isArray(baseline.evidence)) return null;
    for (const item of x.topics) {
      const score = (baseline.scores as Record<string, unknown>)[item?.id] as Record<string, unknown> | undefined;
      if (!score || typeof score.earned !== 'number' || typeof score.possible !== 'number' || typeof score.percent !== 'number' ||
          typeof score.questionCount !== 'number' || !Number.isFinite(score.earned) || !Number.isFinite(score.possible) ||
          !Number.isFinite(score.percent) || score.earned < 0 || score.possible <= 0 || score.earned > score.possible ||
          score.percent < 0 || score.percent > 100 || !Number.isInteger(score.questionCount) || score.questionCount < 1) return null;
    }
  } else return null;
  const seen = new Set<string>();
  for (const item of x.topics) {
    if (!item || typeof item.id !== 'string' || !item.id || typeof item.title !== 'string' || !item.title ||
        !Number.isInteger(item.position) || item.position < 0 || seen.has(item.id)) return null;
    seen.add(item.id);
  }
  return x as unknown as PathSnapshot;
}

/** Preview-only snapshot: explicitly local and never sent to a real account. */
export function createPreviewSnapshot(grade: GradeId): PathSnapshot {
  return {
    id: `preview-${grade}`, grade, curriculumVersion: 'preview-curriculum', status: 'active',
    createdAt: new Date().toISOString(),
    baseline: { status: 'incomplete', reason: 'trusted diagnostic unavailable', scores: {} },
    topics: getGrade(grade).topics.map((topic, position) => ({ id: topic.id, title: topic.title, position })),
  };
}

/** Fixed snapshot and current curriculum are compared, never silently rewritten. */
export function snapshotMatchesCurriculum(snapshot: PathSnapshot): boolean {
  const current = getGrade(snapshot.grade).topics;
  return current.length === snapshot.topics.length && snapshot.topics.every((topic) =>
    current[topic.position]?.id === topic.id && current[topic.position]?.title === topic.title);
}
