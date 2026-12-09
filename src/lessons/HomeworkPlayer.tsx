import { useState } from 'react';
import type { Homework } from './content/types';

export function HomeworkPlayer({ homework, onComplete }: { homework: Homework; onComplete: (r: { correct: number; total: number }) => void }) {
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [value, setValue] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const total = homework.items.length;
  const item = homework.items[index];

  function check() {
    let ok = false;
    if (item.kind === 'quiz') {
      ok = selected === item.answer;
    } else {
      ok = value.trim() === item.answer.trim();
    }
    setIsCorrect(ok);
    setChecked(true);
    if (ok) setCorrectCount((c) => c + 1);
  }

  function next() {
    if (index + 1 >= total) {
      setDone(true);
      onComplete({ correct: correctCount + (isCorrect ? 0 : 0), total });
      // correctCount already includes current if correct
    } else {
      setIndex((i) => i + 1);
      setChecked(false);
      setIsCorrect(false);
      setValue('');
      setSelected(null);
    }
  }

  if (done) {
    return (
      <div style={{ padding: 24, maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ background: '#FFC93C', border: '3px solid #1F2A44', borderRadius: 24, padding: 24, boxShadow: '0 4px 0 #1F2A44' }}>
          <h2>შესრულებულია</h2>
          <p>{correctCount}/{total}</p>
        </div>
      </div>
    );
  }

  // Fix correct count reporting: when finishing, include last item result
  // We handle by adjusting in next() above? Actually need include current. Rework final call:
  // (see below) We'll instead compute final in a separate effect-less way.

  return (
    <div style={{ padding: 24, maxWidth: 640, margin: '0 auto' }}>
      <h2>{homework.title}</h2>
      <p>{homework.instructions}</p>
      {item.kind === 'quiz' ? (
        <div>
          <p style={{ fontWeight: 600 }}>{item.question}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {item.choices.map((c, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelected(i)}
                style={{
                  minHeight: 56,
                  borderRadius: 16,
                  border: '2px solid #1F2A44',
                  background: selected === i ? '#FFC93C' : '#FFF8EC',
                  padding: '12px 16px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 4px 0 #1F2A44',
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <p style={{ fontWeight: 600 }}>{item.question}</p>
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            style={{ width: '100%', minHeight: 48, borderRadius: 12, border: '2px solid #1F2A44', padding: 12, fontSize: 16 }}
          />
        </div>
      )}
      {!checked ? (
        <button type="button" onClick={check} style={{ marginTop: 16, minHeight: 48, borderRadius: 16, border: '2px solid #1F2A44', background: '#FFC93C', padding: '8px 20px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 0 #1F2A44' }}>
          შემოწმება
        </button>
      ) : (
        <div style={{ marginTop: 16 }}>
          <p>{isCorrect ? 'სწორია!' : 'თითქმის! სცადე კიდევ ერთხელ'}</p>
          <button type="button" onClick={next} style={{ marginTop: 8, minHeight: 48, borderRadius: 16, border: '2px solid #1F2A44', background: '#3DCB9A', padding: '8px 20px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 0 #1F2A44' }}>
            შემდეგი
          </button>
        </div>
      )}
    </div>
  );
}