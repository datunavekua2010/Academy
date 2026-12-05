import { useRef, useState } from 'react';
import type { PlacementItem } from './placement';
import './grade1-diagnostic.css';

const goals = ['უკეთ გავიგო მათემატიკა', 'სავარჯიშოებში მეტი თავდაჯერება', 'ახალი თემების აღმოჩენა', 'ჯერ არ ვიცი'];
const subjects = ['მათემატიკა', 'ქართული ენა', 'ბუნებისმეტყველება', 'ხელოვნება', 'სხვა / ჯერ არ ვიცი'];
type Stage = 'intro' | 'test' | 'goal' | 'subject' | 'done';

function savedPath(key: string): boolean {
  try { return sessionStorage.getItem(key) !== null; } catch { return false; }
}

interface Props {
  grade: 1 | 2 | 3 | 4;
  items: readonly PlacementItem[];
  order: (answers: readonly number[]) => string[];
  preview: boolean;
}

/**
 * Isolated, tab-local preview only. No test answers or preferences are stored,
 * and no purchase, account or server-side result is implied.
 */
export function PlacementDiagnostic({ grade, items, order, preview }: Props) {
  const pathKey = `axiom.preview.grade${grade}.path.v1`;
  const [stage, setStage] = useState<Stage>(() => (preview && savedPath(pathKey) ? 'done' : 'intro'));
  const [answers, setAnswers] = useState<number[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const [goal, setGoal] = useState('');
  const [subject, setSubject] = useState('');
  const [saved, setSaved] = useState(() => savedPath(pathKey));
  const orderInMemory = useRef<string[]>([]);
  const item = items[answers.length];

  function next() {
    if (choice === null) return;
    const nextAnswers = [...answers, choice];
    setAnswers(nextAnswers);
    setChoice(null);
    if (nextAnswers.length === items.length) setStage('goal');
  }

  function finish() {
    orderInMemory.current = order(answers);
    try { sessionStorage.setItem(pathKey, JSON.stringify(orderInMemory.current)); setSaved(true); } catch { setSaved(false); }
    setAnswers([]); setGoal(''); setSubject(''); setStage('done');
  }

  return (
    <section className="learning-path grade1-check" aria-labelledby="placement-title">
      <h2 id="placement-title">{['','პირველი','მეორე','მესამე','მეოთხე'][grade]} კლასის სასწავლო გზა</h2>
      {!preview ? (
        <p role="status">ანგარიშით საწყისი შეფასება ამჟამად მიუწვდომელია. სასწავლო გზისა და კურსზე წვდომის დასადასტურებლად სანდო სერვისია საჭირო.</p>
      ) : (
        <>
          {stage === 'intro' && <>
            <p>მათემატიკის {items.length} კითხვა. თუ პასუხი არ იცი, აირჩიე „არ ვიცი“. პასუხების სისწორე და ქულები არ გამოჩნდება.</p>
            <p className="grade1-note">სანიმუშო რეჟიმი: პასუხები ინახება მხოლოდ შეფასების დასრულებამდე, ამ ჩანართში. გზა ანგარიშზე არ შეინახება.</p>
            <button className="btn btn-primary" onClick={() => setStage('test')}>დაწყება</button>
          </>}
          {stage === 'test' && item && <>
            <p>კითხვა {item.id} / {items.length}</p>
            <progress aria-label="შეფასების მიმდინარეობა" max={items.length} value={answers.length} />
            <fieldset className="grade1-options">
              <legend>{item.prompt}</legend>
              {[...item.options, 'არ ვიცი'].map((option, i) => (
                <label key={option}>
                  <input type="radio" name={`placement-${grade}-${item.id}`} checked={choice === i} onChange={() => setChoice(i)} />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>
            <button className="btn btn-primary" disabled={choice === null} onClick={next}>შემდეგი</button>
          </>}
          {stage === 'goal' && <>
            <fieldset className="grade1-options">
              <legend>რა არის შენი მთავარი მიზანი?</legend>
              {goals.map(value => <label key={value}><input type="radio" name="goal" checked={goal === value} onChange={() => setGoal(value)} />{value}</label>)}
            </fieldset>
            <button className="btn btn-primary" disabled={!goal} onClick={() => setStage('subject')}>შემდეგი</button>
          </>}
          {stage === 'subject' && <>
            <fieldset className="grade1-options">
              <legend>რომელი საგანი გიყვარს ყველაზე მეტად?</legend>
              {subjects.map(value => <label key={value}><input type="radio" name="subject" checked={subject === value} onChange={() => setSubject(value)} />{value}</label>)}
            </fieldset>
            <button className="btn btn-primary" disabled={!subject} onClick={finish}>სასწავლო გზის შექმნა</button>
          </>}
          {stage === 'done' && <div role="status">
            <p><strong>შენი სასწავლო გზა შექმნილია, მაგრამ ჯერ ხელმისაწვდომი არ არის.</strong></p>
            <p>{saved ? 'ეს სანიმუშო გზაა: ის მხოლოდ ამ ჩანართში ინახება.' : 'ეს სანიმუშო გზაა: ჩანართის საცავი მიუწვდომელია და გზა მხოლოდ ამ გვერდზე დარჩება.'} კურსის შეძენა და მასზე წვდომის დადასტურება ჯერ არ არის ხელმისაწვდომი.</p>
          </div>}
        </>
      )}
    </section>
  );
}
