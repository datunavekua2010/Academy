import type { SupabaseClient } from '@supabase/supabase-js';
import { CONNECTED_HOMEWORK_REVIEW } from '../teacher/homework';
import { parseLearningEvent, type LearningEvent } from './learningEvents';
import { getGrade } from './curriculum';
import { isGradeId, topicSubtopics } from './types';
import { subtopicKey, type Assignment, type Attempt } from './store';

export interface PendingAttempt { attempt: Attempt; assignmentId: string | null }
type CurriculumRow = { grade: number; topic_id: string; subunit_id: string };
type AssignmentRow = CurriculumRow & { id: string; assigned_at: string; due_at: string | null; title?: string; instructions?: string; status?: string; question_count?: number | null };
type AttemptRow = CurriculumRow & { attempt_id: string; assignment_id: string | null; result: unknown };

/** Load only the current student's data; never merge browser demo data into a real account. */
export async function loadStudentPractice(client: SupabaseClient, studentId: string): Promise<{ assignments: Assignment[]; attempts: Attempt[] }> {
  // PostgREST commonly caps responses at 1,000 rows. Page through all records
  // so older attempts do not silently disappear from progress calculations.
  const pageSize = 500;
  const readPages = async <T,>(table: 'homework_assignments' | 'exercise_attempts', columns: string, order: string, tieBreaker: string): Promise<T[]> => {
    const rows: T[] = [];
    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await client.from(table).select(columns).eq('student_id', studentId)
        .order(order).order(tieBreaker).range(offset, offset + pageSize - 1);
      if (error || !data) throw new Error('Practice data unavailable');
      rows.push(...data as unknown as T[]);
      if (data.length < pageSize) return rows;
    }
  };
  const [assignmentRows, attemptRows] = await Promise.all([
    readPages<AssignmentRow>('homework_assignments', CONNECTED_HOMEWORK_REVIEW ? 'id,grade,topic_id,subunit_id,assigned_at,due_at,title,instructions,status,question_count' : 'id,grade,topic_id,subunit_id,assigned_at,due_at', 'assigned_at', 'id'),
    readPages<AttemptRow>('exercise_attempts', 'attempt_id,assignment_id,grade,topic_id,subunit_id,result', 'created_at', 'attempt_id'),
  ]);
  const refFor = (row: CurriculumRow) => {
    if (!isGradeId(row.grade)) throw new Error('Invalid curriculum grade');
    const ref = { grade: row.grade, topicId: row.topic_id, subtopicId: row.subunit_id };
    const topic = getGrade(ref.grade).topics.find((item) => item.id === ref.topicId);
    if (!topic || !topicSubtopics(topic).some((item) => item.id === ref.subtopicId)) throw new Error('Incompatible curriculum');
    return ref;
  };
  if (CONNECTED_HOMEWORK_REVIEW && assignmentRows.some((row) => row.status !== 'published' && row.status !== 'cancelled')) throw new Error('Invalid assignment status');
  if (CONNECTED_HOMEWORK_REVIEW && assignmentRows.some((row) => row.question_count != null && (!Number.isInteger(row.question_count) || row.question_count < 1 || row.question_count > 100))) throw new Error('Invalid assignment question count');
  const assignments = assignmentRows.filter((row) => !CONNECTED_HOMEWORK_REVIEW || row.status === 'published').map((row) => {
    const ref = refFor(row);
    return { id: row.id as string, key: subtopicKey(ref), ref, assignedAt: row.assigned_at as string, dueAt: (row.due_at as string | null) ?? null, assignedBy: 'მასწავლებელი', title: row.title, instructions: row.instructions, ...(typeof row.question_count === 'number' ? { questionCount: row.question_count } : {}), tracking: 'assignment' as const };
  });
  const attempts = attemptRows.map((row) => {
    const ref = refFor(row);
    const result = row.result as Attempt;
    if (!result || result.id !== row.attempt_id || !Array.isArray(result.answers) || !Number.isFinite(result.score) || result.score < 0 || result.score > 100 || !Number.isFinite(result.correct) || !Number.isFinite(result.incorrect) || typeof result.finishedAt !== 'string') throw new Error('Invalid attempt');
    return { ...result, assignmentId: row.assignment_id ?? null, ref, key: subtopicKey(ref) };
  });
  return { assignments, attempts };
}

