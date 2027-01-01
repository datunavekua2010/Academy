import { GRADE9_TOPICS } from '../practice/grade9-curriculum';
import type { LessonEntry, TopicEntry } from './types';

/**
 * Grade IX lesson map: 18 topics, 5 lessons per topic (90 lessons total).
 * Each lesson owns two adjacent curriculum subtopics as provisional homework
 * references. Lesson content is attached in `content/index.ts`.
 */
export const GRADE9_LESSON_TOPICS: TopicEntry[] = GRADE9_TOPICS.map((topic, topicIndex) => {
  const number = topicIndex + 1;
  const code = `U${String(number).padStart(2, '0')}`;
  const unitId = `g9-u${String(number).padStart(2, '0')}`;
  const subtopics = topic.units.flatMap(unit => unit.subtopics);
  const lessons: LessonEntry[] = Array.from({ length: 5 }, (_, lessonIndex) => {
    const first = subtopics[lessonIndex * 2]!;
    const second = subtopics[lessonIndex * 2 + 1]!;
    const lessonCode = `${code}.${lessonIndex + 1}`;
    return {
      id: `${unitId}-l${lessonIndex + 1}`,
      grade: 9,
      topicNumber: number,
      topicTitle: topic.title,
      unitId,
      unitCode: code,
      unitTitle: topic.title,
      number: lessonIndex + 1,
      sequenceNumber: topicIndex * 5 + lessonIndex + 1,
      code: lessonCode,
      title: `${first.title} და ${second.title}`,
      planned: true,
      homeworkRefs: [first, second].map((subtopic, offset) => ({
        grade: 9,
        topicId: topic.id,
        subtopicId: subtopic.id,
        code: `${code}.${lessonIndex * 2 + offset + 1}`,
        title: subtopic.title,
      })),
    };
  });
  return {
    id: `g9-t${String(number).padStart(2, '0')}`,
    grade: 9,
    number,
    title: topic.title,
    units: [{ id: unitId, grade: 9, code, number, title: topic.title, topicNumber: number, topicTitle: topic.title, lessons }],
  };
});
