import { useEffect, useState } from 'react';
import type { SectionLesson, Section } from './content/types';
import { LessonPlayer as LegacyLessonPlayer } from './LessonPlayer';

function isNewProps(props: any): props is { lesson: SectionLesson; onComplete: () => void } {
  return props && typeof props.onComplete === 'function' && props.lesson && Array.isArray(props.lesson.sections);
}

export function SectionPlayer(props: any) {
  if (!isNewProps(props)) {
    return <LegacyLessonPlayer {...(props as any)} />;
  }
  return <NewLessonPlayer lesson={props.lesson} onComplete={props.onComplete} />;
}

function Visual({ section }: { section: Extract<Section, { kind: 'visual' }> }) {
  try {
    const v = section.value as any;
    if (section.model === 'bars') {
      const values: number[] = Array.isArray(v) ? v : Array.isArray(v?.values) ? v.values : null;
      if (!values || values.some((x) => typeof x !== 'number')) return null;
      const max = Math.max(...values, 1);
      return (
        <svg viewBox="0 0 300 160" aria-hidden="true" style={{ width: '100%', maxWidth: 320 }}>
          {values.map((val, i) => {
            const h = (val / max) * 120;
            const x = 20 + i * (260 / values.length);
            const w = 260 / values.length - 10;
            return <rect key={i} x={x} y={140 - h} width={w} height={h} fill="#FFC93C" stroke="#1F2A44" strokeWidth={3} rx={4} />;
          })}
        </svg>
      );
    }
    if (section.model === 'numberline') {
      const min = typeof v?.min === 'number' ? v.min : 0;
      const max = typeof v?.max === 'number' ? v.max : 10;
      if (max <= min) return null;
      const marks: number[] = Array.isArray(v?.marks) ? v.marks : [];
      return (
        <svg viewBox="0 0 300 80" aria-hidden="true" style={{ width: '100%', maxWidth: 320 }}>
          <line x1={10} y1={40} x2={290} y2={40} stroke="#1F2A44" strokeWidth={3} />
          {marks.map((m, i) => {
            const x = 10 + ((m - min) / (max - min)) * 280;
            return <circle key={i} cx={x} cy={40} r={6} fill="#3DCB9A" stroke="#1F2A44" strokeWidth={2} />;
          })}
        </svg>
      );
    }
    if (section.model === 'blocks') {
      const count = typeof v === 'number' ? v : typeof v?.count === 'number' ? v.count : null;
      if (count === null || count < 0 || count > 50) return null;
      const cols = 5;
      return (
        <svg viewBox={`0 0 ${cols * 24 + 8} ${Math.ceil(count / cols) * 24 + 8}`} aria-hidden="true" style={{ width: '100%', maxWidth: 240 }}>
          {Array.from({ length: count }).map((_, i) => {
            const x = 4 + (i % cols) * 24;
            const y = 4 + Math.floor(i / cols) * 24;
            return <rect key={i} x={x} y={y} width={20} height={20} fill="#FFC93C" stroke="#1F2A44" strokeWidth={2} rx={3} />;
          })}
        </svg>
      );
    }
    if (section.model === 'fraction') {
      const parts = typeof v?.parts === 'number' ? v.parts : typeof v?.denominator === 'number' ? v.denominator : null;
      const shaded = typeof v?.shaded === 'number' ? v.shaded : typeof v?.numerator === 'number' ? v.numerator : null;
      if (parts === null || shaded === null || parts < 1 || parts > 12 || shaded < 0 || shaded > parts) return null;
      const w = 240 / parts;
      return (
        <svg viewBox="0 0 240 60" aria-hidden="true" style={{ width: '100%', maxWidth: 240 }}>
          {Array.from({ length: parts }).map((_, i) => (
            <rect key={i} x={i * w} y={5} width={w} height={50} fill={i < shaded ? '#3DCB9A' : '#FFF8EC'} stroke="#1F2A44" strokeWidth={2} />
          ))}
        </svg>
      );
    }
    if (section.model === 'shape') {
      // Render a simple polygon based on sides count.
      const sides = typeof v?.sides === 'number' ? v.sides : typeof v === 'number' ? v : null;
      if (sides === null || sides < 3 || sides > 12) return null;
      const cx = 80, cy = 80, r = 60;
      const pts = Array.from({ length: sides }).map((_, i) => {
        const a = (Math.PI * 2 * i) / sides - Math.PI / 2;
        return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
      }).join(' ');
      return (
        <svg viewBox="0 0 160 160" aria-hidden="true" style={{ width: '100%', maxWidth: 160 }}>
          <polygon points={pts} fill="#FFC93C" stroke="#1F2A44" strokeWidth={3} />
        </svg>
      );
    }
    return null;
  } catch {
    return null;
  }
}