/** Compare JSON values independent of Postgres jsonb object-key ordering. */
export function sameJson(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((item, index) => sameJson(item, b[index]));
  const left = a as Record<string, unknown>, right = b as Record<string, unknown>;
  const keys = Object.keys(left).sort(), other = Object.keys(right).sort();
  return keys.length === other.length && keys.every((key, i) => key === other[i] && sameJson(left[key], right[key]));
}

/** A duplicate is acknowledged only if the entire submitted record already exists. */
export async function saveStudentAttempt(client: SupabaseClient, studentId: string, pending: PendingAttempt): Promise<void> {
  const { attempt, assignmentId } = pending;
  const row = { student_id: studentId, attempt_id: attempt.id, grade: attempt.ref.grade, topic_id: attempt.ref.topicId,
    subunit_id: attempt.ref.subtopicId, assignment_id: assignmentId, result: attempt };
  const { error } = await client.from('exercise_attempts').insert(row);
  if (!error) return;
  if (error.code === '23505') {
    const existing = await client.from('exercise_attempts').select('attempt_id,grade,topic_id,subunit_id,assignment_id,result').eq('student_id', studentId).eq('attempt_id', attempt.id).maybeSingle();
    const saved = existing.data as AttemptRow | null;
    try {
      // Compare to the actual JSON wire representation (undefined fields are omitted).
      const wireResult: unknown = JSON.parse(JSON.stringify(attempt));
      if (!existing.error && saved && saved.attempt_id === row.attempt_id && saved.grade === row.grade && saved.topic_id === row.topic_id && saved.subunit_id === row.subunit_id && saved.assignment_id === row.assignment_id && sameJson(saved.result, wireResult)) return;
    } catch { /* Invalid or non-comparable records must not silently clear a pending attempt. */ }
  }
  throw new Error('Attempt could not be saved');
}

/**
 * Saves one learning event. A duplicate is acknowledged only when the stored
 * row carries the exact same event payload; a conflicting id is rejected.
 */
export async function saveStudentEvent(client: SupabaseClient, studentId: string, event: LearningEvent): Promise<void> {
  const validated = parseLearningEvent(event);
  if (!validated || !studentId || validated.studentId !== studentId) throw new Error('Invalid learning event');
  const row = {
    student_id: studentId,
    event_id: validated.eventId.toLowerCase(),
    session_id: validated.sessionId,
    event_type: validated.eventType,
    occurred_at: validated.occurredAt,
    grade: validated.grade,
    topic_id: validated.topicId,
    subunit_id: validated.subunitId,
    template_id: validated.templateId,
    question_id: validated.questionId,
    payload: validated.payload,
  };
  const { error } = await client.from('learning_events').insert(row);
  if (!error) return;
  if (error.code === '23505') {
    const existing = await client.from('learning_events')
      .select('student_id,event_id,session_id,event_type,occurred_at,grade,topic_id,subunit_id,template_id,question_id,payload')
      .eq('student_id', studentId).eq('event_id', row.event_id).maybeSingle();
    const saved = existing.data as Record<string, unknown> | null;
    if (!existing.error && saved) {
      const wire = JSON.parse(JSON.stringify(validated)) as LearningEvent;
      const matches = saved.student_id === row.student_id
        && saved.event_id === row.event_id
        && saved.session_id === row.session_id
        && saved.event_type === row.event_type
        && typeof saved.occurred_at === 'string' && Date.parse(saved.occurred_at) === Date.parse(row.occurred_at)
        && saved.grade === row.grade
        && saved.topic_id === row.topic_id
        && saved.subunit_id === row.subunit_id
        && saved.template_id === row.template_id
        && saved.question_id === row.question_id
        && sameJson(saved.payload, wire.payload);
      if (matches) return;
    }
  }
  throw new Error('Learning event could not be saved');
}
