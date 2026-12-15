import { GRADE9_TOPICS } from '../practice/grade9-curriculum';
import type { LessonEntry, TopicEntry } from './types';

/**
 * Grade IX lesson map mirrors the full Grade IX practice curriculum. Entries
 * are explicitly planned (not published lesson content); each lesson links to
 * its matching curriculum subtopic without creating automatic homework.
 */
export const GRADE9_LESSON_TOPICS: TopicEntry[] = GRADE9_TOPICS.map((topic, topicIndex) => {
  const number = topicIndex + 1;
  const code = `U${String(number).padStart(2, '0')}`;
  const unitId = `g9-u${String(number).padStart(2, '0')}`;
  const lessons: LessonEntry[] = topic.units.flatMap(unit => unit.subtopics.map((subtopic, lessonIndex) => ({
    id: `${unitId}-l${lessonIndex + 1}`,
    grade: 9,
    topicNumber: number,
    topicTitle: topic.title,
    unitId,
    unitCode: code,
    unitTitle: topic.title,
    number: lessonIndex + 1,
    sequenceNumber: topicIndex * 10 + lessonIndex + 1,
    code: `${code}.${lessonIndex + 1}`,
    title: subtopic.title,
    planned: true,
    homeworkRefs: [{ grade: 9, topicId: topic.id, subtopicId: subtopic.id, code: `${code}.${lessonIndex + 1}`, title: subtopic.title }],
  })));
  return {
    id: `g9-t${String(number).padStart(2, '0')}`,
    grade: 9,
    number,
    title: topic.title,
    units: [{ id: unitId, grade: 9, code, number, title: topic.title, topicNumber: number, topicTitle: topic.title, lessons }],
  };
});
