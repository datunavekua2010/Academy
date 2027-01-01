import {GRADE7_HOMEWORK,GRADE7_REVIEW_SETS,GRADE7_PRACTICE,grade7FollowupId} from './grade7Foundations';
import {GRADE6_HOMEWORK,GRADE6_REVIEW_SETS,GRADE6_PRACTICE,grade6FollowupId} from './grade6Foundations';
import {GRADE5_HOMEWORK,GRADE5_REVIEW_SETS,GRADE5_PRACTICE,grade5FollowupId} from './grade5Foundations';
import { GRADE4_HOMEWORK, GRADE4_REVIEW_SETS, GRADE4_PRACTICE, grade4FollowupId } from './grade4Foundations';
import { GRADE3_HOMEWORK, GRADE3_PRACTICE, grade3FollowupId } from './grade3Foundations';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSubtopic } from '../practice/curriculum';
import { GRADE9_LESSON_TOPICS } from './grade9Schedule';
import { GRADE9_TOPICS } from '../practice/grade9-curriculum';
import { hasTemplates } from '../practice/generator';
import { GRADE2_HOMEWORK, GRADE2_PRACTICE, GRADE2_REVIEW_SETS, grade2FollowupId } from './grade2Foundations';
import type { GradeId, SubtopicRef } from '../practice/types';
import { FOUNDATION_HOMEWORK, GRADE1_PRACTICE, REVIEW_SKILLS, REVIEW_100_SKILLS, REVIEW_COMPARE_SKILLS, REVIEW_ADDITION_SKILLS, foundationFollowupId } from './grade1Foundations';

export type LessonFollowup = { lessonId: string; grade: GradeId; topicId: string; subtopicId: string; createdAt: string };
/** Preview data must stay isolated and is not an academy assignment. */
const KEY = 'axiom-academy.preview.lesson-followups.v1';
const PREVIEW_MAPPINGS: Record<string, SubtopicRef> = {
  'g1-u01-l1': { grade: 1, topicId: 'datvla', subtopicId: 'win-ukan' },
  'g1-u01-l2': { grade: 1, topicId: 'ricxvebi100', subtopicId: 'ricxvebi-sityvebiT' },
  'g1-u01-l3': { grade: 1, topicId: 'kanonzomiereba', subtopicId: 'ricxviTi-mimdevroba' },
  'g1-u01-l4': { grade: 1, topicId: 'ricxvebi100', subtopicId: 'ricxviTi-xazi100' },
  'g1-u01-l5': { grade: 1, topicId: 'datvla', subtopicId: 'atobit-nabijebit' },
};
for (const [lessonId, skills] of Object.entries(FOUNDATION_HOMEWORK)) {
  for (const skill of skills) PREVIEW_MAPPINGS[foundationFollowupId(lessonId, skill)] = GRADE1_PRACTICE[skill];
}
for (const [lessonId, skills] of Object.entries({...GRADE7_HOMEWORK,...GRADE7_REVIEW_SETS})) {
  for (const skill of skills) PREVIEW_MAPPINGS[grade7FollowupId(lessonId, skill)] = GRADE7_PRACTICE[skill];
}
for (const [lessonId, skills] of Object.entries({...GRADE6_HOMEWORK,...GRADE6_REVIEW_SETS})) {
  for (const skill of skills) PREVIEW_MAPPINGS[grade6FollowupId(lessonId, skill)] = GRADE6_PRACTICE[skill];
}
for (const [lessonId, skills] of Object.entries({...GRADE5_HOMEWORK,...GRADE5_REVIEW_SETS})) {
  for (const skill of skills) PREVIEW_MAPPINGS[grade5FollowupId(lessonId, skill)] = GRADE5_PRACTICE[skill];
}
for (const [lessonId, skills] of Object.entries({...GRADE4_HOMEWORK,...GRADE4_REVIEW_SETS})) {
  for (const skill of skills) PREVIEW_MAPPINGS[grade4FollowupId(lessonId, skill)] = GRADE4_PRACTICE[skill];
}
for (const [lessonId, skills] of Object.entries(GRADE3_HOMEWORK)) {
  for (const skill of skills) PREVIEW_MAPPINGS[grade3FollowupId(lessonId, skill)] = GRADE3_PRACTICE[skill];
}
const GRADE9_MAPPINGS: Record<string, SubtopicRef> = {};
GRADE9_LESSON_TOPICS.forEach((topic, topicIndex) => {
  const sourceTopic = GRADE9_TOPICS[topicIndex]!;
  const topicRefs = sourceTopic.units.flatMap((unit) =>
    unit.subtopics.map((subtopic) => ({ grade: 9 as const, topicId: sourceTopic.id, subtopicId: subtopic.id })),
  );
  const fallback = topicRefs.find((ref) => hasTemplates(ref));
  for (const unit of topic.units) for (const lesson of unit.lessons) {
    const refs = (lesson.homeworkRefs ?? []).map((ref) => ({ grade: 9 as const, topicId: ref.topicId, subtopicId: ref.subtopicId }));
    const mapped = refs.find((ref) => hasTemplates(ref)) ?? fallback;
    if (mapped) GRADE9_MAPPINGS[lesson.id] = mapped;
  }
});
for (const [lessonId, ref] of Object.entries(GRADE9_MAPPINGS)) PREVIEW_MAPPINGS[lessonId] = ref;
for (const [lessonId, skills] of Object.entries(GRADE2_HOMEWORK)) {
  for (const skill of skills) PREVIEW_MAPPINGS[grade2FollowupId(lessonId, skill)] = GRADE2_PRACTICE[skill];
}
for (const [lessonId, skills] of Object.entries(GRADE2_REVIEW_SETS)) {
  for (const skill of skills) PREVIEW_MAPPINGS[grade2FollowupId(lessonId, skill)] = GRADE2_PRACTICE[skill];
}
for (const skill of REVIEW_SKILLS) PREVIEW_MAPPINGS[foundationFollowupId('g1-u02-l6', skill)] = GRADE1_PRACTICE[skill];
for (const skill of REVIEW_100_SKILLS) PREVIEW_MAPPINGS[foundationFollowupId('g1-u12-l5', skill)] = GRADE1_PRACTICE[skill];

