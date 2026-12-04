import type { Assignment, SubtopicProgress } from './store';
import type { GradeId, SubtopicRef, Topic } from './types';

/** Presentation-only filters: do not alter the source curriculum or progress. */
export type CatalogFilter = 'all' | 'not-started' | 'in-progress' | 'completed' | 'homework';
const normalise = (value: string) => value.normalize('NFC').toLocaleLowerCase().trim();

export function filterCatalog(
  topics: Topic[], grade: GradeId, query: string, filter: CatalogFilter,
  progressFor: (ref: SubtopicRef) => SubtopicProgress,
  isPlayable: (ref: SubtopicRef) => boolean,
  assignments: Assignment[],
): Topic[] {
  const term = normalise(query);
  if (!term && filter === 'all') return topics;
  return topics.flatMap(topic => {
    const topicMatch = term !== '' && normalise(`${topic.title} ${topic.summary}`).includes(term);
    const units = topic.units.flatMap(unit => {
      const unitMatch = topicMatch || (term !== '' && normalise(`${unit.title} ${unit.code}`).includes(term));
      const subtopics = unit.subtopics.filter(subtopic => {
        if (term && !unitMatch && !normalise(`${subtopic.title} ${subtopic.summary}`).includes(term)) return false;
        if (filter === 'all') return true;
        const ref = { grade, topicId: topic.id, subtopicId: subtopic.id };
        if (filter === 'homework') return assignments.some(item => item.ref.grade === grade && item.ref.topicId === topic.id && item.ref.subtopicId === subtopic.id);
        const progress = progressFor(ref);
        if (filter === 'completed') return progress.completed;
        if (filter === 'in-progress') return !progress.completed && progress.attempts > 0;
        return isPlayable(ref) && !progress.completed && progress.attempts === 0;
      });
      return subtopics.length ? [{ ...unit, subtopics }] : [];
    });
    return units.length ? [{ ...topic, units }] : [];
  });
}
