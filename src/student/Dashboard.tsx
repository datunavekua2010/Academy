import { Link } from '../router';
import { usePractice } from '../practice/PracticeProvider';
import { useStudentSession } from './session';
import { getGrade } from '../practice/curriculum';
import { assignmentStatus, overallStats, progressForAssignment as getAssignmentProgress } from '../practice/store';
import { dueLabel, romanGrade } from '../practice/format';
import { nextExistingActivity } from '../learning-path/nextAction';
import { topicsForGrade } from '../lessons/catalog';
import { getLessonProgress, useLessonProgress } from '../lessons/progress';
import { gradeFromLabel, gradeLibraryHref, lessonHref } from '../lessons/routes';
import type { Assignment } from '../practice/store';

const WEEKDAYS = ['კვი', 'ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ'];

function localDayKey(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function assignmentTitle(assignment: Assignment): string {
  if (assignment.title?.trim()) return assignment.title;
  const topic = getGrade(assignment.ref.grade).topics.find((item) => item.id === assignment.ref.topicId);
  const subtopic = topic?.units.flatMap((unit) => unit.subtopics).find((item) => item.id === assignment.ref.subtopicId);
  return subtopic?.title ?? topic?.title ?? 'საშინაო დავალება';
}

export function Dashboard() {
  const { student, mode } = useStudentSession();
  const { grade, attempts, assignments, session } = usePractice();
  const lessonProgress = useLessonProgress(!student);
  const curriculum = getGrade(grade);
  const overall = overallStats(attempts, assignments);
  const lessonGrade = gradeFromLabel(student?.grade);
  const lessonTopics = topicsForGrade(lessonGrade).filter((topic) => topic.units.some((unit) => unit.lessons.some((lesson) => !lesson.planned)));
  const recentLessons = lessonTopics.slice(0, 3).map((topic) => {
    const lessons = topic.units.flatMap((unit) => unit.lessons).filter((lesson) => !lesson.planned);
    const completed = lessons.filter((lesson) => getLessonProgress(lessonProgress, lesson.id)?.status === 'completed').length;
    const started = lessons.some((lesson) => getLessonProgress(lessonProgress, lesson.id)?.status === 'started');
    return { topic, lessons, completed, started };
  });
  const nextLesson = lessonTopics.flatMap((topic) => topic.units.flatMap((unit) => unit.lessons))
    .find((lesson) => !lesson.planned && getLessonProgress(lessonProgress, lesson.id)?.status === 'started');
  const assignmentProgress = (assignment: Assignment) => getAssignmentProgress(attempts, assignment);
  const next = nextExistingActivity(session, assignments, assignmentProgress);
  const continueHref = next.kind === 'session' ? '/student/practice'
    : next.kind === 'assignment' ? `/student/homework/grade/${next.assignment.ref.grade}`
    : nextLesson ? lessonHref(nextLesson.id) : gradeLibraryHref(lessonGrade);
  const continueLabel = next.kind === 'session' ? 'გააგრძელე ვარჯიში'
    : next.kind === 'assignment' ? 'გახსენი დავალება'
    : nextLesson ? 'გააგრძელე გაკვეთილი' : 'ნახე სასწავლო გეგმა';

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const key = localDayKey(date.toISOString());
    const count = attempts.filter((attempt) => localDayKey(attempt.finishedAt) === key).length;
    return { label: WEEKDAYS[date.getDay()], date, count };
  });
  const taskItems = assignments.map((assignment) => ({
    assignment,
    status: assignmentStatus(assignmentProgress(assignment)),
    progress: assignmentProgress(assignment),
  })).sort((a, b) => {
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    if (a.status === 'completed' && b.status === 'completed') {
      return (b.progress.lastAttemptAt ?? '').localeCompare(a.progress.lastAttemptAt ?? '');
    }
    const aDue = Date.parse(a.assignment.dueAt), bDue = Date.parse(b.assignment.dueAt);
    return (Number.isFinite(aDue) ? aDue : Infinity) - (Number.isFinite(bDue) ? bDue : Infinity);
  }).slice(0, 5);

  return (
    <div className="student-container student-dashboard dash-workspace">
      <section className="dash-welcome-card">
        <div className="dash-welcome-copy">
          <p className="dash-overline">შენი სასწავლო სივრცე</p>
          <h1>გამარჯობა, {student?.firstName ?? 'მოსწავლე'}!</h1>
          <p>გააგრძელე სწავლა იქ, სადაც გაჩერდი, ან აირჩიე ახალი გაკვეთილი.</p>
          <Link to={continueHref} className="btn btn-primary">{continueLabel}<span aria-hidden="true"> →</span></Link>
        </div>
        <div className="dash-welcome-grade">
          <span>შენი კლასი</span>
          <strong>{student?.grade || `${romanGrade(grade)} კლასი`}</strong>
          <span className="dash-current-topic">{next.kind === 'assignment' ? assignmentTitle(next.assignment) : nextLesson?.title ?? curriculum.label}</span>
        </div>
      </section>

      <div className="dash-workspace-grid">
        <div className="dash-workspace-main">
          <section className="dash-section" aria-labelledby="dash-learning-heading">
            <div className="dash-section-heading">
              <div><p className="dash-overline">შენი პროგრამა</p><h2 id="dash-learning-heading">ჩემი სწავლა</h2></div>
              <Link to={gradeLibraryHref(lessonGrade)}>ყველა გაკვეთილი <span aria-hidden="true">→</span></Link>
            </div>
            {recentLessons.length ? (
              <div className="dash-learning-grid">
                {recentLessons.map(({ topic, lessons, completed, started }, index) => {
                  const touched = lessons.filter((lesson) => getLessonProgress(lessonProgress, lesson.id));
                  const percent = lessons.length ? Math.round(completed / lessons.length * 100) : 0;
                  return (
                    <article className="student-card dash-learning-card" key={topic.id}>
                      <span className={`dash-learning-mark tone-${['blue', 'teal', 'yellow'][index]}`} aria-hidden="true">{String(topic.number).padStart(2, '0')}</span>
                      <p className="dash-learning-grade">{romanGrade(lessonGrade)} კლასი · თემა {topic.number}</p>
                      <h3>{topic.title}</h3>
                      <p>{topic.units[0]?.title ?? 'გაკვეთილები და სავარჯიშოები'}</p>
                      {touched.length > 0 && <>
                        <div className="dash-progress-row"><span>{completed} / {lessons.length} დასრულებული გაკვეთილი</span><strong>{percent}%</strong></div>
                        <div className="dash-progress-track" role="progressbar" aria-label={`${topic.title} — დასრულებული გაკვეთილები`} aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={completed}><span style={{ width: `${percent}%` }} /></div>
                      </>}
                      {started && <span className="dash-status-note">დაწყებული გაკვეთილია</span>}
                      <Link to={started ? lessonHref(lessons.find((lesson) => getLessonProgress(lessonProgress, lesson.id)?.status === 'started')!.id) : gradeLibraryHref(lessonGrade)} className="dash-card-link">{started ? 'გაკვეთილის გაგრძელება' : 'სასწავლო პროგრამის ნახვა'} <span aria-hidden="true">→</span></Link>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="student-card dash-empty-learning"><p>ამ კლასისთვის სასწავლო თემა ვერ მოიძებნა.</p><Link to="/student/lessons" className="btn btn-ghost btn-small">გაკვეთილების ნახვა</Link></div>
            )}
          </section>

          <section className="dash-section dash-feature-section">
            <div className="dash-section-heading"><div><p className="dash-overline">შენი შემდეგი ნაბიჯი</p><h2>სასწავლო რესურსები</h2></div></div>
            <article className="student-card dash-path-card">
              <span className="dash-path-icon" aria-hidden="true">↗</span>
              <div><h3>{curriculum.label} · {curriculum.topics.length} თემა</h3><p>დაათვალიერე გაკვეთილები თემებისა და ბლოკების მიხედვით. შენი პროგრესი გაკვეთილების გვერდზე ინახება.</p></div>
              <Link to={gradeLibraryHref(lessonGrade)} className="btn btn-ghost btn-small">სასწავლო გზის ნახვა</Link>
            </article>
          </section>
        </div>

        <aside className="dash-workspace-side" aria-label="სასწავლო შეჯამება">
          <section className="student-card dash-week-card" aria-labelledby="dash-week-heading">
            <div className="dash-section-heading"><div><p className="dash-overline">ბოლო შვიდი დღე</p><h2 id="dash-week-heading">აქტივობა</h2></div></div>
            <div className="dash-week-days" aria-label="ბოლო შვიდი დღის დასრულებული სესიები">
              {weekDays.map((day) => <div key={day.label} className={`dash-week-day ${day.count > 0 ? 'has-activity' : ''}`} aria-label={`${day.label}: ${day.count > 0 ? `${day.count} სესია` : 'აქტივობა არ დაფიქსირებულა'}`}>
                <span>{day.label}</span><i aria-hidden="true">{day.count > 0 ? day.count : '·'}</i>
              </div>)}
            </div>
            <p className="dash-muted">აღრიცხულია შენახული სესიები და არა ყოველდღიური დასწრება.</p>
          </section>

          <section className="student-card dash-tasks-card" aria-labelledby="dash-tasks-heading">
            <div className="dash-section-heading"><div><p className="dash-overline">დავალებები</p><h2 id="dash-tasks-heading">ბოლო დავალებები</h2></div><Link to="/student/homework">ყველა</Link></div>
            {taskItems.length === 0 ? <p className="dash-muted">ჯერ დავალებები არ არის მინიჭებული.</p> : <ul className="dash-task-list">
              {taskItems.map(({ assignment, status, progress }) => {
                const href = `/student/homework/grade/${assignment.ref.grade}`;
                const statusLabel = status === 'completed' ? 'დასრულებულია' : status === 'in-progress' ? 'მიმდინარე' : 'ჯერ არ დაწყებულა';
                const deadline = assignment.dueAt && Number.isFinite(Date.parse(assignment.dueAt)) ? dueLabel(assignment) : null;
                return <li key={assignment.id}>
                  <span className={`dash-task-icon ${status === 'completed' ? 'is-done' : ''}`} aria-hidden="true">{status === 'completed' ? '✓' : '↗'}</span>
                  <div className="dash-task-copy"><Link to={href}>{assignmentTitle(assignment)}</Link><span>{statusLabel}{deadline ? ` · ვადა: ${deadline}` : ''}{progress.bestScore > 0 ? ` · ${progress.bestScore} ქულა` : ''}</span></div>
                  <Link to={href} className="dash-task-open" aria-label={`გახსნა: ${assignmentTitle(assignment)}`}>→</Link>
                </li>;
              })}
            </ul>}
          </section>

          <section className="student-card dash-summary-card" aria-labelledby="dash-summary-heading">
            <p className="dash-overline">შენი შედეგები</p><h2 id="dash-summary-heading">აქტივობის შეჯამება</h2>
            <dl>
              <div><dt>სესიები</dt><dd>{overall.attempts}</dd></div>
              <div><dt>სწორი პასუხები</dt><dd>{overall.correct}</dd></div>
              {assignments.length > 0 && <div><dt>დასრულებული დავალებები</dt><dd>{overall.completed} / {assignments.length}</dd></div>}
            </dl>
            <Link to="/student/progress" className="dash-card-link">დეტალური პროგრესი <span aria-hidden="true">→</span></Link>
          </section>
        </aside>
      </div>

      <p className="demo-note dashboard-note">{mode === 'test' ? 'შედეგები ინახება მხოლოდ ამ მოწყობილობაზე.' : 'ვარჯიშის შედეგები ანგარიშთან სინქრონდება.'}</p>
    </div>
  );
}
