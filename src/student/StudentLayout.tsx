import { PolicyLinks } from '../legal/PolicyLinks';
import { useEffect, type ReactNode } from 'react';
import { Link } from '../router';
import { requestLanding } from '../lib/landingSession';
import { useStudentSession } from './session';
import { STUDENT_NAV } from './navItems';

const HIDDEN_SIDEBAR_TABS = new Set(['streaks', 'practice', 'progress']);
const SIDEBAR_NAV = STUDENT_NAV.filter((item) => !HIDDEN_SIDEBAR_TABS.has(item.key));

const BrandMark = () => (
  <span className="brand-mark" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none">
      <path
        d="M5 5h6v6H5zM13 5h6v6h-6zM5 13h6v6H5zM13 13h6v6h-6z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M8 8h.01M16 8h.01M8 16h.01M16 16h.01"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  </span>
);

export function StudentLayout({ children, activeSection }: { children: ReactNode; activeSection?: string }) {
  const { student, signOut, error, mode } = useStudentSession();

  // The landing page can leave `overflow: hidden` behind when navigating
  // straight from its mobile menu into the student area.
  useEffect(() => {
    document.body.style.overflow = '';
  }, []);

  return (
    <div className="student-shell">
      <button
        type="button"
        className="skip-link"
        onClick={() => document.getElementById('student-main')?.focus()}
      >
        მთავარ შიგთავსზე გადასვლა
      </button>

      <header className="student-header">
        <div className="student-container student-header-inner">
          <Link to="/" className="brand student-brand" aria-label="Axiom Academy — მთავარი გვერდი" onClick={() => requestLanding()}>
            <BrandMark />
            <span>
              <span className="brand-name">Axiom Academy</span>
              <span className="brand-sub">მოსწავლის გარემო</span>
            </span>
          </Link>

          <nav className="student-header-nav" aria-label="ძირითადი ნავიგაცია">
            <Link to="/student/lessons" className={`student-header-link ${activeSection === 'lessons' ? 'active' : ''}`} aria-current={activeSection === 'lessons' ? 'page' : undefined}>
              ჩემი გაკვეთილები
            </Link>
            <Link to="/student/homework" className={`student-header-link ${activeSection === 'homework' ? 'active' : ''}`} aria-current={activeSection === 'homework' ? 'page' : undefined}>
              გამოტოვებული დავალებები
            </Link>
          </nav>

          <div className="student-header-actions">
            {mode !== 'test' && !student && <Link to="/student" className="student-signout">შესვლა</Link>}

            {student && (
              <div className="student-chip" aria-label={`მოსწავლე: ${student.name}, ${student.grade}`}>
                <span className="student-avatar" aria-hidden="true">
                  {student.initials}
                </span>
                <span className="student-chip-text">
                  <span className="student-chip-name">{student.name}</span>
                  <span className="student-chip-grade">{student.grade}</span>
                </span>
              </div>
            )}

            {student && mode !== 'test' && (
              <button
                type="button"
                className="student-signout"
                onClick={signOut}
                aria-label="მოსწავლის ანგარიშიდან გასვლა"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <path d="m16 17 5-5-5-5M21 12H9" />
                </svg>
                <span className="signout-label">გასვლა</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {mode === 'test' && <div className="test-account-banner" role="status">ადგილობრივი სივრცე · დავალებები სანიმუშოა. შედეგები ინახება მხოლოდ ამ მოწყობილობაზე და არ იგზავნება აკადემიაში.</div>}
      {student && error && <div className="student-container" role="alert">{error}</div>}
      <div className="student-workspace">
        <aside className="student-sidebar">
          <p className="student-sidebar-label">მოსწავლის სივრცე</p>
          <nav aria-label="მოსწავლის ნავიგაცია">
            <Link to="/student" className={`student-sidebar-link ${!activeSection ? 'active' : ''}`} aria-current={!activeSection ? 'page' : undefined}>
              <span className="student-sidebar-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M4 11.5 12 4l8 7.5" /><path d="M6 10v9h12v-9" /></svg></span><span>მთავარი დაფა</span>
            </Link>
            {SIDEBAR_NAV.map((item) => <Link key={item.key} to={item.to} className={`student-sidebar-link ${activeSection === item.key ? 'active' : ''}`} aria-current={activeSection === item.key ? 'page' : undefined}>
              <span className="student-sidebar-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span>
            </Link>)}
          </nav>
          <div className="student-sidebar-note"><span aria-hidden="true">✦</span><strong>სწავლა შენს ტემპში</strong><small>პატარა ნაბიჯებიც წინსვლაა.</small></div>
        </aside>
        <div className="student-content-column">
          <main id="student-main" className="student-main" tabIndex={-1}>
            {children}
          </main>
          <footer className="student-footer">
            <div className="student-container student-footer-inner">
              <span>© {new Date().getFullYear()} Axiom Academy</span><PolicyLinks className="student-footer-nav" />
              {activeSection && <Link to="/student" className="student-footer-back">← მოსწავლის დაფაზე დაბრუნება</Link>}
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
