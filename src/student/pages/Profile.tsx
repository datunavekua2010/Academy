import { useState } from 'react';
import { PageIntro } from './PageIntro';
import { useStudentSession } from '../session';
import { StudentCodeControls } from '../../classrooms/ClassroomCodeControls';
import { classroomCodeServices } from '../../classrooms/codeService';
import { Link } from '../../router';
import { usePractice } from '../../practice/PracticeProvider';
import { overallStats } from '../../practice/store';
import { supabaseConfiguration } from '../../lib/supabase';

const PREFERENCES = [
  { id: 'reminders', title: 'გაკვეთილის შეხსენება', description: 'გაფრთხილება გაკვეთილამდე 30 წუთით' },
  { id: 'parent', title: 'მშობლის ანგარიში', description: 'მშობელს ექნება წვდომა პროგრესზე' },
  { id: 'weekly', title: 'ყოველკვირეული რეზიუმე', description: 'შეჯამება მიიღება ელფოსტაზე' },
];

export function Profile({ embedded = false }: { embedded?: boolean } = {}) {
  const { student, mode, signedIn } = useStudentSession();
  const { attempts, assignments } = usePractice();
  const stats = overallStats(attempts, assignments);
  const [prefs, setPrefs] = useState<Record<string, boolean>>({
    reminders: true,
    parent: true,
    weekly: false,
  });

  if (!student) return null;

  return (
    <div className="student-page">
      <PageIntro
        embedded={embedded}
        eyebrow="ჩემი პროფილი"
        title="პირადი ინფორმაცია"
        description="აქ ნახავ შენს მონაცემებს. შეტყობინებების პარამეტრები არ ინახება."
      />

      <div className="profile-head">
        <span className="profile-avatar" aria-hidden="true">
          {student.initials}
        </span>
        <div>
          <h2>{student.name}</h2>
          <p>
            {student.grade} • Axiom Academy
          </p>
          <div className="meta-row">
            <span className="meta-chip tone-teal">{mode === 'test' ? 'ადგილობრივი პროფილი' : 'აქტიური მოსწავლე'}</span>
          </div>
        </div>
      </div>

      <section className="student-card" style={{ marginTop: 18 }}>
        <h3>ჩემი პროგრესი</h3>
        <dl className="info-list">
          <div className="info-row">
            <dt>დასრულებული დავალება</dt>
            <dd>{stats.completed} / {stats.assigned}</dd>
          </div>
          <div className="info-row">
            <dt>სწორი პასუხები</dt>
            <dd>{stats.correct}</dd>
          </div>
          <div className="info-row">
            <dt>სულ ცდა</dt>
            <dd>{stats.attempts}</dd>
          </div>
        </dl>
        <Link to="/student/progress" className="btn btn-primary btn-small" style={{ marginTop: 12 }}>
          პროგრესის ნახვა <span aria-hidden="true">→</span>
        </Link>
      </section>

      <div className="student-grid cols-2" style={{ marginTop: 18 }}>
        <section className="student-card">
          <h3>ჩემი მონაცემები</h3>
          <dl className="info-list">
            <div className="info-row">
              <dt>სახელი</dt>
              <dd>{student.name}</dd>
            </div>
            <div className="info-row">
              <dt>კლასი</dt>
              <dd>{student.grade}</dd>
            </div>
            <div className="info-row">
              <dt>მშობელი</dt>
              <dd>{student.guardian}</dd>
            </div>
            <div className="info-row">
              <dt>ელფოსტა</dt>
              <dd>{student.email}</dd>
            </div>
          </dl>
        </section>

        <section className="student-card">
          <h3>შეტყობინებები</h3>
          <p>აირჩიე, რის შესახებ გინდა გაფრთხილება.</p>
          <div style={{ marginTop: 8 }}>
            {PREFERENCES.map((preference) => (
              <div className="toggle-row" key={preference.id}>
                <div>
                  <strong>{preference.title}</strong>
                  <span>{preference.description}</span>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={Boolean(prefs[preference.id])}
                    onChange={(event) =>
                      setPrefs((current) => ({ ...current, [preference.id]: event.target.checked }))
                    }
                    aria-label={preference.title}
                  />
                  <span className="switch-track" aria-hidden="true" />
                </label>
              </div>
            ))}
          </div>
        </section>
      </div>

      <StudentCodeControls service={classroomCodeServices(supabaseConfiguration.client, mode === 'connected' && signedIn && import.meta.env.VITE_CLASSROOM_CODES_ENABLED === 'true')?.student ?? null} />

      <p className="demo-note">
        შეტყობინებების პარამეტრები არ ინახება.
      </p>
    </div>
  );
}
