import { useEffect, useRef, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

type Question = { id: string; prompt: string; options: string[] };
type Run = { status: 'in_progress'; runId: string; answered: number; total: number; question: Question | null };
export type TopicScore = { earned?: number; possible?: number; percent?: number; questionCount?: number };
/** A saved diagnostic result. Finishing stores the result on the student's
 * account; it never creates a learning path or reorders topics. */
export type DiagnosticResult = {
  status: 'finished';
  runId: string;
  testId?: string;
  grade?: number;
  finishedAt?: string;
  scores: Record<string, TopicScore>;
  evidence?: unknown[];
  topics?: { id: string; title: string; position: number }[];
};
type DiagnosticState = { kind: 'loading' | 'idle' | 'error' } | { kind: 'run'; run: Run } | { kind: 'finished'; result: DiagnosticResult };

function parseRun(value: unknown): Run {
  if (!value || typeof value !== 'object') throw new Error('Invalid diagnostic');
  const run = value as Run;
  if (run.status !== 'in_progress' || typeof run.runId !== 'string' || !Number.isInteger(run.answered) || !Number.isInteger(run.total) || run.answered < 0 || run.total < 1 || run.answered > run.total) throw new Error('Invalid diagnostic');
  if (run.question === null) { if (run.answered !== run.total) throw new Error('Invalid diagnostic'); }
  else if (!run.question || typeof run.question.id !== 'string' || typeof run.question.prompt !== 'string' || !Array.isArray(run.question.options) || run.question.options.length < 2 || run.question.options.length > 6 || !run.question.options.every((x) => typeof x === 'string')) throw new Error('Invalid diagnostic');
  return run;
}

function parseFinished(value: unknown): DiagnosticResult {
  if (!value || typeof value !== 'object') throw new Error('Invalid diagnostic');
  const result = value as DiagnosticResult;
  // Older deployments returned a cycleId instead of runId; either identifies
  // the saved finish. No cycleId is required by the current RPC.
  const legacy = value as { cycleId?: unknown };
  if (result.status !== 'finished' || (typeof result.runId !== 'string' && typeof legacy.cycleId !== 'string') ||
      (result.scores !== undefined && (result.scores === null || typeof result.scores !== 'object' || Array.isArray(result.scores)))) throw new Error('Invalid diagnostic');
  return { ...result, runId: typeof result.runId === 'string' ? result.runId : String(legacy.cycleId), scores: result.scores ?? {} };
}

export function Diagnostic({ client, onFinished }: { client: SupabaseClient; onFinished: (result: DiagnosticResult) => void }) {
  const [state, setState] = useState<DiagnosticState>({ kind: 'loading' });
  const [choice, setChoice] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const generation = useRef(0);
  const notified = useRef<string | null>(null);

  useEffect(() => {
    const current = ++generation.current;
    void (async () => {
      try {
        const { data, error } = await client.rpc('student_diagnostic', { p_op: 'read' });
        if (error) throw error;
        if (generation.current !== current) return;
        if (data === null) setState({ kind: 'idle' });
        else if ((data as { status?: unknown }).status === 'finished') {
          const result = parseFinished(data);
          setState({ kind: 'finished', result });
          if (notified.current !== result.runId) { notified.current = result.runId; onFinished(result); }
        } else setState({ kind: 'run', run: parseRun(data) });
      } catch { if (generation.current === current) setState({ kind: 'error' }); }
    })();
    return () => { generation.current++; };
    // onFinished is a parent state setter in practice; refetch on client change only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        const result = parseFinished(data);
        setState({ kind: 'finished', result });
        notified.current = result.runId;
        onFinished(result);
      } else { setState({ kind: 'run', run: parseRun(data) }); setChoice(''); }
    } catch {
      if (generation.current === current) setMessage(op === 'start' ? 'საწყისი ტესტი ჯერ მიუწვდომელია ან არასრულია. მოგვიანებით სცადე.' : 'პასუხის შენახვა ვერ მოხერხდა. სცადე ხელახლა.');
    } finally { if (generation.current === current) setBusy(false); }
  };

  return <div className="diagnostic-panel" aria-labelledby="diagnostic-title">
    <h3 id="diagnostic-title">საწყისი შეფასება</h3>
    {state.kind === 'loading' && <p role="status">ტესტი იტვირთება…</p>}
    {state.kind === 'error' && <p role="alert">საწყისი შეფასება ამჟამად მიუწვდომელია.</p>}
    {state.kind === 'finished' && <p role="status">შეფასება დასრულებულია და შედეგები შენახულია შენს ანგარიშზე. თემების რიგი არ შეცვლილა.</p>}
    {state.kind === 'idle' && <><p>ტესტის ყველა კითხვაზე პასუხის შემდეგ შედეგი შენახება შენს ანგარიშზე. შეფასება არ ქმნის სასწავლო გეგმას და არ ცვლის თემების რიგს.</p><button type="button" className="btn btn-primary btn-small" disabled={busy} onClick={() => void call('start')}>შეფასების დაწყება</button></>}
    {state.kind === 'run' && <>
      <p>შეკითხვა {Math.min(state.run.answered + 1, state.run.total)} / {state.run.total} · შედეგები ინახება ანგარიშზე</p>
      <div className="diagnostic-progress" role="progressbar" aria-label="შეფასების პროგრესი" aria-valuemin={0} aria-valuemax={state.run.total} aria-valuenow={state.run.answered}><span style={{ width: `${100 * state.run.answered / state.run.total}%` }} /></div>
      {state.run.question ? <fieldset disabled={busy} className="diagnostic-question"><legend>{state.run.question.prompt}</legend>{state.run.question.options.map((option) => <label key={option} className={`diagnostic-option ${choice === option ? 'is-selected' : ''}`}><input type="radio" name="diagnostic-answer" value={option} checked={choice === option} onChange={() => setChoice(option)} /><span>{option}</span></label>)}<button type="button" className="btn btn-primary btn-small" disabled={!choice || busy} onClick={() => void call('answer')}>პასუხის შენახვა</button></fieldset> : <><p>ყველა პასუხი შენახულია. დაასრულე ტესტი შედეგის შესანახად.</p><button type="button" className="btn btn-primary btn-small" disabled={busy} onClick={() => void call('finish')}>შედეგის შენახვა</button></>}
    </>}
    {message && <p role="alert">{message}</p>}
  </div>;
}
