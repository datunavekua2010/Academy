import { useEffect, useState } from 'react';
import './landing-widgets.css';

/**
 * Hands-on widgets for the landing page. Each one is a toy version of a real
 * mechanic (quick question, weekly streak, topic mastery, product tour, fraction
 * shading, test builder) so a visitor can try the interaction without an
 * account. All state is local and nothing is persisted.
 */

const QUESTIONS = [
  { prompt: 'რამდენია 7 × 8?', answers: ['54', '56', '64'], correct: '56', hint: '8 × 8 = 64, ამიტომ 7 × 8 ერთით ნაკლებია.' },
  { prompt: 'რამდენია 3/4 + 1/4?', answers: ['1/2', '1', '2'], correct: '1', hint: 'მრიცხველები შეიკრიბება: 3 + 1 = 4, ანუ 4/4 = 1.' },
  { prompt: 'სამკუთხედის კუთხეების ჯამი?', answers: ['90°', '180°', '360°'], correct: '180°', hint: 'სამკუთხედის სამი კუთხე ერთად ყოველთვის 180°-ია.' },
];

function QuickQuestion() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const question = QUESTIONS[index];
  const solved = picked === question.correct;

  const next = () => { setPicked(null); setIndex((current) => (current + 1) % QUESTIONS.length); };

  return (
    <article className="alw-card alw-quiz" aria-labelledby="alw-quiz-title">
      <header className="alw-card-head">
        <span className="alw-badge alw-badge-violet">სცადე ახლავე</span>
        <h3 id="alw-quiz-title">ერთი კითხვა, ერთი წუთი</h3>
      </header>
      <p className="alw-question">{question.prompt}</p>
      <div className="alw-answers" role="group" aria-label="პასუხების ვარიანტები">
        {question.answers.map((answer) => {
          const state = picked === answer ? (solved ? 'is-correct' : 'is-wrong') : '';
          return (
            <button
              key={answer}
              type="button"
              className={`alw-answer ${state}`}
              aria-pressed={picked === answer}
              onClick={() => setPicked(answer)}
            >
              {answer}
            </button>
          );
        })}
      </div>
      <p className="alw-feedback" aria-live="polite">
        {!picked ? 'აირჩიე პასუხი და მიიღე მყისიერი უკუკავშირი.' : solved ? '✓ სწორია! აი, როგორ მუშაობს უკუკავშირი სავარჯიშოში.' : question.hint}
      </p>
      <button type="button" className="alw-button alw-button-ghost" onClick={next}>შემდეგი კითხვა →</button>
    </article>
  );
}

const DAYS = ['ორ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ', 'კვი'];

function StreakCard() {
  // Sunday is the newest day, so the default streak is Thu–Sat (three days).
  const [done, setDone] = useState<boolean[]>([false, false, false, true, true, true, false]);
  const count = done.filter(Boolean).length;
  const percent = Math.round((count / DAYS.length) * 100);

  const toggle = (day: number) => setDone((current) => current.map((active, i) => (i === day ? !active : active)));

  return (
    <article className="alw-card alw-streak" aria-labelledby="alw-streak-title">
      <header className="alw-card-head">
        <span className="alw-badge alw-badge-orange">კვირის რიტმი</span>
        <h3 id="alw-streak-title">მონიშნე, როცა ივარჯიშე</h3>
      </header>
      <div className="alw-streak-body">
        <div
          className="alw-ring"
          role="img"
          aria-label={`კვირის პროგრესი ${percent}%`}
          style={{ ['--alw-pct' as string]: `${percent * 3.6}deg` }}
        >
          <span><strong>{count}</strong><small>/7</small></span>
        </div>
        <div className="alw-days" role="group" aria-label="კვირის დღეები">
          {DAYS.map((day, i) => (
            <button
              key={day}
              type="button"
              className={`alw-day${done[i] ? ' is-done' : ''}`}
              aria-pressed={done[i]}
              aria-label={`${day}${done[i] ? ' — ივარჯიშე' : ' — თავისუფალია'}`}
              onClick={() => toggle(i)}
            >
              <i aria-hidden="true">{done[i] ? '✓' : ''}</i>
              <b>{day}</b>
            </button>
          ))}
        </div>
      </div>
      <p className="alw-feedback" aria-live="polite">
        {count >= 7 ? 'სრული კვირა! ასე გამოიყურება დასრულებული სერია.' : count === 0 ? 'დღეებზე დაჭერით ნახავ, როგორ ივსება კვირის პროგრესი.' : `კვირის ${percent}% შევსებულია — გააგრძელე იმავე ტემპით.`}
      </p>
    </article>
  );
}

