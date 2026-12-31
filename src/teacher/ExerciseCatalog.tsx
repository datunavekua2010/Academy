import { useMemo, useState } from 'react';
import { CURRICULUM, getGrade } from '../practice/curriculum';
import { CurriculumAccordion } from '../practice/components/CurriculumAccordion';
import { filterCatalog } from '../practice/catalogView';
import { hasTemplates, templateCount } from '../practice/generator';
import { topicSubtopics, type GradeId, type SubtopicRef } from '../practice/types';
import type { SubtopicProgress } from '../practice/store';
import { PracticeHostSlot, PracticeProvider, usePractice } from '../practice/PracticeProvider';
import type { SupabaseClient } from '@supabase/supabase-js';
import { useTeacherExercisesGate } from './teacherHours';

/** Teachers browse the catalog without student progress. */
const NO_PROGRESS: SubtopicProgress = {
  bestScore: 0,
  lastScore: null,
  attempts: 0,
  completed: false,
  correct: 0,
  incorrect: 0,
  lastAttemptAt: null,
};

/**
 * Full student exercise catalog for teachers.
 * Shows every grade (1–9), topic, unit and subtopic with its question-type count.
 * Playable exercises open the same practice session as for students; answers are not saved.
 */
export function ExerciseCatalog({ client = null }: { client?: SupabaseClient | null }) {
  const open = useTeacherExercisesGate(client);
  if (!open) {
    return (
      <section className="teacher-panel" aria-labelledby="teacher-catalog-heading">
        <div className="teacher-section-head">
          <div>
            <h2 id="teacher-catalog-heading">სავარჯიშოები ახლა დაკეტილია</h2>
            <p>სავარჯიშოები მასწავლებლისთვის ხელმისაწვდომია ყოველდღე 09:00-დან 14:30-მდე თბილისის დროით.</p>
            <p>სხვა გვერდები — მოსწავლეები, დავალებები, ტესტები, ჩანაწერები და პარამეტრები — მუშაობს როგორც ყოველთვის.</p>
          </div>
        </div>
      </section>
    );
  }
  return (
    <PracticeProvider studentId="" mode="guest" initialGrade={1}>
      <ExerciseCatalogView />
    </PracticeProvider>
  );
}

