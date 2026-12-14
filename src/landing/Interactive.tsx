import { useEffect, useRef, useState } from 'react';
import { CURRICULUM } from '../practice/curriculum';
import './interactive.css';

/**
 * Two demonstrations for the landing page.
 *
 * `HeroSequence` plays a short sample question (question → answer → feedback →
 * next step) inside the hero card. `LearningJourney` draws an illustrated route
 * through real grade 3 topics with a cart that follows the drawn track.
 *
 * Both are demonstrations only: no student data, no account and no stored state.
 * Both stop for reduced motion and keep their finished state visible.
 */

const reduceMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ hero */

const HERO_ANSWERS = ['20', '24', '28'];
const HERO_CORRECT = '24';

export function HeroSequence() {
  const [phase, setPhase] = useState<0 | 1 | 2>(() => (reduceMotion() ? 2 : 0));
  const [picked, setPicked] = useState<string | null>(() => (reduceMotion() ? HERO_CORRECT : null));
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onVisibility = () => setPaused(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // A short, finite demonstration: it runs once and then stays on the result.
  useEffect(() => {
    if (paused || reduceMotion()) return;
    if (phase === 0) {
      const timer = window.setTimeout(() => { setPicked(HERO_CORRECT); setPhase(1); }, 1500);
      return () => window.clearTimeout(timer);
    }
    if (phase === 1) {
      const timer = window.setTimeout(() => setPhase(2), 1400);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [phase, paused]);

  const choose = (answer: string) => {
    setPicked(answer);
    setPhase(answer === HERO_CORRECT ? 2 : 1);
  };

  const correct = picked === HERO_CORRECT;
  const feedback = !picked
    ? 'აირჩიე პასუხი — სწორედ ასე მუშაობს უკუკავშირი.'
    : correct
      ? '✓ სწორია! 6 × 4 = 24. შემდეგი ნაბიჯი ღიაა.'
      : 'ჯერ არა: 6 × 4 ნიშნავს ოთხ ექვსიანს. სცადე ისევ.';

  return (
    <div className="al-hero-demo" role="group" aria-label="სანიმუშო სავარჯიშო">
      <span className="al-hero-demo-label">სანიმუშო სავარჯიშო · III კლასი</span>
      <p className="al-hero-demo-question">რამდენია 6 × 4?</p>
      <div className="al-hero-demo-answers">
        {HERO_ANSWERS.map(answer => (
          <button
            key={answer}
            type="button"
            className={picked === answer ? (correct ? 'is-correct' : 'is-wrong') : undefined}
            aria-pressed={picked === answer}
            onClick={() => choose(answer)}
          >
            {answer}
          </button>
        ))}
      </div>
      <p className="al-hero-demo-feedback" aria-live="polite">{feedback}</p>
      <div className="al-hero-demo-progress" aria-hidden="true">
        {[0, 1, 2].map(step => <i key={step} className={phase >= step ? 'is-on' : undefined} />)}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ learning path */

const PATH_STEPS = [
  { label: 'კლასი', value: 'III კლასი' },
  { label: 'თემა', value: CURRICULUM.find(grade => grade.grade === 3)!.topics[0].title },
  { label: 'გაკვეთილი', value: 'ახსნა, მაგალითი, ორი კითხვა' },
  { label: 'სავარჯიშო', value: 'მოკლე ვარჯიში და უკუკავშირი' },
];

/** Grade → topic → lesson → practice, with the first two steps already done. */
export function PathSteps() {
  const [ref, live] = useOnScreen<HTMLDivElement>();
  const completed = 2;

  return (
    <div className={`al-path${live ? ' is-live' : ''}`} ref={ref}>
      <span className="al-journey-label">სანიმუშო გზა · III კლასი</span>
      <div className="al-path-rows">
        {PATH_STEPS.map((step, index) => {
          const state = index < completed ? 'is-done' : index === completed ? 'is-current' : 'is-next';
          return (
            <div key={step.label} className={`al-path-row ${state}`} style={{ animationDelay: `${index * 110}ms` }}>
              <span className="al-path-index" aria-hidden="true">{state === 'is-done' ? '✓' : index + 1}</span>
              <span className="al-path-text"><small>{step.label}</small><strong>{step.value}</strong></span>
              <b className="al-path-flag" aria-hidden="true">{state === 'is-done' ? 'დასრულდა' : state === 'is-current' ? 'მიმდინარე' : 'შემდეგი'}</b>
            </div>
          );
        })}
      </div>
      <div className="al-path-progress" aria-hidden="true"><i style={{ width: `${(completed / PATH_STEPS.length) * 100}%` }} /></div>
      <p className="al-path-note">შემდეგი ნაბიჯი: დაასრულე მიმდინარე გაკვეთილი და გააგრძელე სავარჯიშოთი.</p>
    </div>
  );
}

/* --------------------------------------------------------------- journey */

const TRACK = 'M 62 330 C 152 330 158 206 248 198 C 334 190 350 298 428 290 C 510 282 512 146 598 146 C 676 146 696 248 768 230 C 838 212 846 104 924 92';
const STOPS = [0, 0.27, 0.5, 0.73, 1];
const NOTES = [
  'თემის დაწყება: მოკლე ახსნა და ერთი ნათელი მაგალითი.',
  'ვიზუალური მაგალითი: ცნება ჩანს სურათზე.',
  'სავარჯიშოები მყისიერი უკუკავშირით.',
  'გამეორება და დამოუკიდებელი მუშაობა.',
  'თემა დასრულებულია — შემდეგი თემა იხსნება.',
];

type Point = { x: number; y: number };

/** jsdom and older engines have no path measuring, so fall back to a straight line. */
const pathLength = (path: SVGPathElement) => (typeof path.getTotalLength === 'function' ? path.getTotalLength() : 0);

/** True once the element has been on screen; reduced motion counts as shown. */
function useOnScreen<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined' || reduceMotion()) { setSeen(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setSeen(true); observer.disconnect(); }
    }, { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, seen] as const;
}

export function LearningJourney() {
  const pathRef = useRef<SVGPathElement | null>(null);
  const cartRef = useRef<SVGGElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef(0);
  const fractionRef = useRef(0);
  const startedRef = useRef(false);
  const [points, setPoints] = useState<Point[]>([]);
  const [active, setActive] = useState(0);
  const [done, setDone] = useState<boolean[]>(() => STOPS.map(() => reduceMotion()));
  const [live, setLive] = useState(false);
  const [complete, setComplete] = useState(() => reduceMotion());

  const stops = CURRICULUM.find(grade => grade.grade === 3)!.topics.slice(0, STOPS.length).map((topic, index) => ({
    title: topic.title,
    note: NOTES[index] ?? NOTES[NOTES.length - 1],
  }));

  const placeCart = (fraction: number) => {
    const path = pathRef.current;
    if (!path) return;
    const length = pathLength(path);
    if (!length || typeof path.getPointAtLength !== 'function') return;
    const point = path.getPointAtLength(fraction * length);
    cartRef.current?.setAttribute('transform', `translate(${point.x} ${point.y})`);
  };

  const paint = (fraction: number) => {
    const reached = STOPS.reduce((acc, stop, index) => (fraction + 1e-6 >= stop ? index : acc), 0);
    const atEnd = reached === STOPS.length - 1;
    setActive(reached);
    setDone(STOPS.map((_, index) => index < reached || (atEnd && index === reached)));
    setComplete(atEnd);
  };

  const travelTo = (target: number) => {
    window.cancelAnimationFrame(frameRef.current);
    const from = fractionRef.current;
    if (reduceMotion()) {
      fractionRef.current = target;
      placeCart(target);
      paint(target);
      return;
    }
    const duration = Math.max(460, Math.abs(target - from) * 2400);
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = progress < 0.5 ? 2 * progress * progress : 1 - ((-2 * progress + 2) ** 2) / 2;
      const fraction = from + (target - from) * eased;
      fractionRef.current = fraction;
      placeCart(fraction);
      paint(fraction);
      if (progress < 1) frameRef.current = window.requestAnimationFrame(tick);
    };
    frameRef.current = window.requestAnimationFrame(tick);
  };

  // Marker positions come from the drawn path, so the cart and the labels share
  // the same curve at every screen size.
  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const length = pathLength(path);
    const measured = length
      ? STOPS.map(stop => {
        const point = path.getPointAtLength(stop * length);
        return { x: point.x, y: point.y };
      })
      : STOPS.map((stop) => ({ x: 62 + stop * 862, y: 330 - stop * 238 }));
    setPoints(measured);
    placeCart(0);
    if (reduceMotion()) {
      fractionRef.current = 1;
      placeCart(1);
      paint(1);
    }
    return () => window.cancelAnimationFrame(frameRef.current);
  }, []);

  // The journey starts once, when the section is actually on screen.
  useEffect(() => {
    const board = boardRef.current;
    if (!board || typeof IntersectionObserver === 'undefined' || reduceMotion()) { setLive(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setLive(true);
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observer.observe(board);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!live || startedRef.current || reduceMotion() || points.length === 0) return;
    startedRef.current = true;
    travelTo(1);
  }, [live, points]);

  const restart = () => {
    fractionRef.current = 0;
    placeCart(0);
    paint(0);
    travelTo(1);
  };

  return (
    <section className="al-roller al-section" aria-labelledby="al-roller-title">
      <div className="al-container">
        <div className="al-roller-head al-reveal">
          <p className="al-eyebrow">სასწავლო გზა</p>
          <h2 id="al-roller-title">ერთი მარშრუტი, ნაბიჯ-ნაბიჯ აღმართში<span className="al-period">.</span></h2>
          <p>აირჩიე ეტაპი და ნახე, როგორ ემატება ერთი ნაბიჯი მეორეს. ეს საილუსტრაციო გზაა — ის არ არის კონკრეტული მოსწავლის პროგრესი.</p>
        </div>
        <div
          className={`al-roller-board al-reveal${live ? ' is-live' : ''}${complete ? ' is-complete' : ''}`}
          ref={boardRef}
        >
          <svg viewBox="0 0 1000 420" className="al-roller-svg" role="img" aria-label="მარშრუტი ხუთი საგნობრივი ეტაპით">
            <path d={TRACK} className="al-roller-shadow" />
            <path ref={pathRef} d={TRACK} pathLength={1} className="al-roller-line" />
            <g ref={cartRef} className="al-roller-cart">
              <rect x="-19" y="-13" width="38" height="24" rx="7" />
              <circle cx="-10" cy="13" r="5" />
              <circle cx="10" cy="13" r="5" />
              <path d="M-9 1h18M-4 -6h8" />
            </g>
          </svg>
          <div className="al-roller-stops">
            {stops.map((stop, index) => {
              const point = points[index];
              return (
                <button
                  key={stop.title}
                  type="button"
                  className={`al-roller-stop${index === active ? ' is-active' : ''}${done[index] ? ' is-done' : ''}`}
                  style={point ? { left: `${point.x / 10}%`, top: `${point.y / 4.2}%` } : { opacity: 0 }}
                  aria-pressed={index === active}
                  onClick={() => travelTo(STOPS[index])}
                >
                  <span className="al-roller-dot" aria-hidden="true">{done[index] ? '✓' : index + 1}</span>
                  <span className="al-roller-name">{stop.title}</span>
                </button>
              );
            })}
          </div>
          {complete && <span className="al-roller-flag" role="status">✳ თემა დასრულებულია — შემდეგი ეტაპი ღიაა</span>}
        </div>
        <div className="al-roller-panel al-reveal">
          <div className="al-roller-note" aria-live="polite">
            <span className="al-roller-count">ეტაპი {active + 1} / {stops.length}</span>
            <strong>{stops[active].title}</strong>
            <p>{stops[active].note}</p>
          </div>
          <div className="al-roller-actions">
            <button type="button" className="al-button al-button-outline" onClick={restart}>გზის გავლა თავიდან</button>
            <a className="al-text-link" href="#/preview/student/practice">სავარჯიშოები ↗</a>
          </div>
        </div>
      </div>
    </section>
  );
}
