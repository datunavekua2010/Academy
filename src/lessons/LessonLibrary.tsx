import { useEffect, useState } from 'react';
import { Link, navigate } from '../router';
import { useStudentSession } from '../student/session';
import { topicsForGrade, getUnit } from './catalog';
import { LESSON_CONTENT, showDevLabels } from './content';
import { getLessonProgress, useLessonProgress, type ProgressMap } from './progress';
import { gradeFromLabel, gradeLibraryHref, lessonHref, ROMAN, unitHref } from './routes';
import type { GradeNumber, UnitEntry } from './types';

const GRADES: GradeNumber[] = [1, 2, 3, 4, 5, 6, 7, 8];

function unitCounts(unit: UnitEntry, progress: ProgressMap): { done: number; ready: number } {
  return {
    done: unit.lessons.filter((l) => !l.planned && getLessonProgress(progress, l.id)?.status === 'completed').length,
    ready: unit.lessons.filter((l) => !l.planned && LESSON_CONTENT[l.id] && LESSON_CONTENT[l.id].status !== 'placeholder').length,
  };
}

/** Library: pick a grade, browse Topic → Unit; lessons open from the unit page. */
export function LessonLibrary({ selectedGrade }: { selectedGrade?: GradeNumber }) {
  const { student } = useStudentSession();
  const [grade, setGrade] = useState<GradeNumber>(() => selectedGrade ?? gradeFromLabel(student?.grade));
  useEffect(() => { setGrade(selectedGrade ?? gradeFromLabel(student?.grade)); }, [selectedGrade, student?.grade]);
  const progress = useLessonProgress(!student);
  const topics = topicsForGrade(grade);
  // Only unfinished lessons from this grade belong in its shortcuts. The full
  // catalog stays grouped under the authored topic and unit below.
  const gradeLessons = topics.flatMap(topic => topic.units.flatMap(unit => unit.lessons)).filter(entry => !entry.planned && LESSON_CONTENT[entry.id] && LESSON_CONTENT[entry.id].status !== 'placeholder');
  const completedLessons = gradeLessons.filter(entry => getLessonProgress(progress, entry.id)?.status === 'completed');
  const started = gradeLessons.filter(entry => getLessonProgress(progress, entry.id)?.status === 'started');

  return (
    <section className="lib" aria-labelledby="lib-title">
      <div className="section-label">
        <h2 id="lib-title">ინტერაქტიული გაკვეთილები</h2>
        <span>კლასი → თემა → ბლოკი → გაკვეთილი</span>
      </div>

      <div className="lib-overview" aria-label={`${ROMAN[grade]} კლასის პროგრესი`}>
        <div className="lib-overview-stat"><strong>{topics.length}</strong><span>თემა</span></div>
        <div className="lib-overview-stat"><strong>{gradeLessons.length}</strong><span>ხელმისაწვდომი გაკვეთილი</span></div>
        <div className="lib-overview-stat"><strong>{completedLessons.length} / {gradeLessons.length}</strong><span>დასრულებული გაკვეთილი</span></div>
        {started[0] && <Link className="lib-overview-current" to={lessonHref(started[0].id)}><span><small>გააგრძელე სადაც შეჩერდი</small><strong>{started[0].title}</strong></span><span aria-hidden="true">→</span></Link>}
      </div>

      <div className="grade-tabs" role="group" aria-label="კლასის არჩევა">
        {GRADES.map((g) => (
          <button key={g} type="button" className={`grade-tab ${g === grade ? 'is-active' : ''}`} aria-pressed={g === grade} aria-label={`${ROMAN[g]} კლასი`} onClick={() => { setGrade(g); navigate(gradeLibraryHref(g)); }}>
            <span className="grade-tab-roman">{ROMAN[g]}</span>
            <span className="grade-tab-label">კლასი</span>
          </button>
        ))}
      </div>

      {grade === 8 && <div className="lib-plan-notice" role="note"><strong>VIII კლასის გაკვეთილები.</strong> ხელმისაწვდომია 80 გაკვეთილი. საშინაო ქვეთემების განაწილება საჭიროებს ეროვნული სასწავლო გეგმისა და ქვეთემებთან შესაბამისობის შემოწმებას; U14–U16 კითხვები და პასუხები შეფასებისთვის გამოყენებამდე შესამოწმებელია. დავალებები ავტომატურად არ ინიშნება.</div>}

      {started.length > 0 && (
        <section className="lib-ready" aria-label={`${ROMAN[grade]} კლასის დაწყებული გაკვეთილები`}>
          <p className="lib-ready-title">გააგრძელე {ROMAN[grade]} კლასის გაკვეთილები</p>
          {started.map((entry) => {
            const lesson = LESSON_CONTENT[entry.id];
            return (
              <Link key={entry.id} to={lessonHref(entry.id)} className="lib-ready-link">
                <span className="lib-ready-main">
                  <strong>{entry.title}</strong>
                  <small>{ROMAN[entry.grade]} კლასი · თემა {entry.topicNumber} · {entry.code}</small>
                </span>
                {showDevLabels() && lesson.status !== 'published' && <span className="lp-dev-chip" data-testid="dev-label">DEV · დროებითი შინაარსი</span>}
                <span className="lib-ready-cta">გაგრძელება →</span>
              </Link>
            );
          })}
        </section>
      )}

      <div className="lib-topics" aria-label={`${ROMAN[grade]} კლასის თემები`}>
        {topics.map((topic) => {
          const readyInTopic = topic.units.reduce((n, u) => n + unitCounts(u, progress).ready, 0);
          return (
            <details className="lib-topic" key={topic.id} open={grade === 8 || readyInTopic > 0}>
              <summary>
                <span className="lib-topic-num">თემა {topic.number}</span>
                <span className="lib-topic-title">{topic.title}</span>
                <span className="lib-topic-meta">{topic.units.length} ბლოკი</span>
              </summary>
              <ul className="lib-units">
                {topic.units.map((unit) => {
                  const { done, ready: r } = unitCounts(getUnit(unit.id) ?? unit, progress);
                  return (
                    <li key={unit.id}>
                      <Link to={unitHref(unit.id)} className="lib-unit">
                        <span className="lib-unit-code">{unit.code}</span>
                        <span className="lib-unit-title">{unit.title}</span>
                        <span className="lib-unit-meta">
                          {unit.lessons.every(lesson => lesson.planned) ? `${unit.lessons.length} დაგეგმილი გაკვეთილი` : r > 0 ? `${done} / ${r} დასრულებული` : `${unit.lessons.length} გაკვეთილი`}
                        </span>
                        <span className="lib-unit-go" aria-hidden="true">→</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </div>
    </section>
  );
}
