import { useEffect, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

type Question = { id: string; prompt: string; options: string[] };
type Run = { status: 'in_progress'; runId: string; answered: number; total: number; question: Question | null };
type DiagnosticState = { kind: 'loading' | 'idle' | 'error' } | { kind: 'run'; run: Run };

function parseRun(value: unknown): Run {
  if (!value || typeof value !== 'object') throw new Error('Invalid diagnostic');
  const run = value as Run;
  if (run.status !== 'in_progress' || typeof run.runId !== 'string' || !Number.isInteger(run.answered) || !Number.isInteger(run.total) || run.answered < 0 || run.total < 1 || run.answered > run.total) throw new Error('Invalid diagnostic');
  if (run.question === null) { if (run.answered !== run.total) throw new Error('Invalid diagnostic'); }
  else if (!run.question || typeof run.question.id !== 'string' || typeof run.question.prompt !== 'string' || !Array.isArray(run.question.options) || run.question.options.length < 2 || run.question.options.length > 6 || !run.question.options.every((x) => typeof x === 'string')) throw new Error('Invalid diagnostic');
  return run;
}

export function Diagnostic({ client, onFinished }: { client: SupabaseClient; onFinished: () => void }) {
  const [state, setState] = useState<DiagnosticState>({ kind: 'loading' });
  const [choice, setChoice] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const generation = useRef(0);

  useEffect(() => {
    const current = ++generation.current;
    void (async () => {
      try {
        const { data, error } = await client.rpc('student_diagnostic', { p_op: 'read' });
        if (error) throw error;
        if (generation.current === current) setState(data === null ? { kind: 'idle' } : { kind: 'run', run: parseRun(data) });
      } catch { if (generation.current === current) setState({ kind: 'error' }); }
    })();
    return () => { generation.current++; };
  }, [client]);

  const call = async (op: 'start' | 'answer' | 'finish') => {
    const current = generation.current;
    setBusy(true); setMessage('');
    try {
      const question = state.kind === 'run' ? state.run.question : null;
      const args = op === 'answer' && question ? { p_op: op, p_question: question.id, p_choice: choice } : { p_op: op };
      const { data, error } = await client.rpc('student_diagnostic', args);
      if (error) throw error;
      if (generation.current !== current) return;
      if (op === 'finish') {
        if (!data || data.status !== 'finished' || typeof data.cycleId !== 'string') throw new Error('Invalid diagnostic');
        onFinished();
      } else { setState({ kind: 'run', run: parseRun(data) }); setChoice(''); }
    } catch {
      if (generation.current === current) setMessage(op === 'start' ? 'საწყისი ტესტი ჯერ მიუწვდომელია ან არასრულია. მოგვიანებით სცადე.' : 'პასუხის შენახვა ვერ მოხერხდა. სცადე ხელახლა.');
    } finally { if (generation.current === current) setBusy(false); }
  };

  return <div className="diagnostic-panel" aria-labelledby="diagnostic-title">
    <h3 id="diagnostic-title">საწყისი შეფასება</h3>
    {state.kind === 'loading' && <p role="status">ტესტი იტვირთება…</p>}
    {state.kind === 'error' && <p role="alert">საწყისი შეფასება ამჟამად მიუწვდომელია.</p>}
    {state.kind === 'idle' && <><p>ტესტის დასრულების შემდეგ თემები დალაგდება შედეგის პროცენტით — ყველაზე დაბალი შედეგი პირველი იქნება. დროებითი გზა ჩანაცვლდება მხოლოდ დასრულებული ტესტის შემდეგ.</p><button type="button" className="btn btn-primary btn-small" disabled={busy} onClick={() => void call('start')}>შეფასების დაწყება</button></>}
    {state.kind === 'run' && <>
      <p>შეკითხვა {Math.min(state.run.answered + 1, state.run.total)} / {state.run.total} · შედეგები ინახება ანგარიშზე</p>
      <div className="diagnostic-progress" role="progressbar" aria-label="შეფასების პროგრესი" aria-valuemin={0} aria-valuemax={state.run.total} aria-valuenow={state.run.answered}><span style={{ width: `${100 * state.run.answered / state.run.total}%` }} /></div>
      {state.run.question ? <fieldset disabled={busy} className="diagnostic-question"><legend>{state.run.question.prompt}</legend>{state.run.question.options.map((option) => <label key={option} className={`diagnostic-option ${choice === option ? 'is-selected' : ''}`}><input type="radio" name="diagnostic-answer" value={option} checked={choice === option} onChange={() => setChoice(option)} /><span>{option}</span></label>)}<button type="button" className="btn btn-primary btn-small" disabled={!choice || busy} onClick={() => void call('answer')}>პასუხის შენახვა</button></fieldset> : <><p>ყველა პასუხი შენახულია. შექმენი შენი სასწავლო გზა.</p><button type="button" className="btn btn-primary btn-small" disabled={busy} onClick={() => void call('finish')}>გზის შექმნა</button></>}
    </>}
    {message && <p role="alert">{message}</p>}
  </div>;
}