import type { SupabaseClient } from '@supabase/supabase-js';

/** Enable only after the scoped RPCs and data-minimization policies are installed. */
export const PARENT_REVIEW_ENABLED = import.meta.env.VITE_PARENT_ENABLED === 'true';
export type ParentPlan = { active: boolean; plan: 'solo' | 'plus' | 'max' | 'custom' | null; amountTetri: number | null; periodEnd: string | null };
export type ParentWeeklyTopic = { topicId: string; attempts: number; averageScore: number | null };
export type ParentWeeklyReport = { from: string; to: string; sessions: number; activeDays: number; averageScore: number | null; homeworkCompleted: number; topics: ParentWeeklyTopic[] };
const PLAN_NAMES = ['solo', 'plus', 'max', 'custom'];
const dateString = (value: unknown): value is string => typeof value === 'string' && Number.isFinite(Date.parse(value));
const countInt = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const scoreValue = (value: unknown): value is number | null => value === null || (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100);
export async function loadParentPlan(client: SupabaseClient, parentId: string): Promise<ParentPlan> {
  await verifyParent(client, parentId);
  const { data, error } = await client.rpc('parent_plan_status');
  if (error || !Array.isArray(data) || data.length !== 1) throw new Error('Unavailable');
  const row = data[0] as Record<string, unknown> | null;
  if (!row || typeof row.active !== 'boolean') throw new Error('Unavailable');
  const plan = row.plan === null ? null : typeof row.plan === 'string' && PLAN_NAMES.includes(row.plan) ? row.plan as ParentPlan['plan'] : undefined;
  const amountTetri = row.amount_tetri === null ? null : Number.isSafeInteger(row.amount_tetri) && (row.amount_tetri as number) > 0 ? row.amount_tetri as number : undefined;
  const periodEnd = row.period_end === null ? null : dateString(row.period_end) ? row.period_end : undefined;
  if (plan === undefined || amountTetri === undefined || periodEnd === undefined) throw new Error('Unavailable');
  if (row.active && (plan === null || amountTetri === null || periodEnd === null)) throw new Error('Unavailable');
  await verifyParent(client, parentId);
  return { active: row.active, plan, amountTetri, periodEnd };
}
export async function loadParentWeeklyReport(client: SupabaseClient, parentId: string, studentId: string): Promise<ParentWeeklyReport> {
  if (!idValid(studentId) || !(await loadParentChildren(client, parentId)).some(child => child.studentId === studentId)) throw new Error('Unavailable');
  const { data, error } = await client.rpc('parent_weekly_report', { p_student: studentId });
  if (error || !data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Unavailable');
  const raw = data as Record<string, unknown>;
  if (!dateString(raw.from) || !dateString(raw.to) || !countInt(raw.sessions) || !countInt(raw.active_days) || !countInt(raw.homework_completed) || !scoreValue(raw.average_score) || !Array.isArray(raw.topics) || raw.topics.length > 5) throw new Error('Unavailable');
  const topics = raw.topics.map((row: unknown) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error('Unavailable');
    const item = row as Record<string, unknown>;
    if (!text(item.topic_id) || !countInt(item.attempts) || !scoreValue(item.average_score)) throw new Error('Unavailable');
    return { topicId: item.topic_id, attempts: item.attempts, averageScore: item.average_score };
  });
  await verifyParent(client, parentId);
  return { from: raw.from, to: raw.to, sessions: raw.sessions, activeDays: raw.active_days, averageScore: raw.average_score, homeworkCompleted: raw.homework_completed, topics };
}
export type ParentChild = { studentId: string; name: string; grade: number | null };
export type ParentAttempt = { id: string; createdAt: string; grade: number; topicId: string; subtopicId: string; score: number | null };
export type ParentNote = { text: string; createdAt: string; author: string };
const idValid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
const text = (v: unknown): v is string => typeof v === 'string' && v.length > 0;

async function verifyParent(client: SupabaseClient, parentId: string): Promise<void> {
  if (!idValid(parentId)) throw new Error('Unavailable');
  const { data, error } = await client.auth.getUser();
  if (error || data.user?.id !== parentId) throw new Error('Unavailable');
  const role = await client.from('user_roles').select('role').eq('user_id', parentId).eq('role', 'parent').maybeSingle();
  if (role.error || role.data?.role !== 'parent') throw new Error('Unavailable');
}
export async function loadParentChildren(client: SupabaseClient, parentId: string): Promise<ParentChild[]> {
  await verifyParent(client,parentId);
  const { data, error } = await client.rpc('parent_review_children');
  if (error || !Array.isArray(data)) throw new Error('Unavailable');
  const result = data.map((row: Record<string, unknown>) => {
    if (!text(row.student_id) || !idValid(row.student_id) || !text(row.display_name) || (row.grade !== null && (!Number.isInteger(row.grade) || Number(row.grade)<1 || Number(row.grade)>8))) throw new Error('Unavailable');
    return {studentId: row.student_id, name: row.display_name, grade: row.grade as number | null};
  });
  if(new Set(result.map(child=>child.studentId)).size!==result.length) throw new Error('Unavailable');
  await verifyParent(client,parentId);
  return result;
}
export async function loadParentChild(client: SupabaseClient, parentId: string, studentId: string): Promise<{ attempts: ParentAttempt[]; notes: ParentNote[] }> {
  if (!idValid(studentId) || !(await loadParentChildren(client,parentId)).some(child=>child.studentId===studentId)) throw new Error('Unavailable');
  const [attempts,notes] = await Promise.all([
    client.rpc('parent_review_recent_attempts',{p_student:studentId}),
    client.rpc('parent_published_lesson_notes',{p_student_id:studentId}),
  ]);
  if(attempts.error || notes.error || !Array.isArray(attempts.data) || attempts.data.length>30 || !Array.isArray(notes.data) || notes.data.length>100)throw new Error('Unavailable');
  const mappedAttempts = attempts.data.map((row: Record<string,unknown>)=>{
    const rawScore=row.score;const score=rawScore===null ? null : typeof rawScore==='number' ? rawScore : typeof rawScore==='string' && /^(?:[0-9]+)(?:\.[0-9]+)?$/.test(rawScore) ? Number(rawScore) : NaN;
    if(!text(row.attempt_id)||!text(row.created_at)||!Number.isInteger(row.grade)||Number(row.grade)<1||Number(row.grade)>8||!text(row.topic_id)||!text(row.subunit_id)||(score!==null&&(!Number.isFinite(score)||score<0||score>100))) throw new Error('Unavailable');
    return {id:row.attempt_id,createdAt:row.created_at,grade:Number(row.grade),topicId:row.topic_id,subtopicId:row.subunit_id,score};
  });
  const mappedNotes = notes.data.map((row: Record<string,unknown>)=>{
    if(!text(row.note_text)||!text(row.created_at)||!text(row.author_name)) throw new Error('Unavailable');
    return {text:row.note_text,createdAt:row.created_at,author:row.author_name};
  });
  if(!(await loadParentChildren(client,parentId)).some(child=>child.studentId===studentId)) throw new Error('Unavailable');
  return {attempts:mappedAttempts,notes:mappedNotes};
}
