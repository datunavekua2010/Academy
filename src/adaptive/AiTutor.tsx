import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { supabaseConfiguration } from '../lib/supabase';
import './adaptive.css';

/**
 * AI tutor panel inside the help box.
 *
 * The plan and the daily allowance come from the server (`ai_tutor_status`,
 * then `/api/ai-tutor/ask`). The child never sees a price or a buy button.
 * During teacher-assigned homework the panel stays locked and shows a neutral
 * note only.
 */
type Props = { question: string; topic: string; homework: boolean };
type Status =
  | { kind: 'checking' }
  | { kind: 'locked' }
  | { kind: 'unavailable' }
  | { kind: 'ready'; remaining: number };

export const AI_TUTOR_LOCKED_TEXT = 'AI დამხმარე ჩართულია ოჯახურ გეგმაში. ჰკითხე მშობელს ან მასწავლებელს.';
export const AI_TUTOR_HOMEWORK_TEXT = 'AI დამხმარე საშინაო დავალების დროს დაკეტილია. გამოიყენე მინიშნება და ახსნა.';
export const AI_TUTOR_UNAVAILABLE_TEXT = 'AI დამხმარე ახლა მიუწვდომელია. სცადე მოგვიანებით.';
export const AI_TUTOR_LIMIT_TEXT = 'დღევანდელი ლიმიტი ამოიწურა. სცადე ხვალ.';
const MESSAGE_MAX = 400;

export function AiTutor({ question, topic, homework }: Props) {
  const [status, setStatus] = useState<Status>({ kind: 'checking' });
  const [message, setMessage] = useState('');
  const [replies, setReplies] = useState<{ ask: string; answer: string }[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (homework) return;
    const client = supabaseConfiguration.client;
    if (!client) { setStatus({ kind: 'locked' }); return; }
    let active = true;
    void (async () => {
      try {
        const { data, error: rpcError } = await client.rpc('ai_tutor_status');
        if (!active) return;
        if (rpcError || !Array.isArray(data) || data.length !== 1) { setStatus({ kind: 'unavailable' }); return; }
        const row = data[0] as Record<string, unknown>;
        if (row.available === false) { setStatus({ kind: 'locked' }); return; }
        if (row.available !== true || !Number.isInteger(row.remaining) || (row.remaining as number) < 0) { setStatus({ kind: 'unavailable' }); return; }
        setStatus({ kind: 'ready', remaining: row.remaining as number });
      } catch { if (active) setStatus({ kind: 'unavailable' }); }
    })();
    return () => { active = false; };
  }, [homework]);

  if (homework) {
    return (
      <div className="ai-tutor is-locked" aria-label="AI დამხმარე">
        <p className="ai-tutor-lock"><Lock size={16} aria-hidden="true" /> <span>{AI_TUTOR_HOMEWORK_TEXT}</span></p>
      </div>
    );
  }

  if (status.kind === 'checking') {
    return <div className="ai-tutor"><p>AI დამხმარე მოწმდება…</p></div>;
  }

  if (status.kind === 'locked') {
    return (
      <div className="ai-tutor is-locked" aria-label="AI დამხმარე">
        <p className="ai-tutor-lock"><Lock size={16} aria-hidden="true" /> <span>{AI_TUTOR_LOCKED_TEXT}</span></p>
      </div>
    );
  }

  if (status.kind === 'unavailable') {
    return <div className="ai-tutor"><p>{AI_TUTOR_UNAVAILABLE_TEXT}</p></div>;
  }

  const send = async () => {
    const text = message.trim();
    if (!text || sending || status.kind !== 'ready' || status.remaining < 1) return;
    const client = supabaseConfiguration.client;
    if (!client) { setStatus({ kind: 'locked' }); return; }
    setSending(true);
    setError(null);
    try {
      const session = await client.auth.getSession();
      const token = session.data.session?.access_token;
      if (session.error || !token) { setStatus({ kind: 'unavailable' }); return; }
      const response = await fetch('/api/ai-tutor/ask', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ question, topic, message: text }),
      });
      if (response.status === 403) { setStatus({ kind: 'locked' }); return; }
      if (response.status === 429) {
        setStatus({ kind: 'ready', remaining: 0 });
        setError(AI_TUTOR_LIMIT_TEXT);
        return;
      }
      if (!response.ok) { setError(AI_TUTOR_UNAVAILABLE_TEXT); return; }
      const data = await response.json() as { reply?: unknown; remaining?: unknown };
      if (typeof data.reply !== 'string' || !data.reply.trim() || !Number.isInteger(data.remaining) || (data.remaining as number) < 0) {
        setError(AI_TUTOR_UNAVAILABLE_TEXT);
        return;
      }
      setReplies(list => [...list, { ask: text, answer: data.reply as string }]);
      setMessage('');
      setStatus({ kind: 'ready', remaining: data.remaining as number });
    } catch { setError(AI_TUTOR_UNAVAILABLE_TEXT); }
    finally { setSending(false); }
  };

  const remaining = status.remaining;
  return (
    <div className="ai-tutor" aria-label="AI დამხმარე">
      <h3>AI დამხმარე</h3>
      <p>დღეს დარჩენილია {remaining} კითხვა.</p>
      {replies.map((item, index) => (
        <div key={index} className="ai-tutor-exchange">
          <p className="ai-tutor-ask">{item.ask}</p>
          <p className="ai-tutor-reply" role="status">{item.answer}</p>
        </div>
      ))}
      {sending && <p role="status">პასუხი მზადდება…</p>}
      {error && <p className="ai-tutor-error">{error}</p>}
      {remaining > 0 ? (
        <div className="ai-tutor-form">
          <label className="visually-hidden" htmlFor="ai-tutor-message">შენი კითხვა AI დამხმარეს</label>
          <input
            id="ai-tutor-message"
            type="text"
            maxLength={MESSAGE_MAX}
            value={message}
            placeholder="დაწერე კითხვა მარტივად…"
            onChange={event => setMessage(event.target.value)}
            disabled={sending}
          />
          <button type="button" className="btn btn-ghost btn-small" onClick={() => { void send(); }} disabled={sending || !message.trim()}>
            გაგზავნა
          </button>
        </div>
      ) : (
        <p>{AI_TUTOR_LIMIT_TEXT}</p>
      )}
    </div>
  );
}
