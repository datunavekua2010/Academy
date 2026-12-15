import { useMemo, useState } from 'react';
import { usePractice } from '../practice/PracticeProvider';
import { overallStats } from '../practice/store';
import { useStudentSession } from './session';
import { Link } from '../router';
import { CURRICULUM } from '../practice/curriculum';

const weekdays = ['ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ', 'კვ'];

export function Dashboard() {
  const { student, mode } = useStudentSession();
  const { grade, setGrade, attempts, assignments } = usePractice();
  const [query, setQuery] = useState('');
  const [displayGrade, setDisplayGrade] = useState(grade);
  const stats = overallStats(attempts, assignments);
  const selectedCurriculum = CURRICULUM.find((item) => item.grade === displayGrade) ?? CURRICULUM[0];
  const courses = useMemo(() => selectedCurriculum.topics.map((topic) => {
    const subtopics = topic.units.flatMap((unit) => unit.subtopics);
    return { id: topic.id, title: topic.title, subtitle: `${subtopics.length} ქვეთემა`, art: topic.emoji, subtopics };
  }).filter((course) => `${course.title} ${course.subtitle} ${course.subtopics.map((item) => item.title).join(' ')}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())), [selectedCurriculum, query]);
  const grades = CURRICULUM;
  const date = new Date();
  const today = date.getDate();
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 3);

  return <div className="student-container student-dashboard">
    <div className="dashboard-topbar">
      <label className="dashboard-search"><span aria-hidden="true">⌕</span><input aria-label="ძებნა გაკვეთილებში" placeholder="მოძებნე თემა ან გაკვეთილი" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <Link to="/student/profile" className="dashboard-avatar" aria-label="პროფილი">{student?.initials || 'მ'}</Link>
    </div>
    <div className="dashboard-columns">
      <div className="dashboard-main-column">
        <header className="dash-welcome"><div><h1>გამარჯობა, {student?.firstName ?? 'მოსწავლე'}!</h1><p>კეთილი იყოს შენი დაბრუნება — დღეს ახალი ცოდნა გელოდება.</p></div><span className="dash-rocket" aria-hidden="true">🚀</span></header>
        <section className="dash-courses" aria-labelledby="courses-title"><div className="dashboard-heading-row"><h2 id="courses-title">ჩემი კურსები</h2><Link to={`/student/lessons/grade/${displayGrade}`}>ყველა გაკვეთილი →</Link></div><div className="dashboard-grade-picker" role="group" aria-label="აირჩიე კლასი">{grades.map((item) => <button type="button" key={item.grade} aria-pressed={displayGrade === item.grade} onClick={() => { setDisplayGrade(item.grade); setGrade(item.grade); }}>{item.roman}</button>)}</div><p className="dashboard-grade-caption">{selectedCurriculum.label} · {courses.length} თემა</p><div className="dash-course-grid">{courses.map((course) => <article key={course.id} className="dash-course-card"><Link to={`/student/lessons/grade/${displayGrade}`} className="dash-course-link"><span className="dash-course-art" aria-hidden="true">{course.art}</span><strong>{course.title}</strong><small>{course.subtitle}</small></Link><details className="dash-course-subtopics"><summary>ქვეთემების ნახვა <span aria-hidden="true">⌄</span></summary><ul>{course.subtopics.map((subtopic) => <li key={subtopic.id}>{subtopic.title}</li>)}</ul></details></article>)}</div>{courses.length === 0 && <p className="dashboard-empty">ამ ძიებით თემა ან ქვეთემა ვერ მოიძებნა.</p>}</section>
        <section className="dash-resources"><div className="dashboard-heading-row"><h2>შენთვის სასარგებლო</h2><Link to="/student/path">სასწავლო გზა →</Link></div><div className="dash-resource-grid"><Link to="/student/lessons" className="dash-resource-card"><span aria-hidden="true">📐</span><strong>გაკვეთილები</strong><small>თემები ნაბიჯ-ნაბიჯ</small></Link><Link to="/student/practice" className="dash-resource-card"><span aria-hidden="true">🧩</span><strong>ივარჯიშე</strong><small>შეამოწმე შენი ცოდნა</small></Link><Link to="/student/achievements" className="dash-resource-card"><span aria-hidden="true">🏅</span><strong>მიღწევები</strong><small>ნახე შენი წინსვლა</small></Link></div></section>
        <p className="demo-note dashboard-note">{mode === 'test' ? 'შედეგები ინახება მხოლოდ ამ მოწყობილობაზე.' : 'გაკვეთილების პროგრესი ამ მოწყობილობაზე რჩება.'}</p>
      </div>
      <aside className="dashboard-right-column" aria-label="სწავლის მიმოხილვა">
        <section className="dash-weekly"><h2>კვირის პროგრესი</h2><div className="dash-week-days">{weekdays.map((day, index) => { const d = new Date(start); d.setDate(start.getDate() + index); return <div key={day} className={d.getDate() === today ? 'today' : index < 3 ? 'has-progress' : ''}><small>{day}</small><strong>{d.getDate()}</strong></div>; })}</div><small className="dash-week-caption">{stats.attempts ? `${stats.attempts} ვარჯიშის სესია` : 'დაიწყე პირველი ვარჯიში ამ კვირაში'}</small></section>
        <section className="dash-recent"><div className="dashboard-heading-row"><h2>ბოლო აქტივობა</h2><Link to="/student/progress">ყველა →</Link></div>{[{ icon: '🔥', title: 'გააგრძელე შენი სასწავლო გზა', tag: 'გაკვეთილი' }, { icon: '📝', title: 'შეამოწმე ცოდნა სავარჯიშოებით', tag: 'ვარჯიში' }, { icon: '✓', title: stats.completed ? `${stats.completed} დავალება შესრულდა` : 'შენი შემდეგი წარმატება გელოდება', tag: 'პროგრესი' }].map((task, i) => <Link to={i === 1 ? '/student/practice' : '/student/lessons'} className={`dash-task task-${i}`} key={task.title}><span className="dash-task-icon">{task.icon}</span><span><strong>{task.title}</strong><small>{task.tag}</small></span><b aria-hidden="true">›</b></Link>)}</section>
        <section className="dash-activity"><h2>აქტივობა</h2>{[['სწავლა', stats.attempts], ['დავალება', stats.completed], ['სწორი პასუხები', stats.correct], ['მიღწევები', Math.min(stats.correct, 10)]].map(([label, value]) => <div className="dash-activity-row" key={label}><span>{label}</span><i><b style={{ width: `${Math.min(100, Number(value) * 9 + 24)}%` }} /></i></div>)}</section>
      </aside>
    </div>
  </div>;
}
