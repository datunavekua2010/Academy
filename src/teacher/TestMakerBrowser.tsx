import { useMemo, useState } from 'react';
import { CURRICULUM, getGrade } from '../practice/curriculum';
import { CurriculumAccordion, findTopicOf } from '../practice/components/CurriculumAccordion';
import type { GradeId } from '../practice/types';

export type BrowserSubtopic = { grade: GradeId; topicId: string; unitId: string; subtopicId: string };

type Props = {
  grade: GradeId;
  onGradeChange: (grade: GradeId) => void;
  selectedSubtopicId?: string;
  onSelectSubtopic: (ref: BrowserSubtopic) => void;
};

/** Grade tabs plus the shared curriculum accordion, used to pick a subtopic without chained dropdowns. */
export function TestMakerBrowser({ grade, onGradeChange, selectedSubtopicId, onSelectSubtopic }: Props) {
  const gradeRows = CURRICULUM.filter((item) => item.grade <= 8);
  const curriculum = getGrade(grade);
  const [openTopicId, setOpenTopicId] = useState<string | null>(() =>
    selectedSubtopicId ? findTopicOf(curriculum.topics, selectedSubtopicId) : null,
  );
  const topicNumbers = useMemo(
    () => Object.fromEntries(curriculum.topics.map((topic, index) => [topic.id, index + 1])),
    [curriculum],
  );

  return (
    <div className="test-maker-browser">
      <div className="grade-tabs" role="tablist" aria-label="კლასების არჩევა">
        {gradeRows.map((item) => (
          <button
            key={item.grade}
            type="button"
            role="tab"
            aria-selected={grade === item.grade}
            tabIndex={grade === item.grade ? 0 : -1}
            data-grade={item.grade}
            className={`grade-tab ${grade === item.grade ? 'is-active' : ''}`}
            onClick={() => { setOpenTopicId(null); onGradeChange(item.grade); }}
          >
            <span className="grade-tab-roman">{item.roman}</span>
            <span className="grade-tab-label">კლასი</span>
          </button>
        ))}
      </div>
      <CurriculumAccordion
        topics={curriculum.topics}
        topicNumbers={topicNumbers}
        openTopicId={openTopicId}
        onToggleTopic={(topicId) => setOpenTopicId((current) => (current === topicId ? null : topicId))}
        renderSubtopic={({ topic, unitId, subtopicId, title, summary }) => {
          const active = selectedSubtopicId === subtopicId;
          return (
            <button
              type="button"
              className={`test-maker-subtopic${active ? ' is-selected' : ''}`}
              data-subtopic-id={subtopicId}
              aria-pressed={active}
              onClick={() => onSelectSubtopic({ grade, topicId: topic.id, unitId, subtopicId })}
            >
              <strong>{title}</strong>
              <span>{summary}</span>
            </button>
          );
        }}
      />
    </div>
  );
}
