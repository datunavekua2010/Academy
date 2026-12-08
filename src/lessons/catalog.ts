import { GRADE8_LESSON_TOPICS } from './grade8Schedule';
import { LESSON_CATALOG } from './catalogData';
import { LESSON_CONTENT } from './content';
import { RETIRED_LESSON_IDS } from './retiredLessons';
export { RETIRED_LESSON_IDS } from './retiredLessons';
import type { GradeNumber, LessonEntry, TopicEntry, UnitEntry } from './types';

const pad = (n: number): string => String(n).padStart(2, '0');

export const unitIdOf = (grade: number, unitNumber: number): string => `g${grade}-u${pad(unitNumber)}`;
export const lessonIdOf = (grade: number, unitNumber: number, lessonNumber: number): string => `${unitIdOf(grade, unitNumber)}-l${lessonNumber}`;

/** Authored content plus explicitly marked Grade 8 schedule placeholders. */
export const CATALOG_TOPICS: Record<GradeNumber, TopicEntry[]> = (() => {
  const out = {} as Record<GradeNumber, TopicEntry[]>;
  for (const g of LESSON_CATALOG) {
    out[g.grade] = g.topics.map((topic) => {
      // These legacy units reuse IDs owned by authored foundations content.
      // In Grade 4 U12 is the time unit, not the old geometry unit; in Grade 6
      // U20 is the foundations unit, not the old pattern unit. Keeping both
      // would display unrelated titles and overwrite the canonical route lookup.
      const units: UnitEntry[] = topic.units.filter(unit =>
        !(g.grade === 4 && topic.number === 11 && unit.number === 12) &&
        !(g.grade === 6 && topic.number === 15 && unit.number === 20)
      ).map((unit) => {
        const unitId = unitIdOf(g.grade, unit.number);
        const code = `U${pad(unit.number)}`;
        const lessons: LessonEntry[] = unit.lessons.map((title, index) => ({
          id: lessonIdOf(g.grade, unit.number, index + 1),
          grade: g.grade,
          topicNumber: topic.number,
          topicTitle: topic.title,
          unitId,
          unitCode: code,
          unitTitle: unit.title,
          number: index + 1,
          code: `${code}.${index + 1}`,
          title,
        })).filter((entry) => !RETIRED_LESSON_IDS.has(entry.id) && LESSON_CONTENT[entry.id] && LESSON_CONTENT[entry.id].status !== 'placeholder');
        return { id: unitId, grade: g.grade, code, number: unit.number, title: unit.title, topicNumber: topic.number, topicTitle: topic.title, lessons };
      }).filter((unit) => unit.lessons.length > 0);
      return { id: `g${g.grade}-t${pad(topic.number)}`, grade: g.grade, number: topic.number, title: topic.title, units };
    }).filter((topic) => topic.units.length > 0);
  }
  out[8] = GRADE8_LESSON_TOPICS.map(topic => ({...topic, units:topic.units.map(unit => ({...unit, lessons:unit.lessons.map(lesson => ({...lesson, planned:!LESSON_CONTENT[lesson.id] || LESSON_CONTENT[lesson.id].status === 'placeholder'}))}))}));
  return out;
})();

export const GRADE_LABELS: Record<GradeNumber, string> = {...Object.fromEntries(LESSON_CATALOG.map((g) => [g.grade, g.label])), 8:'GRADE 8 — MATHEMATICS'} as Record<GradeNumber, string>;

const UNITS = new Map<string, UnitEntry>();
const LESSONS = new Map<string, LessonEntry>();
for (const topics of Object.values(CATALOG_TOPICS)) {
  for (const topic of topics) {
    for (const unit of topic.units) {
      UNITS.set(unit.id, unit);
      for (const lesson of unit.lessons) LESSONS.set(lesson.id, lesson);
    }
  }
}

export const getUnit = (unitId: string): UnitEntry | undefined => UNITS.get(unitId);
export const getLessonEntry = (lessonId: string): LessonEntry | undefined => LESSONS.get(lessonId);
export const allLessonEntries = (): LessonEntry[] => [...LESSONS.values()];
export const allUnits = (): UnitEntry[] => [...UNITS.values()];
export const topicsForGrade = (grade: GradeNumber): TopicEntry[] => CATALOG_TOPICS[grade] ?? [];

/** The lesson before this one in the same unit, if any. */
export function previousLessonInUnit(lessonId: string): LessonEntry | undefined {
  const entry = LESSONS.get(lessonId);
  if (!entry) return undefined;
  const lessons = UNITS.get(entry.unitId)?.lessons;
  if (!lessons) return undefined;
  const index = lessons.findIndex((lesson) => lesson.id === lessonId);
  return index > 0 ? lessons[index - 1] : undefined;
}

/** The lesson after this one in the same unit, if any. */
export function nextLessonInUnit(lessonId: string): LessonEntry | undefined {
  const entry = LESSONS.get(lessonId);
  if (!entry) return undefined;
  const lessons = UNITS.get(entry.unitId)?.lessons;
  if (!lessons) return undefined;
  const index = lessons.findIndex((lesson) => lesson.id === lessonId);
  return index >= 0 ? lessons[index + 1] : undefined;
}
