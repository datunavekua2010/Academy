import { useState } from 'react';
import './landing-widgets.css';

/**
 * Small hands-on widgets for the landing page. Each one is a toy version of a
 * real student mechanic (quick question, weekly streak, topic mastery) so a
 * visitor can try the interaction without an account. All state is local and
 * nothing is persisted.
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

export function LandingWidgets() {
  return (
    <section className="al-widgets al-section" id="try" aria-labelledby="al-widgets-title">
      <div className="al-container">
        <div className="al-widgets-head">
          <p className="al-eyebrow">სცადე ადგილზევე</p>
          <h2 id="al-widgets-title">პატარა ინტერაქციები, რომლებიც ნამდვილად მუშაობს<span className="al-period">.</span></h2>
          <p>სამი მოკლე მაგალითი იმისა, რას აკეთებს მოსწავლე პლატფორმაზე — დაჭირე და ნახე.</p>
        </div>
        <div className="alw-grid">
          <QuickQuestion />
          <StreakCard />
          <MasteryCard />
        </div>
      </div>
    </section>
  );
}
