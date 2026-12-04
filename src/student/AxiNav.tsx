import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link } from '../router';
import { STUDENT_NAV } from './navItems';

/**
 * Student radial navigation.
 *
 * The component is deliberately self-contained: it owns the open/closed state,
 * focus handling, Escape / outside-click dismissal and the bubble layout. The
 * dashboard (or any other student page) only has to render <AxiNav />.
 */

const ANGLES = [-90, -18, 54, 126, 198];
const AXI_ITEMS = STUDENT_NAV.filter((item) => item.key !== 'profile' && item.key !== 'progress');

export function AxiNav({ active = true }: { active?: boolean }) {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  useEffect(() => { if (!active) setOpen(false); }, [active]);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    const node = triggerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return () => document.removeEventListener('visibilitychange', onVisibility);
    const observer = new IntersectionObserver(entries => setVisible(entries.some(entry => entry.isIntersecting)));
    observer.observe(node);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', onVisibility); };
  }, []);

  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
    }
  };

  // Move focus into the menu when it opens (keyboard + screen-reader friendly).
  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLAnchorElement>('.axi-bubble')?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  // Escape closes; a pointer press outside the whole widget dismisses it.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onPanelKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const handled = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
    if (!handled.includes(event.key)) return;

    const links = Array.from(
      panelRef.current?.querySelectorAll<HTMLAnchorElement>('.axi-bubble') ?? [],
    );
    if (links.length === 0) return;

    const current = links.indexOf(document.activeElement as HTMLAnchorElement);
    let next: number;

    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = links.length - 1;
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      next = current < 0 ? 0 : (current + 1) % links.length;
    } else {
      next = current < 0 ? links.length - 1 : (current - 1 + links.length) % links.length;
    }

    event.preventDefault();
    links[next]?.focus();
  };

  return (
    <div className={`axi-nav ${open ? 'is-open' : ''} ${active && visible && pageVisible ? 'is-moving' : ''}`} ref={wrapperRef}>
      <div className="axi-stage">
        <div className="axi-halo" aria-hidden="true">
          <span className="axi-halo-ring" />
          <span className="axi-halo-dot halo-dot-one" />
          <span className="axi-halo-dot halo-dot-two" />
          <span className="axi-halo-dot halo-dot-three" />
        </div>

        <button type="button" className="spiral-nav-trigger" ref={triggerRef} onClick={() => setOpen(value => !value)}
          aria-label={open ? 'ნავიგაციის დახურვა' : 'ნავიგაციის გახსნა'} aria-expanded={open} aria-controls={open ? 'axi-nav-panel' : undefined}>
          <span className="spiral-art" aria-hidden="true">
            <svg className="spiral-layer spiral-layer-one" viewBox="0 0 200 200"><path d="M100 101c-9 0-14-8-12-16 2-11 14-16 25-13 15 4 22 20 18 34-6 20-27 30-47 24-25-8-37-35-28-60 10-31 44-45 74-34 35 13 52 52 38 86" fill="none" stroke="#f05292" strokeWidth="9" strokeLinecap="round"/><path d="M100 101c-9 0-14-8-12-16 2-11 14-16 25-13 15 4 22 20 18 34" fill="none" stroke="#f8ad28" strokeWidth="5" strokeLinecap="round"/></svg>
            <svg className="spiral-layer spiral-layer-two" viewBox="0 0 200 200"><path d="M100 99c8 1 13 7 11 15-3 10-14 15-24 11-14-5-20-20-15-34 7-19 28-27 46-20 24 9 34 36 24 59-12 29-44 42-72 30-33-14-47-52-31-85" fill="none" stroke="#7654e8" strokeWidth="8" strokeLinecap="round"/><path d="M100 99c8 1 13 7 11 15-3 10-14 15-24 11-14-5-20-20-15-34" fill="none" stroke="#21b9d6" strokeWidth="5" strokeLinecap="round"/></svg>
            <span className="spiral-spark spiral-spark-one">✦</span><span className="spiral-spark spiral-spark-two">✧</span><span className="spiral-spark spiral-spark-three">✦</span>
          </span>
        </button>

        {open && (
          <nav
            id="axi-nav-panel"
            ref={panelRef}
            className="axi-bubbles"
            aria-label="მოსწავლის სექციები"
            onKeyDown={onPanelKeyDown}
          >
            {AXI_ITEMS.map((item, index) => (
              <div
                className="axi-slot"
                key={item.key}
                style={{ '--angle': `${ANGLES[index]}deg`, '--i': index } as CSSProperties}
              >
                <Link
                  to={item.to}
                  className={`axi-bubble tone-${item.tone}`}
                  onClick={() => setOpen(false)}
                  aria-label={`${item.label} — ${item.description}`}
                >
                  <span className="axi-bubble-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="axi-bubble-text">
                    <span className="axi-bubble-label">{item.label}</span>
                    <span className="axi-bubble-desc">{item.description}</span>
                  </span>
                </Link>
              </div>
            ))}
          </nav>
        )}
      </div>

      <p className={`axi-hint ${open ? 'is-open' : ''}`} role="status">
        {open
          ? 'აირჩიე სექცია, რომელზეც გინდა გადახვიდე.'
          : 'დააჭირე სპირალს, რომ გაიხსნას ნავიგაცია.'}
      </p>

      {open && (
        <button type="button" className="axi-dismiss" onClick={() => close(true)}>
          <span aria-hidden="true">×</span> დახურვა
        </button>
      )}
    </div>
  );
}
