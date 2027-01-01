import { useState } from 'react';
import { getGrade, usePractice, PracticeHostSlot } from '../../practice/PracticeProvider';
import type { GradeId } from '../../practice/types';
import { topicSubtopics } from '../../practice/types';
import { dueLabel, dueSortValue } from '../../practice/format';
import { assignmentStatus } from '../../practice/store';
import { PageIntro } from './PageIntro';
import { Link } from '../../router';
import { useStudentSession } from '../session';

/**
 * Homework is NOT a separate product.
 *
 * This page is a filtered view of the unified practice system: it shows only
 * the subtopics the academy assigned, and starting one opens the same
 * `PracticeSession` question runner, the same bank and the same scoring engine
 * as the practice page.
 */
export function Homework() {
  const { mode } = useStudentSession();
  const { grade: selectedGrade, assignments, attempts, startPractice, progressForAssignment, session, refreshAssignments } =
    usePractice();

  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState(false);
  const refresh = async () => { if (!refreshAssignments || refreshing) return; setRefreshing(true); setRefreshError(false); try { await refreshAssignments(); } catch { setRefreshError(true); } finally { setRefreshing(false); } };
  const byGrade = new Map<GradeId, typeof assignments>();
  for (const assignment of assignments) {
    if (assignment.ref.grade !== selectedGrade) continue;
    const list = byGrade.get(assignment.ref.grade) ?? [];
    list.push(assignment);
    byGrade.set(assignment.ref.grade, list);
  }

  const groups = [...byGrade.entries()]
    .sort(([a], [b]) => a - b)
    .map(([grade, list]) => {
      const curriculum = getGrade(grade);
      const items = list
        .map((assignment) => {
          const topic = curriculum.topics.find((item) => item.id === assignment.ref.topicId);
          const subtopic = topic
            ? topicSubtopics(topic).find((item) => item.id === assignment.ref.subtopicId)
            : undefined;
          const progress = progressForAssignment(assignment);
          return { assignment, topic, subtopic, progress, status: assignmentStatus(progress) };
        })
        .filter((item) => item.topic && item.subtopic && item.status !== 'completed')
        .sort((a, b) => dueSortValue(a.assignment.dueAt) - dueSortValue(b.assignment.dueAt));
      return { grade, curriculum, items };
    });

  const all = groups.flatMap((group) => group.items);
  const openCount = all.length;

  if (session) {
    return (
      <div className="student-page">
        <PracticeHostSlot />
      </div>
    );
  }

  return (
    <div className="student-page homework-page">
      <PageIntro
        eyebrow="გამოტოვებული დავალებები"
        title="შეუსრულებელი საშინაო დავალებები"
        description="აქ მხოლოდ ის მინიჭებული ქვეთემებია, რომლებზეც ჯერ არ გაქვს 100 ქულა აღებული. დასრულებული დავალებები ამ სიაში აღარ ჩანს."
      />

      <p><Link to="/student/homework" className="text-link">← Choose another grade</Link> · {getGrade(selectedGrade).label}</p>
      {all.length === 0 && <p>ამ კლასისთვის შეუსრულებელი დავალება არ არის — ყველაფერი შესრულებულია. <Link to="/student/practice">გახსენი სავარჯიშოები</Link></p>}
      {refreshAssignments && <><button type="button" className="btn btn-ghost" disabled={refreshing} onClick={() => void refresh()}>დავალებების განახლება</button><p>სია ავტომატურად არ ახლდება; განაახლე გაუქმებული დავალებების სანახავად. დაწყებული სესიის შედეგი შესაძლოა შენარჩუნდეს.</p>{refreshError && <p role="alert">სია ვერ განახლდა. სცადე ხელახლა.</p>}</>}
      <p className="demo-note">დავალებების შედეგები ბრაუზერში მოწმდება და სერვერის მიერ ჯერ არ არის დადასტურებული.</p>
      <div className="task-summary" role="status">
        <strong>
          {all.length}
        </strong>
        <span>
          {all.length === 0
            ? 'ყველა დავალება შესრულებულია.'
            : `${openCount} დავალება ჯერ არ არის დასრულებული.`}
        </span>
      </div>

      {groups.map(({ grade, curriculum, items }) => (
        <section className="homework-group" key={grade} aria-labelledby={`hw-grade-${grade}`}>
          <div className="section-label">
            <h2 id={`hw-grade-${grade}`}>{curriculum.label}</h2>
            <span>
              {items.length} დავალება
            </span>
          </div>

          <ul className="homework-list">
            {items.map(({ assignment, topic, subtopic, progress, status }) => {
              if (!topic || !subtopic) return null;
              return (
                <li
                  className={`homework-item tone-${topic.tone} ${status === 'completed' ? 'is-done' : ''}`}
                  key={assignment.id}
                >
                  <div className="homework-main">
                    <span className="homework-path">
                      {topic.emoji} {topic.title} <span aria-hidden="true">/</span> {subtopic.title}
                    </span>
                    {assignment.title && <strong>{assignment.title}</strong>}
                    {assignment.instructions && <p>{assignment.instructions}</p>}
                    <div className="homework-meta">
                      <span className={`status-pill ${status}`}>
                        {status === 'completed'
                          ? '✓ 100 ქულა · დაუდასტურებელი'
                          : status === 'in-progress'
                            ? 'მიმდინარე'
                            : 'დასაწყები'}
                      </span>
                      {assignment.questionCount && (
                        <span className="meta-chip">{assignment.questionCount} კითხვა</span>
                      )}
                      <span className="meta-chip">
                        {assignment.dueAt ? `ვადა: ${dueLabel(assignment)}` : dueLabel(assignment)}
                      </span>
                      <span className="meta-chip">მასწავლებელი: {assignment.assignedBy}</span>
                      {progress.bestScore > 0 && (
                        <span className="meta-chip">საუკეთესო ქულა: {progress.bestScore}</span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    className={`btn btn-small ${status === 'completed' ? 'btn-ghost' : 'btn-primary'}`}
                    onClick={() => startPractice(assignment.ref, assignment)}
                  >
                    {status === 'completed'
                      ? 'ხელახლა'
                      : status === 'in-progress'
                        ? 'გაგრძელება'
                        : 'დაწყება'}
                    <span aria-hidden="true">→</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <div className="homework-foot">
        <p>
          გჭირდება სხვა თემაზე ვარჯიში?{' '}
          <Link to="/student/practice">გახსენი სრული სავარჯიშო სისტემა</Link> — იგივე ბანკი,
          იგივე წესები.
        </p>
      </div>

      <p className="demo-note">
        {attempts.length > 0
          ? `${attempts.length} სესიის შედეგი ${mode === 'test' ? 'ამ მოწყობილობაზე' : 'ამ ანგარიშისთვის'}.`
          : 'ჯერ არც ერთი სესია არ დაგიწყია — აირჩიე დავალება და დაიწყე.'}
      </p>
    </div>
  );
}
