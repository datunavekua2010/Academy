import { getLessonEntry } from './catalog';
import type { GradeNumber } from './types';

/** Routes for the lesson system. They all live under the student "lessons" page. */

export const LESSONS_HOME = '/student/lessons';
export const gradeLibraryHref = (grade: GradeNumber): string => `${LESSONS_HOME}/grade/${grade}`;
export const unitHref = (unitId: string): string => `${LESSONS_HOME}/${unitId}`;
export const lessonHref = (lessonId: string): string => `${LESSONS_HOME}/${lessonId}`;

export type LessonsRoute =
  | { page: 'library'; grade?: GradeNumber }
  | { page: 'unit'; unitId: string }
  | { page: 'lesson'; lessonId: string }
  | { page: 'unknown' };

/** `rest` is everything after `lessons/` in the student path ('' for the library). */
export function parseLessonsRoute(rest: string): LessonsRoute {
  const clean = rest.replace(/^\/+|\/+$/g, '');
  if (!clean) return { page: 'library' };
  const gradeMatch = /^grade\/([1-9])$/.exec(clean);
  if (gradeMatch) return { page: 'library', grade: Number(gradeMatch[1]) as GradeNumber };
  if (/^g[1-9]-u\d{2}$/.test(clean)) return { page: 'unit', unitId: clean };
  if (/^g[1-9]-u\d{2}-l[1-9]\d*$/.test(clean) && getLessonEntry(clean)) return { page: 'lesson', lessonId: clean };
  return { page: 'unknown' };
}

export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
/** Student profiles use Arabic numerals; older and demo profiles use Roman ones. */
export function gradeFromLabel(label: string | undefined): GradeNumber {
  const first = (label ?? '').trim().split(/\s+/)[0]?.toUpperCase() ?? '';
  if (/^[1-9]$/.test(first)) return Number(first) as GradeNumber;
  const roman = ROMAN.indexOf(first);
  return roman >= 1 && roman <= 9 ? roman as GradeNumber : 5;
}
