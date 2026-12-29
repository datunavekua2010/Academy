import { Link } from '../router';
import { getUnit } from './catalog';
import { LESSON_CONTENT, showDevLabels } from './content';
import { getLessonProgress, useLessonProgress } from './progress';
import { lessonHref, LESSONS_HOME, ROMAN, gradeLibraryHref } from './routes';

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

  return (
    <div className="student-page lib-unit-page" data-grade={unit.grade}>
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
      </div>

      {unit.grade === 8 && <div className="lib-plan-notice" role="note">გაკვეთილების ხელმისაწვდომობა ქვემოთაა მითითებული. მითითებული საშინაო ქვეთემები წინასწარია და ეროვნული სასწავლო გეგმის, თემებთან შესაბამისობისა და U14–U16 კითხვებისა და პასუხების შემოწმებას საჭიროებს; ისინი ავტომატურად არ ინიშნება.</div>}
      {unit.grade === 9 && <div className="lib-plan-notice" role="note">IX კლასის სასწავლო გეგმის ყველა ქვეთემა წარმოდგენილია. თემების 1 და 2 გაკვეთილები ინტერაქტიულია, დანარჩენი მზადდება. საშინაო დავალებები ავტომატურად არ ინიშნება.</div>}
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
    </div>
  );
}
