import { PolicyLinks } from '../legal/PolicyLinks';
import { useEffect, type ReactNode } from 'react';
import { Link } from '../router';
import { useStudentSession } from './session';
import { Icon } from '../practice/components/icons';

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

const SIDEBAR_ITEMS = [
  { key: '', to: '/student', label: 'დაფა', icon: 'list' as const },
  { key: 'lessons', to: '/student/lessons', label: 'ჩემი სწავლა', icon: 'list' as const },
  { key: 'homework', to: '/student/homework', label: 'საშინაო', icon: 'pin' as const },
  { key: 'practice', to: '/student/practice', label: 'ვარჯიში', icon: 'puzzle' as const },
  { key: 'progress', to: '/student/progress', label: 'პროგრესი', icon: 'chart' as const },
  { key: 'achievements', to: '/student/achievements', label: 'მიღწევები', icon: 'star' as const },
  { key: 'profile', to: '/student/profile', label: 'პარამეტრები', icon: 'logic' as const },
];

const MOBILE_ITEMS = SIDEBAR_ITEMS.filter((item) => item.key !== 'achievements' && item.key !== 'profile');
const ACTIVE_ALIASES: Record<string, string> = { streaks: 'achievements', diagnostic: 'lessons' };

export function StudentLayout({ children, activeSection }: { children: ReactNode; activeSection?: string }) {
  const { student, signOut, error, mode } = useStudentSession();

  // The landing page can leave `overflow: hidden` behind when navigating
  // straight from its mobile menu into the student area.
  useEffect(() => {
    document.body.style.overflow = '';
  }, []);

  return (
    <div className="student-shell student-app-layout">
      <button
        type="button"
        className="skip-link"
        onClick={() => document.getElementById('student-main')?.focus()}
      >
        მთავარ შიგთავსზე გადასვლა
      </button>

      <aside className="student-sidebar" aria-label="მოსწავლის ნავიგაცია">
        <Link to="/student" className="brand student-brand" aria-label="მოსწავლის დაფა">
          <BrandMark />
          <span><span className="brand-name">Axiom Academy</span><span className="brand-sub">მოსწავლის გარემო</span></span>
        </Link>
        <nav className="student-sidebar-nav" aria-label="მოსწავლის გვერდები">
          <ul>{SIDEBAR_ITEMS.map((item) => {
            const selected = (ACTIVE_ALIASES[activeSection ?? ''] ?? activeSection) === item.key;
            return <li key={item.key}><Link to={item.to} className={`student-sidebar-link ${selected ? 'is-active' : ''}`} aria-current={selected ? 'page' : undefined}><Icon name={item.icon} /><span>{item.label}</span></Link></li>;
          })}</ul>
        </nav>
        <div className="student-sidebar-bottom">
          {student && mode !== 'test' && <button type="button" className="student-signout student-sidebar-logout" onClick={signOut} aria-label="მოსწავლის ანგარიშიდან გასვლა"><span aria-hidden="true">↪</span> გასვლა</button>}
        </div>
      </aside>

      <div className="student-main-area">
        <header className="student-topbar">
          <Link to="/student" className="student-mobile-brand" aria-label="Axiom Academy — მოსწავლის დაფა"><BrandMark /><span>Axiom Academy</span></Link>
          <div className="student-header-actions">
            <Link to="/" className="student-site-link">მთავარი გვერდი</Link>
            {mode !== 'test' && !student && <Link to="/student" className="student-signout">შესვლა</Link>}
            {student && <Link to="/student/profile" className="student-chip" aria-label={`მოსწავლე: ${student.name}, ${student.grade}`}>
              <span className="student-avatar" aria-hidden="true">{student.initials}</span>
              <span className="student-chip-text"><span className="student-chip-name">{student.name}</span><span className="student-chip-grade">{student.grade}</span></span>
            </Link>}
            {student && mode !== 'test' && <button type="button" className="student-mobile-logout" aria-label="მოსწავლის ანგარიშიდან გასვლა" onClick={signOut}>გასვლა</button>}
          </div>
        </header>

        {mode === 'test' && <div className="test-account-banner" role="status">ადგილობრივი სივრცე · დავალებები სანიმუშოა. შედეგები ინახება მხოლოდ ამ მოწყობილობაზე და არ იგზავნება აკადემიაში.</div>}
        {student && error && <div className="student-container" role="alert">{error}</div>}
        <main id="student-main" className="student-main" tabIndex={-1}>
          {children}
        </main>
        <nav className="student-mobile-nav" aria-label="მობილური მოსწავლის ნავიგაცია"><ul>{MOBILE_ITEMS.map((item) => {
          const selected = (ACTIVE_ALIASES[activeSection ?? ''] ?? activeSection) === item.key;
          return <li key={item.key}><Link to={item.to} aria-current={selected ? 'page' : undefined} className={selected ? 'is-active' : ''}><Icon name={item.icon} /><span>{item.label}</span></Link></li>;
        })}</ul></nav>
        <footer className="student-footer">
          <div className="student-container student-footer-inner">
            <span>© {new Date().getFullYear()} Axiom Academy</span><PolicyLinks className="student-footer-nav" />
            {activeSection && <Link to="/student" className="student-footer-back">← მოსწავლის დაფაზე დაბრუნება</Link>}
          </div>
        </footer>
      </div>
    </div>
  );
}
