import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { supabaseConfiguration } from '../lib/supabase';
import { usePractice } from '../practice/PracticeProvider';
import { useStudentSession } from './session';

interface LessonState {
  active: boolean;
  endsAt: string | null;
  classroomName: string | null;
}

const CODE_PATTERN = /^[A-Z2-9]{6}$/;

function readLessonRow(data: unknown): LessonState | null {
  if (!Array.isArray(data) || data.length !== 1) return null;
  const row = data[0] as Record<string, unknown> | null;
  if (!row || typeof row.active !== 'boolean') return null;
  const endsAt = row.ends_at === null || row.ends_at === undefined ? null : typeof row.ends_at === 'string' ? row.ends_at : null;
  const classroomName = typeof row.classroom_name === 'string' ? row.classroom_name : null;
  if (row.active && (!endsAt || Number.isNaN(Date.parse(endsAt)))) return null;
  return { active: row.active, endsAt, classroomName };
}

function endTimeLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return date.toLocaleTimeString('ka-GE', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
}

/** Lets a signed-in student join the teacher's open lesson with its short code. */
export function LessonAccessPanel() {
  const { mode, signedIn } = useStudentSession();
  const { refreshAccess } = usePractice();
  const client = supabaseConfiguration.client;
  const connected = mode === 'connected' && signedIn && Boolean(client);

  const [lesson, setLesson] = useState<LessonState | null>(null);
  const [stateError, setStateError] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const loadState = useCallback(async () => {
    if (!connected || !client) return;
    try {
      const { data, error } = await client.rpc('student_lesson_state');
      if (!mounted.current) return;
      if (error) { setStateError('გაკვეთილის მდგომარეობა ვერ დადასტურდა.'); return; }
      const parsed = readLessonRow(data);
      if (!parsed) { setStateError('გაკვეთილის მდგომარეობა ვერ დადასტურდა.'); return; }
      setStateError(null);
      setLesson(parsed);
    } catch {
      if (mounted.current) setStateError('გაკვეთილის მდგომარეობა ვერ დადასტურდა.');
    }
  }, [connected, client]);

  useEffect(() => {
    if (!connected) return;
    void loadState();
    const timer = window.setInterval(() => { void loadState(); }, 30000);
    return () => window.clearInterval(timer);
  }, [connected, loadState]);

  if (!connected) return null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!client || submitting) return;
    const normalized = code.trim().toUpperCase();
    if (!CODE_PATTERN.test(normalized)) {
      setJoinError('კოდი უნდა შედგებოდეს 6 სიმბოლოსგან.');
      setMessage(null);
      return;
    }
    setSubmitting(true);
    setJoinError(null);
    setMessage(null);
    try {
      const { data, error } = await client.rpc('student_join_lesson', { p_code: normalized });
      if (!mounted.current) return;
      if (error) { setJoinError('გაკვეთილთან შეერთება ვერ მოხერხდა. სცადე ხელახლა.'); return; }
      if (data === true) {
        setCode('');
        setMessage('გაკვეთილს შეუერთდი. ახლა ყველა სავარჯიშო ხელმისაწვდომია.');
        await loadState();
        refreshAccess();
      } else {
        setJoinError('კოდი არასწორია ან გაკვეთილი დასრულებულია.');
      }
    } catch {
      if (mounted.current) setJoinError('გაკვეთილთან შეერთება ვერ მოხერხდა. სცადე ხელახლა.');
    } finally {
      if (mounted.current) setSubmitting(false);
    }
  }

  const active = lesson?.active === true;
  return (
    <section className="student-card class-code-panel" aria-labelledby="lesson-access-heading">
      <div className="section-label" style={{ marginTop: 0 }}>
        <h2 id="lesson-access-heading">გაკვეთილზე შეერთება</h2>
        <span>{active ? 'გაკვეთილი მიმდინარეობს' : 'ჩაწერე მასწავლებლის კოდი'}</span>
      </div>
      {active && (
        <p role="status">
          {lesson?.classroomName ?? 'გაკვეთილი'} · დასრულება {lesson?.endsAt ? endTimeLabel(lesson.endsAt) : ''}
        </p>
      )}
      {stateError && <p role="alert">{stateError}</p>}
      <form onSubmit={submit}>
        <fieldset disabled={submitting}>
          <label>გაკვეთილის კოდი
            <input
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              maxLength={12}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="მაგ. A7K2Q9"
            />
          </label>
          <button type="submit" className="btn btn-primary">{submitting ? 'შეერთება...' : 'შეერთება'}</button>
        </fieldset>
      </form>
      {message && <p role="status">{message}</p>}
      {joinError && <p role="alert">{joinError}</p>}
    </section>
  );
}
