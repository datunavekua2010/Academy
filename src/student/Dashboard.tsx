import { useRef, useState, type CSSProperties, type ReactNode, type TouchEvent } from 'react';
import { usePractice } from '../practice/PracticeProvider';
import { useStudentSession } from './session';
import { LearningPath } from '../learning-path/LearningPath';
import { AdaptivePath } from '../adaptive/AdaptivePath';
import { AxiNav } from './AxiNav';
import { Profile } from './pages/Profile';
import { Progress } from './pages/Progress';
import { findNavItem } from './navItems';

type DashboardView = 'navigation' | 'path' | 'progress' | 'profile';
const VIEWS: { key: DashboardView; label: string; destination: string }[] = [
  { key: 'navigation', label: 'ნავიგაცია', destination: 'ნავიგაციაზე გადასვლა' },
  { key: 'path', label: 'სასწავლო გზა', destination: 'სასწავლო გზაზე გადასვლა' },
  { key: 'progress', label: 'ჩემი პროგრესი', destination: 'პროგრესზე გადასვლა' },
  { key: 'profile', label: 'ჩემი პროფილი', destination: 'პროფილზე გადასვლა' },
];

function ViewIcon({ view }: { view: DashboardView }) {
  if (view === 'navigation') return <span aria-hidden="true">✦</span>;
  if (view === 'path') return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 6h7a4 4 0 0 1 0 8h-2a4 4 0 0 0 0 8h7"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="22" r="2"/></svg>;
  return <>{findNavItem(view)?.icon}</>;
}

export function Dashboard() {
  const { student, mode } = useStudentSession();
  const { grade } = usePractice();
  const [view, setView] = useState<DashboardView>('navigation');
  const [visited, setVisited] = useState<DashboardView[]>(['navigation', 'path']);
  const [direction, setDirection] = useState(1);
  const panels = useRef<Partial<Record<DashboardView, HTMLDivElement | null>>>({});
  const switcherRef = useRef<HTMLElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const index = VIEWS.findIndex((item) => item.key === view);
  const previous = VIEWS[Math.max(0, index - 1)];
  const next = VIEWS[Math.min(VIEWS.length - 1, index + 1)];

  const show = (target: DashboardView) => {
    if (target === view) return;
    const leaving = panels.current[view];
    // A swipe can hide the currently focused control; keep focus out of the inactive view.
    if (leaving?.contains(document.activeElement)) switcherRef.current?.focus({ preventScroll: true });
    setDirection(VIEWS.findIndex((item) => item.key === target) > index ? 1 : -1);
    setVisited((current) => current.includes(target) ? current : [...current, target]);
    setView(target);
    // Switching from the bottom of a long page should reveal the new page's start.
    const top = switcherRef.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 0) window.scrollTo({ top: Math.max(0, window.scrollY + top - 12), behavior: 'auto' });
  };
  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const target = event.target as Element;
    if (event.touches.length !== 1 || target.closest('button, a, input, select, textarea, [role="slider"]')) {
      touchStart.current = null;
      return;
    }
    touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };
  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 65 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
    show(dx < 0 ? next.key : previous.key);
  };
  const panel = (key: DashboardView, children: ReactNode) => <div
    id={`dashboard-view-${key}`}
    ref={(node) => { panels.current[key] = node; }}
    className={`dash-view ${view === key ? 'is-current' : ''}`}
    style={{ '--dash-slide-from': `${direction * 36}px` } as CSSProperties}
    aria-hidden={view !== key}
    inert={view !== key}
  >{children}</div>;

  return <div className="student-container student-dashboard" onTouchStart={onTouchStart} onTouchMove={(event) => { if (event.touches.length !== 1) touchStart.current = null; }} onTouchEnd={onTouchEnd} onTouchCancel={() => { touchStart.current = null; }}>
    <header className="dash-welcome">
      <div><p className="dash-overline"><span /> შენი სასწავლო სივრცე</p><h1>გამარჯობა, {student?.firstName ?? 'მოსწავლე'}! <span aria-hidden="true">✦</span></h1><p>მოდი, დღესაც ერთად აღმოვაჩინოთ რაღაც ახალი.</p></div>
      <div className="dash-welcome-grade"><span>შენი კლასი</span><strong>{student?.grade || 'არ არის მითითებული'}</strong></div>
    </header>

    <section className="dash-switcher" aria-label="მოსწავლის დაფის გვერდები" ref={switcherRef} tabIndex={-1}>
      <div className="dash-switcher-bar">
        <button type="button" className="dash-switch-arrow" aria-label={previous.destination} aria-disabled={index === 0} onClick={() => show(previous.key)}><span aria-hidden="true">←</span></button>
        <div className="dash-switcher-label" role="status" aria-live="polite"><strong>{VIEWS[index].label}</strong><span>{index + 1} / {VIEWS.length}</span></div>
        <button type="button" className="dash-switch-arrow" aria-label={next.destination} aria-disabled={index === VIEWS.length - 1} onClick={() => show(next.key)}><span aria-hidden="true">→</span></button>
      </div>
      <p className="dash-switcher-hint">გადაუსვი მარცხნივ ან მარჯვნივ, ან აირჩიე გვერდი ქვემოთ</p>
      <div className="dash-views">
        {panel('navigation', <AxiNav active={view === 'navigation'} />)}
        {panel('path', student && <LearningPath key={`${mode}:${student.id}`} grade={grade} studentId={student.id} preview={mode === 'test'} adaptive={<AdaptivePath />} />)}
        {panel('progress', visited.includes('progress') && <Progress embedded />)}
        {panel('profile', visited.includes('profile') && <Profile embedded />)}
      </div>
      <nav className="dash-page-nav" aria-label="დაფის გვერდები">
        {VIEWS.map((item) => <button key={item.key} type="button" className={`dash-page-button ${view === item.key ? 'is-current' : ''}`} aria-label={item.label} aria-controls={`dashboard-view-${item.key}`} aria-current={view === item.key ? 'page' : undefined} onClick={() => show(item.key)}>
          <span className="dash-page-icon" aria-hidden="true"><ViewIcon view={item.key} /></span><span>{item.key === 'navigation' ? 'ნავიგაცია' : item.label.replace('ჩემი ', '')}</span>
        </button>)}
      </nav>
    </section>
    <p className="demo-note dashboard-note">{mode === 'test' ? 'შედეგები ინახება მხოლოდ ამ მოწყობილობაზე.' : 'ვარჯიშის შედეგები ანგარიშთან სინქრონდება; გაკვეთილების პროგრესი ამ მოწყობილობაზე რჩება.'}</p>
  </div>;
}