const TOPICS = [
  { id: 'fractions', label: 'წილადები', mastery: 72, questions: 24 },
  { id: 'geometry', label: 'გეომეტრია', mastery: 45, questions: 18 },
  { id: 'algebra', label: 'ალგებრა', mastery: 88, questions: 32 },
  { id: 'data', label: 'მონაცემები', mastery: 100, questions: 12 },
];

function MasteryCard() {
  const [active, setActive] = useState(TOPICS[0].id);
  const topic = TOPICS.find((item) => item.id === active) ?? TOPICS[0];
  const complete = topic.mastery >= 100;

  return (
    <article className="alw-card alw-mastery" aria-labelledby="alw-mastery-title">
      <header className="alw-card-head">
        <span className={`alw-badge ${complete ? 'alw-badge-green' : 'alw-badge-violet'}`}>თემის პროგრესი</span>
        <h3 id="alw-mastery-title">აირჩიე თემა</h3>
      </header>
      <div className="alw-topic-tabs" role="group" aria-label="თემის არჩევა">
        {TOPICS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="alw-topic-tab"
            aria-pressed={item.id === active}
            onClick={() => setActive(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="alw-meter" aria-hidden="true"><span className={complete ? 'is-complete' : undefined} style={{ width: `${topic.mastery}%` }} /></div>
      <div className="alw-meter-meta">
        <strong>{topic.mastery}%</strong>
        <span>
          {complete ? <b className="alw-complete">✓ დასრულებული</b> : `${topic.questions} სავარჯიშო ღიაა`}
        </span>
      </div>
      <p className="alw-feedback" aria-live="polite">
        {complete
          ? `${topic.label}: ყველა სავარჯიშო დასრულებულია — აი, როგორ აღნიშნავს სისტემა დასრულებას.`
          : `${topic.label}: პროგრესი იზრდება ყოველი სწორი პასუხით.`}
      </p>
      <a className="alw-button" href="#/preview/student/practice">სავარჯიშოების ნახვა ↗</a>
    </article>
  );
}

/* ---------------------------------------------------------------- product tour */

const DEMO_TABS = [
  { id: 'lesson', label: 'გაკვეთილი', caption: 'ვიზუალური ახსნა, რომელიც ნაბიჯ-ნაბიჯ მიდის წინ.' },
  { id: 'practice', label: 'სავარჯიშო', caption: 'მყისიერი უკუკავშირი ყოველ პასუხზე.' },
  { id: 'progress', label: 'პროგრესი', caption: 'თემების მიხედვით დალაგებული შედეგები.' },
] as const;
type DemoTab = (typeof DEMO_TABS)[number]['id'];

function ShotLesson() {
  return (
    <div className="alw-shot">
      <div className="alw-shot-top"><span className="alw-shot-dots" aria-hidden="true"><i /><i /><i /></span><small>გაკვეთილი · IV კლასი</small></div>
      <div className="alw-shot-body">
        <span className="alw-shot-chip">წილადები</span>
        <strong className="alw-shot-title">ნაწილები და მთელი</strong>
        <div className="alw-shot-bar" aria-hidden="true"><span className="is-filled" /><span className="is-filled" /><span className="is-filled" /><span /></div>
        <p className="alw-shot-note">3/4 — სამი ნაწილი ოთხიდან</p>
      </div>
      <div className="alw-shot-foot"><span className="alw-shot-progress" aria-hidden="true"><i style={{ width: '68%' }} /></span><b>შემდეგი →</b></div>
    </div>
  );
}

function ShotPractice() {
  return (
    <div className="alw-shot">
      <div className="alw-shot-top"><span className="alw-shot-dots" aria-hidden="true"><i /><i /><i /></span><small>სავარჯიშო · კითხვა 2/5</small></div>
      <div className="alw-shot-body">
        <strong className="alw-shot-title">რამდენია 6 × 7?</strong>
        <div className="alw-shot-answers" aria-hidden="true"><span>36</span><span className="is-correct">42 ✓</span><span>48</span></div>
        <p className="alw-shot-good">✓ სწორია! 6 × 7 = 42</p>
      </div>
      <div className="alw-shot-foot"><span className="alw-shot-progress" aria-hidden="true"><i style={{ width: '40%' }} /></span><b>უკუკავშირი</b></div>
    </div>
  );
}

function ShotProgress() {
  return (
    <div className="alw-shot">
      <div className="alw-shot-top"><span className="alw-shot-dots" aria-hidden="true"><i /><i /><i /></span><small>პროგრესი · ამ კვირაში</small></div>
      <div className="alw-shot-body alw-shot-stats">
        <div className="alw-shot-ring" aria-hidden="true"><strong>78%</strong></div>
        <div className="alw-shot-bars">
          <div><span>წილადები</span><i><b style={{ width: '72%' }} /></i><em>72</em></div>
          <div><span>გეომეტრია</span><i><b style={{ width: '45%' }} /></i><em>45</em></div>
          <div><span>ალგებრა</span><i><b style={{ width: '88%' }} /></i><em>88</em></div>
        </div>
      </div>
    </div>
  );
}

function ProductDemo() {
  const [tab, setTab] = useState<DemoTab>('lesson');
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const entry = DEMO_TABS.find((item) => item.id === tab)!;

  // Auto-tour stops for good once the visitor picks a tab themselves, or when
  // reduced motion is requested.
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setAuto(false); return; }
    if (!auto || paused) return;
    const id = window.setInterval(() => {
      setTab((current) => {
        const index = DEMO_TABS.findIndex((item) => item.id === current);
        return DEMO_TABS[(index + 1) % DEMO_TABS.length].id;
      });
    }, 6000);
    return () => window.clearInterval(id);
  }, [auto, paused]);

  const choose = (next: DemoTab) => { setTab(next); setAuto(false); };

  return (
    <article
      className="alw-card alw-demo"
      aria-labelledby="alw-demo-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="alw-demo-copy">
        <span className="alw-badge alw-badge-orange">პროდუქტის ტური</span>
        <h3 id="alw-demo-title">ნახე, როგორ გამოიყურება სწავლა</h3>
        <p>გადაერთე სამ ეკრანს შორის — ზუსტად ისე, როგორც პლატფორმაზე.</p>
        <div className="alw-demo-tabs" role="group" aria-label="პროდუქტის ეკრანები">
          {DEMO_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="alw-demo-tab"
              aria-pressed={item.id === tab}
              onClick={() => choose(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="alw-demo-caption" aria-live="polite">{entry.caption}</p>
        <a className="alw-text-cta" href="#/preview/student">სრულად ნახვა ↗</a>
      </div>
      <div className="alw-demo-stage" key={tab}>
        {tab === 'lesson' ? <ShotLesson /> : tab === 'practice' ? <ShotPractice /> : <ShotProgress />}
      </div>
    </article>
  );
}

/* ----------------------------------------------------------------- fraction lab */

const TARGETS = [
  { num: 3, den: 4 },
  { num: 2, den: 3 },
  { num: 5, den: 6 },
  { num: 1, den: 2 },
];
const DENOMINATORS = [2, 3, 4, 6];

function FractionLab() {
  const [round, setRound] = useState(0);
  const [den, setDen] = useState(TARGETS[0].den);
  const [shaded, setShaded] = useState(0);
  const target = TARGETS[round % TARGETS.length];
  const solved = den === target.den && shaded === target.num;

  const changeDen = (next: number) => { if (next === den) return; setDen(next); setShaded(0); };
  const toggle = (part: number) => setShaded((current) => (current >= part + 1 ? part : part + 1));
  const nextRound = () => {
    const next = (round + 1) % TARGETS.length;
    setRound(next);
    setDen(TARGETS[next].den);
    setShaded(0);
  };

  return (
    <article className="alw-card alw-fraction" aria-labelledby="alw-fraction-title">
      <header className="alw-card-head">
        <span className={`alw-badge ${solved ? 'alw-badge-green' : 'alw-badge-violet'}`}>ვიზუალური წილადები</span>
        <h3 id="alw-fraction-title">დაჩრდილე წილადი</h3>
      </header>
      <p className="alw-target">სამიზნე: <b>{target.num}/{target.den}</b></p>
      <div className="alw-denoms" role="group" aria-label="მნიშვნელის არჩევა">
        {DENOMINATORS.map((value) => (
          <button
            key={value}
            type="button"
            className="alw-denom"
            aria-pressed={value === den}
            aria-label={`მნიშვნელი ${value}`}
            onClick={() => changeDen(value)}
          >
            /{value}
          </button>
        ))}
      </div>
      <div className={`alw-frac-bar${solved ? ' is-solved' : ''}`} role="group" aria-label="წილადის ნაწილები">
        {Array.from({ length: den }, (_, i) => (
          <button
            key={`${den}-${i}`}
            type="button"
            className={`alw-frac-seg${i < shaded ? ' is-filled' : ''}`}
            aria-pressed={i < shaded}
            aria-label={`ნაწილი ${i + 1}`}
            onClick={() => toggle(i)}
          />
        ))}
      </div>
      <p className="alw-feedback" aria-live="polite">
        {solved
          ? `✓ ზუსტად! ${target.num}/${target.den} დაჩრდილე — დასრულებული მდგომარეობა მწვანედ ინიშნება.`
          : den !== target.den
            ? `სამიზნეს ${target.den} ნაწილი სჭირდება — აირჩიე /${target.den}.`
            : `შენ: ${shaded}/${den}. დარჩა ${Math.max(0, target.num - shaded)} ნაწილი.`}
      </p>
      <button type="button" className="alw-button alw-button-ghost" onClick={nextRound}>ახალი სამიზნე →</button>
    </article>
  );
}

/* ------------------------------------------------------------------ test builder */

const EXERCISES = [
  { id: 'add', label: 'შეკრება' },
  { id: 'mul', label: 'გამრავლება' },
  { id: 'frac', label: 'წილადები' },
] as const;
type ExerciseId = (typeof EXERCISES)[number]['id'];

function TestBuilder() {
  const [counts, setCounts] = useState<Record<ExerciseId, number>>({ add: 4, mul: 2, frac: 0 });
  const [made, setMade] = useState(false);
  const total = counts.add + counts.mul + counts.frac;
  const minutes = Math.max(1, Math.round(total * 1.5));

  const step = (id: ExerciseId, delta: number) => {
    setCounts((current) => ({ ...current, [id]: Math.min(10, Math.max(0, current[id] + delta)) }));
    setMade(false);
  };

  return (
    <article className="alw-card alw-builder" aria-labelledby="alw-builder-title">
      <div className="alw-builder-copy">
        <header className="alw-card-head">
          <span className="alw-badge alw-badge-orange">მასწავლებლის ხელსაწყო</span>
          <h3 id="alw-builder-title">ააწყვე ტესტი</h3>
        </header>
        <p>დაამატე დავალებების ტიპები და ნახე, როგორ იკრიბება ტესტი.</p>
        <div className="alw-builder-rows">
          {EXERCISES.map((exercise) => (
            <div key={exercise.id} className="alw-builder-row">
              <span>{exercise.label}</span>
              <div role="group" aria-label={exercise.label}>
                <button type="button" aria-label={`${exercise.label}: ნაკლები`} disabled={counts[exercise.id] === 0} onClick={() => step(exercise.id, -1)}>−</button>
                <b aria-live="polite">{counts[exercise.id]}</b>
                <button type="button" aria-label={`${exercise.label}: მეტი`} disabled={counts[exercise.id] === 10} onClick={() => step(exercise.id, 1)}>+</button>
              </div>
            </div>
          ))}
        </div>
        <p className="alw-builder-total" aria-live="polite">
          <strong>{total}</strong> დავალება · ~{minutes} წთ
        </p>
        <button type="button" className={`alw-button${made ? ' is-made' : ''}`} disabled={total === 0 || made} onClick={() => setMade(true)}>
          {made ? '✓ ტესტი მზადაა' : 'ტესტის შექმნა'}
        </button>
      </div>
      <div className={`alw-paper${made ? ' is-made' : ''}`} aria-live="polite">
        {made ? (
          <>
            <span className="alw-paper-head">სავარჯიშო ფურცელი <b>{total}</b></span>
            <ol>
              <li><span>24 + 17 =</span><i /></li>
              <li><span>7 × 8 =</span><i /></li>
              <li><span>3/4 + 1/4 =</span><i /></li>
            </ol>
            <small>✓ პასუხების ფურცელი მიმაგრებულია</small>
          </>
        ) : (
          <span className="alw-paper-empty"><span className="alw-paper-lines" aria-hidden="true"><i /><i /><i /></span>ტესტის ფურცელი აქ გამოჩნდება.</span>
        )}
      </div>
    </article>
  );
}

export function LandingWidgets() {
  return (
    <section className="al-widgets al-section" id="try" aria-labelledby="al-widgets-title">
      <div className="al-container">
        <div className="al-widgets-head al-reveal">
          <p className="al-eyebrow">სცადე ადგილზევე</p>
          <h2 id="al-widgets-title">ექვსი პატარა ინტერაქცია, რომლებიც ნამდვილად მუშაობს<span className="al-period">.</span></h2>
          <p>მოკლე მაგალითები იმისა, რას აკეთებს მოსწავლე და მასწავლებელი პლატფორმაზე — დაჭირე და ნახე.</p>
        </div>
        <div className="alw-grid al-reveal">
          <ProductDemo />
          <QuickQuestion />
          <FractionLab />
          <StreakCard />
          <TestBuilder />
          <MasteryCard />
        </div>
      </div>
    </section>
  );
}
