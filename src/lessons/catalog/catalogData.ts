import { topicsForGrade } from '../catalog';
import type { GradeNumber } from '../types';

/**
 * Real catalog data shaped like the edtech-lesson-catalog-redesign
 * prototype's data.ts (Grade → Topic → Block → Lesson), built from
 * Academy's own catalog. No placeholder lessons: every entry is a real
 * catalog lesson with its real title; `planned` marks schedule-only
 * lessons that have no playable content yet.
 */

export type Lesson = { id: string; code: string; title: string; planned: boolean };
export type Block = { code: string; title: string; lessons: Lesson[] };
export type Topic = { number: number; title: string; blocks: Block[] };
export type Grade = {
  num: GradeNumber;
  roman: string;
  ordinal: string;
  color: string;
  topics: Topic[];
};

export type FlatLesson = {
  id: string;
  lesson: Lesson;
  topic: Topic;
  block: Block;
  grade: Grade;
  topicIndex: number;
  blockIndex: number;
};

/** Per-grade colours and ordinals, copied from the prototype's grade meta. */
const META: Array<[roman: string, ordinal: string, color: string]> = [
  ['I', 'პირველი', '#d0314f'],
  ['II', 'მეორე', '#b86a00'],
  ['III', 'მესამე', '#0b8576'],
  ['IV', 'მეოთხე', '#2467c9'],
  ['V', 'მეხუთე', '#5b4bd6'],
  ['VI', 'მეექვსე', '#a23b94'],
  ['VII', 'მეშვიდე', '#c4501b'],
  ['VIII', 'მერვე', '#077a94'],
  ['IX', 'მეცხრე', '#4e7d12'],
];

export const GRADES: Grade[] = META.map(([roman, ordinal, color], index) => {
  const num = (index + 1) as GradeNumber;
  return {
    num,
    roman,
    ordinal,
    color,
    topics: topicsForGrade(num).map((topic) => ({
      number: topic.number,
      title: topic.title,
      blocks: topic.units.map((unit) => ({
        code: unit.code,
        title: unit.title,
        lessons: unit.lessons.map((lesson) => ({
          id: lesson.id,
          code: lesson.code,
          title: lesson.title,
          planned: lesson.planned ?? false,
        })),
      })),
    })),
  };
});

export const flatten = (g: Grade): FlatLesson[] =>
  g.topics.flatMap((topic, topicIndex) =>
    topic.blocks.flatMap((block, blockIndex) =>
      block.lessons.map((lesson) => ({
        id: lesson.id,
        lesson,
        topic,
        block,
        grade: g,
        topicIndex,
        blockIndex,
      }))
    )
  );

export const ALL_LESSONS: FlatLesson[] = GRADES.flatMap(flatten);