function NewLessonPlayer({ lesson, onComplete }: { lesson: SectionLesson; onComplete: () => void }) {
  const [index, setIndex] = useState(0);
  const [quizState, setQuizState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [inputValue, setInputValue] = useState('');
  const [inputChecked, setInputChecked] = useState(false);
  const [inputCorrect, setInputCorrect] = useState(false);
  const [shake, setShake] = useState(false);

  const isLastSection = index >= lesson.sections.length;
  const section = !isLastSection ? lesson.sections[index] : null;

  useEffect(() => {
    setQuizState('idle');
    setInputValue('');
    setInputChecked(false);
    setInputCorrect(false);
    setShake(false);
  }, [index]);

  const reducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function next() {
    setIndex((i) => i + 1);
  }

  if (isLastSection) {
    return (
      <div style={{ padding: 24, maxWidth: 640, margin: '0 auto' }}>
        <div style={{ background: '#FFC93C', border: '3px solid #1F2A44', borderRadius: 24, padding: 24, boxShadow: '0 4px 0 #1F2A44' }}>
          <h2 style={{ marginTop: 0 }}>მთავარი აზრი</h2>
          <p>{lesson.summary}</p>
        </div>
        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <button
            type="button"
            onClick={onComplete}
            style={{ minHeight: 56, borderRadius: 16, border: '2px solid #1F2A44', background: '#3DCB9A', color: '#1F2A44', padding: '12px 24px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 0 #1F2A44' }}
          >
            {lesson.homework.items.length > 0 ? 'დავალების დაწყება' : 'დასრულება'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, maxWidth: 640, margin: '0 auto' }}>
      <h2 style={{ fontSize: 20 }}>{lesson.title}</h2>
      {section && section.kind === 'visual' && (
        <div>
          <Visual section={section} />
          <p style={{ marginTop: 12 }}>{section.caption}</p>
        </div>
      )}
      {section && section.kind === 'worked' && (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {section.steps.map((step, i) => (
            <div key={i} style={{ flex: '1 1 0', minWidth: 120, border: '2px dashed #1F2A44', borderRadius: 20, padding: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>{i + 1}</div>
              <div>{step}</div>
            </div>
          ))}
        </div>
      )}
      {section && section.kind === 'quiz' && (
        <div>
          <p style={{ fontWeight: 600 }}>{section.question}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {section.choices.map((choice, i) => {
              const isCorrect = i === section.answer;
              let bg = '#FFF8EC';
              if (quizState === 'correct' && isCorrect) bg = '#3DCB9A';
              if (quizState === 'wrong') bg = '#FFE9E3';
              return (
                <button
                  key={i}
                  type="button"
                  disabled={quizState === 'correct'}
                  onClick={() => {
                    if (isCorrect) {
                      setQuizState('correct');
                    } else {
                      setQuizState('wrong');
                      if (!reducedMotion) {
                        setShake(true);
                        setTimeout(() => setShake(false), 200);
                      }
                    }
                  }}
                  style={{
                    minHeight: 56,
                    borderRadius: 16,
                    border: '2px solid #1F2A44',
                    background: bg,
                    color: '#1F2A44',
                    padding: '12px 16px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 4px 0 #1F2A44',
                    animation: shake && !isCorrect && quizState === 'wrong' ? 'shake 200ms' : undefined,
                  }}
                >
                  {choice}
                </button>
              );
            })}
          </div>
          {quizState === 'correct' && <p style={{ marginTop: 12, color: '#1F2A44' }}>შესანიშნავია!</p>}
          {quizState === 'wrong' && <p style={{ marginTop: 12 }}>თითქმის! სცადე კიდევ ერთხელ</p>}
          {quizState === 'wrong' && (
            <button type="button" onClick={() => setQuizState('idle')} style={{ marginTop: 8, background: 'transparent', border: 'none', textDecoration: 'underline', cursor: 'pointer' }}>
              ხელახლა
            </button>
          )}
        </div>
      )}
      {section && section.kind === 'input' && (
        <div>
          <p style={{ fontWeight: 600 }}>{section.question}</p>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            style={{ width: '100%', minHeight: 48, borderRadius: 12, border: '2px solid #1F2A44', padding: 12, fontSize: 16 }}
          />
          {section.hint && <p style={{ fontSize: 14, color: '#555' }}>{section.hint}</p>}
          <button
            type="button"
            onClick={() => {
              setInputChecked(true);
              setInputCorrect(inputValue.trim() === section.answer.trim());
              if (inputValue.trim() !== section.answer.trim() && !reducedMotion) {
                setShake(true);
                setTimeout(() => setShake(false), 200);
              }
            }}
            style={{ marginTop: 12, minHeight: 48, borderRadius: 16, border: '2px solid #1F2A44', background: '#FFC93C', padding: '8px 20px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 0 #1F2A44' }}
          >
            შემოწმება
          </button>
          {inputChecked && (
            <p style={{ marginTop: 12, color: inputCorrect ? '#1F2A44' : '#1F2A44' }}>
              {inputCorrect ? 'შესანიშნავია!' : 'თითქმის! სცადე კიდევ ერთხელ'}
            </p>
          )}
        </div>
      )}
      {section && section.kind === 'text' && (
        <div style={{ lineHeight: 1.6 }}>{section.body}</div>
      )}
      <div style={{ marginTop: 24, textAlign: 'right' }}>
        <button
          type="button"
          onClick={next}
          style={{ minHeight: 48, borderRadius: 16, border: '2px solid #1F2A44', background: '#FFF8EC', padding: '8px 20px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 0 #1F2A44' }}
        >
          შემდეგი
        </button>
      </div>
      <style>{`
        @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)} }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
      `}</style>
    </div>
  );
}