import { useMemo, useState } from 'react';
import { CURRICULUM, getGrade, usePractice, PracticeHostSlot } from '../../practice/PracticeProvider';
import { ScoringRules } from '../../practice/components/ScoringRules';
import { SubtopicRow } from '../../practice/components/SubtopicRow';
import { CurriculumAccordion } from '../../practice/components/CurriculumAccordion';
import { dueLabel, dueSortValue, romanGrade } from '../../practice/format';
import { assignmentStatus } from '../../practice/store';
import { topicSubtopics, type GradeId } from '../../practice/types';
import { PageIntro } from './PageIntro';
import { Link } from '../../router';
import { useStudentSession } from '../session';
import { filterCatalog, type CatalogFilter } from '../../practice/catalogView';
import { LessonAccessPanel } from '../LessonAccessPanel';

/**
 * The unified practice system.
 *
 * This one page plays both roles the brief describes: it lists the work the
 * academy assigned (homework) and lets the student keep practising any
 * grade → topic → subtopic. Both entry points start the same engine from the
 * same question bank.
 */
export function Practice({onGradeChange}: {onGradeChange?: (grade: GradeId) => void} = {}) {
  const { mode } = useStudentSession();
  const {
    preview,
    grade,
    setGrade,
    assignments,
    attempts,
    session,
    startPractice,
    progressFor,
    progressForAssignment,
    templateCountFor,
    isPlayable,
    stats,
    overall,
    canFreePractice,
    accessError,
  } = usePractice();

  // Accordion: which primary topic is expanded (one at a time).
  const [openTopicId, setOpenTopicId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CatalogFilter>('all');

  // Derive everything from attempts so nothing can drift out of sync.
  const assignmentsForGrade = useMemo(
    () => assignments.filter((assignment) => assignment.ref.grade === grade),
    [assignments, grade],
  );

  const open = assignmentsForGrade
    .map((assignment) => ({ assignment, status: assignmentStatus(progressForAssignment(assignment)) }))
    .filter((item) => item.status !== 'completed')
    .sort((a, b) => dueSortValue(a.assignment.dueAt) - dueSortValue(b.assignment.dueAt));

  const curriculum = getGrade(grade);
  const visibleTopics = session ? [] : filterCatalog(curriculum.topics, grade, query, filter, progressFor, isPlayable, assignmentsForGrade);
  const topicNumbers = Object.fromEntries(curriculum.topics.map((topic, index) => [topic.id, index + 1]));
  const matchingSubtopics = visibleTopics.reduce((sum, topic) => sum + topicSubtopics(topic).length, 0);
  const filters: Array<{ value: CatalogFilter; label: string }> = [
    { value: 'all', label: 'ყველა' }, { value: 'not-started', label: 'დასაწყები' },
    { value: 'in-progress', label: 'მიმდინარე' }, { value: 'completed', label: 'დასრულებული' },
    { value: 'homework', label: 'დავალებები' },
  ];
  const gradeRows = CURRICULUM.map((item) => ({
    grade: item.grade,
    roman: item.roman,
    label: item.label,
  }));

  if (session) {
    return (
      <div className="student-page">
        <PracticeHostSlot />
      </div>
    );
  }

  return (
    <div className="student-page practice-page" data-grade-band={grade <= 3 ? 'young' : 'older'}>
      <PageIntro
        eyebrow="ვარჯიში"
        title="ისწავლე და ივარჯიშე"
        description="ერთი სისტემა, ერთი ბანკი და ერთი შეფასება. აირჩიე კლასი, თემა და ქვეთემა — ან დაიწყე მასწავლებლის მიერ მინიჭებული საშინაო დავალებიდან."
      >
        {!preview && <div className="practice-summary">
          <div className="summary-stat">
            <strong>{overall.completed}</strong>
            <span>დასრულებული დავალება</span>
          </div>
          <div className="summary-stat">
            <strong>{overall.percent}%</strong>
            <span>საშინაო პროგრესი</span>
          </div>
          <div className="summary-stat">
            <strong>{stats.correct}</strong>
            <span>სწორი პასუხი</span>
          </div>
          <div className="summary-stat">
            <strong>{stats.attempts}</strong>
            <span>სესია</span>
          </div>
        </div>}
      </PageIntro>

      {grade === 1 && <p><Link className="btn btn-ghost" to="/student/diagnostic/grade-1">პირველი კლასის საწყისი შეფასება →</Link></p>}
      {grade === 2 && <p><Link className="btn btn-ghost" to="/student/diagnostic/grade-2">მეორე კლასის საწყისი შეფასება →</Link></p>}
      {grade === 3 && <p><Link className="btn btn-ghost" to="/student/diagnostic/grade-3">მესამე კლასის საწყისი შეფასება →</Link></p>}
      {grade === 4 && <p><Link className="btn btn-ghost" to="/student/diagnostic/grade-4">მეოთხე კლასის საწყისი შეფასება →</Link></p>}
      {preview && <p className="guest-preview-note">სტუმრად ხარ: სავარჯიშოების გაკეთება შეგიძლია — პასუხები ანგარიშზე არ შეინახება.</p>}
      {!preview && <section className="assignments-panel" aria-labelledby="assigned-heading">
        <div className="section-label" style={{ marginTop: 0 }}>
          <h2 id="assigned-heading">📌 მასწავლებლის მიერ მინიჭებული</h2>
          <span>{grade} კლასი · {open.length} აქტიური</span>
        </div>

        {open.length === 0 ? (
          <div className="empty-state">
            <span aria-hidden="true">✅</span>
            <p>{assignmentsForGrade.length === 0 ? 'ამ კლასისთვის დავალება არ არის.' : 'ამ კლასის ყველა დავალება დასრულებულია. შეგიძლია თავისუფლად ივარჯიშო.'}</p>
          </div>
        ) : (
          <ul className="assignment-list">
            {open.map(({ assignment, status }) => {
              const topic = curriculum.topics.find((item) => item.id === assignment.ref.topicId);
              const subtopic = topic
                ? topicSubtopics(topic).find((item) => item.id === assignment.ref.subtopicId)
                : undefined;
              if (!topic || !subtopic) return null;
              const progress = progressForAssignment(assignment);
              return (
                <li key={assignment.id} className="assignment-item">
                  <div className="assignment-body">
                    <span className="assignment-topic">
                      {topic.emoji} {topic.title} <span aria-hidden="true">→</span> {subtopic.title}
                    </span>
                    <span className="assignment-due">
                      {assignment.dueAt ? `ვადა: ${dueLabel(assignment)}` : dueLabel(assignment)} ·{' '}
                      {status === 'in-progress' ? 'დაწყებულია' : 'ჯერ არ დაწყებულა'}
                      {progress.bestScore > 0 ? ` · საუკეთესო ${progress.bestScore}` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-small"
                    onClick={() => startPractice(assignment.ref, assignment)}
                  >
                    {status === 'in-progress' ? 'გაგრძელება' : 'დაწყება'} <span aria-hidden="true">→</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>}

      {!preview && <LessonAccessPanel />}

      <section className="grade-panel" aria-labelledby="curriculum-heading">
        <div className="section-label">
          <h2 id="curriculum-heading">კლასი, თემა, ქვეთემა</h2>
          <span>აირჩიე კლასი და თემა</span>
        </div>
        {mode === 'connected' && !canFreePractice && <p className="teacher-notice" role="status">{accessError ? 'გეგმის მდგომარეობა ვერ დადასტურდა. ' : ''}თავისუფალი ვარჯიში მიუწვდომელია. ივარჯიშე გაკვეთილზე ან აირჩიე გეგმა; საშინაო დავალება ყოველთვის ხელმისაწვდომია.</p>}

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
              onClick={() => { setGrade(item.grade); onGradeChange?.(item.grade); }}
              onKeyDown={(event) => {
                const index = gradeRows.findIndex(row => row.grade === item.grade);
                const nextIndex = event.key === 'ArrowRight' ? (index + 1) % gradeRows.length
                  : event.key === 'ArrowLeft' ? (index - 1 + gradeRows.length) % gradeRows.length
                  : event.key === 'Home' ? 0 : event.key === 'End' ? gradeRows.length - 1 : -1;
                if (nextIndex < 0) return;
                event.preventDefault();
                const nextGrade = gradeRows[nextIndex].grade;
                event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-grade="${nextGrade}"]`)?.focus();
                setGrade(nextGrade); onGradeChange?.(nextGrade);
              }}
            >
              <span className="grade-tab-roman">{item.roman}</span>
              <span className="grade-tab-label">კლასი</span>
            </button>
          ))}
        </div>

        <div className="catalog-tools">
          <label className="catalog-search" htmlFor="catalog-search-input">
            <span>თემის ან ქვეთემის ძიება</span>
            <input id="catalog-search-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="მოძებნე თემა" />
          </label>
          <div className="catalog-filters" role="group" aria-label="ქვეთემების გაფილტვრა">
            {filters.map(item => <button type="button" key={item.value} className="catalog-filter" aria-pressed={filter === item.value} onClick={() => setFilter(item.value)}>{item.label}</button>)}
          </div>
          <p className="catalog-results" role="status">{visibleTopics.length} თემა · {matchingSubtopics} ქვეთემა</p>
        </div>
        {visibleTopics.length === 0 ? <div className="catalog-empty"><p>ამ ძიებით თემა ვერ მოიძებნა. სცადე სხვა სიტყვა ან ფილტრი.</p><button type="button" className="btn btn-ghost" onClick={() => { setQuery(''); setFilter('all'); }}>ფილტრების გასუფთავება</button></div> : <CurriculumAccordion
          topics={visibleTopics}
          topicNumbers={topicNumbers}
          openTopicId={openTopicId}
          onToggleTopic={(topicId) =>
            setOpenTopicId((current) => (current === topicId ? null : topicId))
          }
          renderSubtopic={({ topic, subtopicId, title, summary, placeholderQuestion }) => {
            const ref = { grade, topicId: topic.id, subtopicId };
            const assignment = assignmentsForGrade.find(
              (item) =>
                item.ref.topicId === topic.id && item.ref.subtopicId === subtopicId,
            );
            return (
              <SubtopicRow
                topic={topic}
                subtopic={{ id: subtopicId, title, summary }}
                progress={progressFor(ref)}
                assignment={assignment}
                questionPlaceholder={placeholderQuestion}
                questionCount={templateCountFor(ref)}
                playable={isPlayable(ref)}
                locked={mode === 'connected' && !canFreePractice}
                onStart={() => startPractice(ref, assignment ?? null)}
              />
            );
          }}
        />}
      </section>

      {!preview && <ScoringRules />}

      {!preview && <p className="demo-note">
        {mode === 'test' ? 'ადგილობრივი მონაცემები' : 'ანგარიშის მონაცემები'}: კლასი {romanGrade(grade)} · {curriculum.topics.length} თემა ·{' '}
        {attempts.length} შენახული სესია. ვარჯიშის შედეგები მოწმდება ბრაუზერში.
      </p>}
    </div>
  );
}
