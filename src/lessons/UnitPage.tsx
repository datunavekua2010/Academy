import type { CSSProperties } from 'react';
import { Link } from '../router';
import { getUnit, topicsForGrade } from './catalog';
import { LESSON_CONTENT, showDevLabels } from './content';
import { getLessonProgress, useLessonProgress } from './progress';
import { lessonHref, unitHref, LESSONS_HOME, ROMAN, gradeLibraryHref } from './routes';

/** The five lessons of one unit. */
export function UnitPage({ unitId, preview = false }: { unitId: string; preview?: boolean }) {
  const unit = getUnit(unitId);
  const progress = useLessonProgress(preview);

  if (!unit) {
    return (
      <div className="student-page">
        <div className="notfound-card">
          <h1>ბლოკი ვერ მოიძებნა.</h1>
          <Link to={LESSONS_HOME} className="btn btn-primary" style={{ marginTop: 14 }}>
            გაკვეთილებზე დაბრუნება
          </Link>
        </div>
      </div>
    );
  }

  // Facts and the ring are derived from the catalog and this browser's progress,
  // so nothing here is an estimate presented as measured data.
  const readyLessons = unit.lessons.filter((lesson) => !lesson.planned && LESSON_CONTENT[lesson.id] && LESSON_CONTENT[lesson.id].status !== 'placeholder');
  const doneCount = readyLessons.filter((lesson) => getLessonProgress(progress, lesson.id)?.status === 'completed').length;
  const resumeLesson = readyLessons.find((lesson) => getLessonProgress(progress, lesson.id)?.status === 'started');
  const donePct = readyLessons.length ? Math.round((doneCount / readyLessons.length) * 100) : 0;
  const topicUnits = topicsForGrade(unit.grade).find((topic) => topic.number === unit.topicNumber)?.units ?? [];
  const position = topicUnits.findIndex((item) => item.id === unit.id);
  const previous = position > 0 ? topicUnits[position - 1] : undefined;
  const next = position >= 0 ? topicUnits[position + 1] : undefined;

  return (
    <div className="student-page lib-unit-page">
      <div className="page-intro">
        <Link to={gradeLibraryHref(unit.grade)} className="back-link">
          <span aria-hidden="true">←</span> ჩემი გაკვეთილები
        </Link>
        <span className="eyebrow">
          <span className="eyebrow-dot" /> {ROMAN[unit.grade]} კლასი · თემა {unit.topicNumber}
        </span>
        <h1>
          {unit.code}. {unit.title}
        </h1>
        <p className="lead">{unit.topicTitle}</p>
        <div className="unit-facts">
          <span className="unit-fact"><strong>{unit.lessons.length}</strong> გაკვეთილი</span>
          <span className="unit-fact"><strong>{readyLessons.length}</strong> მზადაა</span>
          <span className="unit-fact"><strong>{doneCount}</strong> დასრულებული</span>
          <span
            className="unit-ring"
            style={{ '--unit-done': `${donePct * 3.6}deg` } as CSSProperties}
            role="img"
            aria-label={`ბლოკის პროგრესი ${donePct}%`}
          >
            <span>{donePct}%</span>
          </span>
        </div>
      </div>

      {unit.grade === 8 && <div className="lib-plan-notice" role="note">გაკვეთილების ხელმისაწვდომობა ქვემოთაა მითითებული. მითითებული საშინაო ქვეთემები წინასწარია და ეროვნული სასწავლო გეგმის, თემებთან შესაბამისობისა და U14–U16 კითხვებისა და პასუხების შემოწმებას საჭიროებს; ისინი ავტომატურად არ ინიშნება.</div>}
      {resumeLesson && (
        <Link to={lessonHref(resumeLesson.id)} className="resume-card">
          <span className="resume-text">
            <span className="resume-kicker">გააგრძელე სადაც შეჩერდი</span>
            <strong>{resumeLesson.title}</strong>
            <small>{resumeLesson.code} · {ROMAN[unit.grade]} კლასი</small>
          </span>
          <span className="resume-go" aria-hidden="true">→</span>
        </Link>
      )}

      <ol className="unit-lessons">
        {unit.lessons.map((lesson) => {
          const content = lesson.planned ? undefined : LESSON_CONTENT[lesson.id];
          const status = getLessonProgress(progress, lesson.id)?.status;
          return (
            <li key={lesson.id} className={`unit-lesson ${content ? 'is-ready' : 'is-soon'}`}>
              <span className="unit-lesson-num" aria-hidden="true">{lesson.number}</span>
              <div className="unit-lesson-main">
                <span className="unit-lesson-code">{lesson.sequenceNumber ? `გაკვეთილი ${lesson.sequenceNumber} · ` : ''}{lesson.code}</span>
                <h2>{lesson.title}</h2>
                {lesson.homeworkRefs && <p className="unit-lesson-plan">დაგეგმილი საშინაო ქვეთემები: {lesson.homeworkRefs?.map(ref => `${ref.code} — ${ref.title}`).join('; ')}.</p>}
                {content && showDevLabels() && content.status !== 'published' && (
                  <span className="lp-dev-chip" data-testid="dev-label">DEV · დროებითი შინაარსი</span>
                )}
              </div>
              {content ? (
                <Link to={lessonHref(lesson.id)} className="btn btn-primary btn-small">
                  {status === 'completed' ? 'გამეორება' : status === 'started' ? 'გაგრძელება' : 'დაწყება'}
                </Link>
              ) : (
                <span className="unit-lesson-soon">{lesson.planned ? 'დაგეგმილია' : 'მალე'}</span>
              )}
              {content && status === 'completed' && <span className="unit-lesson-done">✓ დასრულებული</span>}
            </li>
          );
        })}
      </ol>

      {(previous || next) && <nav className="unit-pager" aria-label="ბლოკების ნავიგაცია">
        {previous ? (
          <Link to={unitHref(previous.id)} className="unit-pager-link is-previous">
            <small>← წინა ბლოკი</small>
            <strong>{previous.code}. {previous.title}</strong>
          </Link>
        ) : <span />}
        {next ? (
          <Link to={unitHref(next.id)} className="unit-pager-link is-next">
            <small>შემდეგი ბლოკი →</small>
            <strong>{next.code}. {next.title}</strong>
          </Link>
        ) : <span />}
      </nav>}
    </div>
  );
}