for (const skill of REVIEW_COMPARE_SKILLS) PREVIEW_MAPPINGS[foundationFollowupId('g1-u13-l5', skill)] = GRADE1_PRACTICE[skill];

for (const skill of REVIEW_ADDITION_SKILLS) PREVIEW_MAPPINGS[foundationFollowupId('g1-u15-l4', skill)] = GRADE1_PRACTICE[skill];

/** Only mappings explicitly reviewed against both catalogs may be issued. */
export const hasLessonPracticeMapping = (lessonId: string): boolean => !/^g1-u0[12]-l[1-6]$/.test(lessonId) && Boolean(PREVIEW_MAPPINGS[lessonId]);

function parse(value: unknown): LessonFollowup[] {
  if (!Array.isArray(value)) throw new Error('Invalid follow-ups');
  return value.map((row): LessonFollowup => {
    if (!row || typeof row.lessonId !== 'string' || !Number.isInteger(row.grade) || row.grade < 1 || row.grade > 9 ||
        typeof row.topicId !== 'string' || typeof row.subtopicId !== 'string' || typeof row.createdAt !== 'string' ||
        !Number.isFinite(Date.parse(row.createdAt)) || !getSubtopic(row.grade, row.topicId, row.subtopicId) ||
        !hasTemplates({ grade: row.grade, topicId: row.topicId, subtopicId: row.subtopicId })) throw new Error('Invalid follow-up');
    return row;
  });
}

/** Null return means no reviewed match; never substitute an unrelated exercise. */
export async function lessonFollowups(client: SupabaseClient | null, preview: boolean, lessonId?: string): Promise<LessonFollowup[]> {
  if (lessonId && !hasLessonPracticeMapping(lessonId)) throw new Error('No reviewed practice mapping');
  if (preview) {
    const rows = parse(JSON.parse(localStorage.getItem(KEY) || '[]'));
    if (lessonId) {
      const ref = PREVIEW_MAPPINGS[lessonId];
      if (!ref) throw new Error('No reviewed practice mapping');
      if (!rows.some((r) => r.lessonId === lessonId)) {
        rows.push({ lessonId, ...ref, createdAt: new Date().toISOString() });
        localStorage.setItem(KEY, JSON.stringify(rows));
      }
    }
    return rows;
  }
  if (!client) throw new Error('Unavailable');
  const { data, error } = await client.rpc('student_lesson_followups', { p_lesson_id: lessonId ?? null });
  if (error) throw error;
  return parse(data);
}
