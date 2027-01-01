import { School, Users } from 'lucide-react';
import type { TeacherAttempt, TeacherStudent } from './data';

/** Real counts and per-student accuracy from the linked roster and saved attempts. */
export function TeacherDashboardSummary({ students, attempts, classroomCount }: { students: TeacherStudent[]; attempts: TeacherAttempt[]; classroomCount: number | null }) {
  const rows = students.map((student) => {
    let correct = 0, total = 0;
    for (const attempt of attempts) {
      if (attempt.studentId !== student.id) continue;
      correct += attempt.correct;
      total += attempt.correct + attempt.incorrect;
    }
    const percent = total ? Math.round((correct / total) * 100) : null;
    return { id: student.id, name: student.name, correct, total, percent };
  }).filter((row) => row.percent !== null).sort((a, b) => (b.percent! - a.percent!) || a.name.localeCompare(b.name, 'ka'));
  const withoutAnswers = students.length - rows.length;

  return <>
    <div className="teacher-metrics teacher-metrics-two">
      <div className="teacher-panel">
        <span className="teacher-metric-icon" aria-hidden="true"><Users size={20} /></span>
        <span className="teacher-metric-label">ჩემი მოსწავლეები</span>
        <strong>{students.length}</strong>
        <small>დაკავშირებული მოსწავლე</small>
      </div>
      <div className="teacher-panel">
        <span className="teacher-metric-icon" aria-hidden="true"><School size={20} /></span>
        <span className="teacher-metric-label">კლასები</span>
        <strong>{classroomCount === null ? '—' : classroomCount}</strong>
        <small>{classroomCount === null ? 'კლასების მონაცემები მიუწვდომელია' : 'აქტიური კლასი'}</small>
      </div>
    </div>
    <section className="teacher-panel teacher-chart-panel" aria-labelledby="teacher-performance-heading">
      <div className="teacher-section-head">
        <div>
          <h2 id="teacher-performance-heading">მოსწავლეების შედეგები</h2>
          <p>სწორი პასუხების პროცენტი თითო მოსწავლეზე, შენახული ვარჯიშის სესიებიდან.</p>
        </div>
        {rows.length > 0 && <span className="teacher-count">{rows.length} მოსწავლე</span>}
      </div>
      {rows.length > 0 ? (
        <ul className="teacher-chart" aria-label="მოსწავლეების სიზუსტის დიაგრამა">
          {rows.map((row) => {
            const level = row.percent! >= 80 ? 'is-ok' : row.percent! >= 50 ? 'is-mid' : 'is-low';
            return <li key={row.id} title={`${row.name}: ${row.percent}% (${row.correct}/${row.total})`}>
              <span className="teacher-chart-name">{row.name}</span>
              <span className="teacher-chart-track" aria-hidden="true"><span className={`teacher-chart-bar ${level}`} style={{ width: `${row.percent}%` }} /></span>
              <span className="teacher-chart-value" aria-label={`${row.percent}% · ${row.correct} სწორი ${row.total} პასუხიდან`}>{row.percent}% · {row.correct}/{row.total}</span>
            </li>;
          })}
        </ul>
      ) : (
        <p className="teacher-empty">ვარჯიშის შედეგები ჯერ არ არის. როცა მოსწავლეები სავარჯიშოებს შეასრულებენ, აქ მათი სიზუსტე გამოჩნდება.</p>
      )}
      <p className="teacher-chart-note">{withoutAnswers > 0 ? `${withoutAnswers} მოსწავლეს ჯერ არ აქვს პასუხები. ` : ''}შედეგები მოსწავლის მოწყობილობაზეა ჩაწერილი და სერვერის მიერ დადასტურებული არ არის.</p>
    </section>
  </>;
}