function ExerciseCatalogView() {
  const { session, startPractice } = usePractice();
  const [grade, setGrade] = useState<GradeId>(1);
  const [query, setQuery] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [openTopicId, setOpenTopicId] = useState<string | null>(null);

  const curriculum = getGrade(grade);
  const topics = useMemo(
    () =>
      filterCatalog(
        curriculum.topics,
        grade,
        query,
        onlyAvailable ? 'not-started' : 'all',
        () => NO_PROGRESS,
        hasTemplates,
        [],
      ),
    [curriculum, grade, query, onlyAvailable],
  );

  const gradeRows = CURRICULUM.map((item) => ({ grade: item.grade, roman: item.roman, label: item.label }));
  const topicNumbers = Object.fromEntries(curriculum.topics.map((topic, index) => [topic.id, index + 1]));
  const gradeSubtopics = curriculum.topics.flatMap((topic) =>
    topicSubtopics(topic).map((subtopic) => ({ grade, topicId: topic.id, subtopicId: subtopic.id })),
  );
  const gradeAvailable = gradeSubtopics.filter((ref) => hasTemplates(ref)).length;
  const visibleSubtopics = topics.reduce((sum, topic) => sum + topicSubtopics(topic).length, 0);
  const visibleAvailable = topics.reduce(
    (sum, topic) =>
      sum +
      topicSubtopics(topic).filter((subtopic) =>
        hasTemplates({ grade, topicId: topic.id, subtopicId: subtopic.id }),
      ).length,
    0,
  );

  if (session) {
    return (
      <section className="teacher-catalog teacher-catalog-session" aria-label="ვარჯიში">
        <PracticeHostSlot />
      </section>
    );
  }

  return (
    <section className="teacher-panel teacher-catalog" aria-labelledby="teacher-catalog-heading">
      <div className="teacher-section-head">
        <div>
          <h2 id="teacher-catalog-heading">სავარჯიშოები კლასების მიხედვით</h2>
          <p>სრული სავარჯიშო კატალოგი: ყველა კლასი, თემა, ნაწილი და ქვეთემა. გახსენით სავარჯიშო ისე, როგორც მოსწავლე — პასუხები არ ინახება.</p>
        </div>
        <span className="teacher-count">{gradeAvailable}/{gradeSubtopics.length}</span>
      </div>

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
            onClick={() => { setGrade(item.grade); setOpenTopicId(null); }}
            onKeyDown={(event) => {
              const index = gradeRows.findIndex((row) => row.grade === item.grade);
              const nextIndex = event.key === 'ArrowRight' ? (index + 1) % gradeRows.length
                : event.key === 'ArrowLeft' ? (index - 1 + gradeRows.length) % gradeRows.length
                : event.key === 'Home' ? 0 : event.key === 'End' ? gradeRows.length - 1 : -1;
              if (nextIndex < 0) return;
              event.preventDefault();
              const nextGrade = gradeRows[nextIndex].grade;
              event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-grade="${nextGrade}"]`)?.focus();
              setGrade(nextGrade); setOpenTopicId(null);
            }}
          >
            <span className="grade-tab-roman">{item.roman}</span>
            <span className="grade-tab-label">კლასი</span>
          </button>
        ))}
      </div>

      <div className="teacher-catalog-tools">
        <label className="teacher-catalog-search" htmlFor="teacher-catalog-search">
          <span>თემის ან ქვეთემის ძიება</span>
          <input id="teacher-catalog-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="მოძებნეთ თემა ან ქვეთემა" />
        </label>
        <div className="teacher-catalog-filters" role="group" aria-label="სავარჯიშოების გაფილტვრა">
          <button type="button" className="teacher-cancel" aria-pressed={!onlyAvailable} onClick={() => setOnlyAvailable(false)}>ყველა სავარჯიშო</button>
          <button type="button" className="teacher-cancel" aria-pressed={onlyAvailable} onClick={() => setOnlyAvailable(true)}>მხოლოდ ხელმისაწვდომი</button>
        </div>
        <p className="teacher-catalog-results" role="status">{curriculum.label} · {topics.length} თემა · {visibleSubtopics} ქვეთემა · {visibleAvailable} ხელმისაწვდომი</p>
      </div>

      {topics.length === 0 ? (
        <div className="teacher-catalog-empty">
          <p>ამ ძიებით სავარჯიშო ვერ მოიძებნა. სცადეთ სხვა სიტყვა ან ფილტრი.</p>
          <button type="button" className="teacher-cancel" onClick={() => { setQuery(''); setOnlyAvailable(false); }}>ფილტრების გასუფთავება</button>
        </div>
      ) : (
        <CurriculumAccordion
          topics={topics}
          topicNumbers={topicNumbers}
          openTopicId={openTopicId}
          onToggleTopic={(topicId) => setOpenTopicId((current) => (current === topicId ? null : topicId))}
          renderSubtopic={({ topic, subtopicId, title, summary, placeholderQuestion }) => {
            const ref: SubtopicRef = { grade, topicId: topic.id, subtopicId };
            const playable = hasTemplates(ref);
            const count = templateCount(ref);
            return (
              <article className={`teacher-exercise-row ${playable ? 'is-ready' : 'is-upcoming'}`}>
                <div className="teacher-exercise-head">
                  <h3>{title}</h3>
                  <span className={`teacher-exercise-pill ${playable ? 'is-ready' : 'is-upcoming'}`}>
                    {playable ? 'ხელმისაწვდომი' : 'მალე დაემატება'}
                  </span>
                </div>
                <p>{summary}</p>
                {!playable && placeholderQuestion && (
                  <p className="teacher-exercise-placeholder">{placeholderQuestion}</p>
                )}
                <p className="teacher-exercise-meta">
                  {playable ? `${count} ტიპის კითხვა` : 'კითხვები ჯერ არ არის დამატებული'}
                </p>
                {playable && (
                  <div className="teacher-exercise-foot">
                    <button
                      type="button"
                      className="btn btn-primary btn-small"
                      onClick={() => startPractice(ref)}
                    >
                      ვარჯიშის დაწყება <span aria-hidden="true">→</span>
                    </button>
                  </div>
                )}
              </article>
            );
          }}
        />
      )}
    </section>
  );
}
