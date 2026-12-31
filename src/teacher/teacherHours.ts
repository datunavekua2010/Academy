import { useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

/** Teachers can open exercises only in this daily window, Tbilisi time. */
export const EXERCISES_OPEN_MINUTE = 9 * 60;
export const EXERCISES_CLOSE_MINUTE = 14 * 60 + 30;
const TIME_ZONE = 'Asia/Tbilisi';
const CHECK_EVERY_MS = 30_000;

/** Minutes since midnight in Tbilisi, as a whole number. */
export function tbilisiMinute(now: Date): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? 0);
  return (hour % 24) * 60 + minute;
}

/** Open from 09:00 up to (not including) 14:30 Tbilisi time. */
export function teacherExercisesOpen(now: Date = new Date()): boolean {
  const minute = tbilisiMinute(now);
  return minute >= EXERCISES_OPEN_MINUTE && minute < EXERCISES_CLOSE_MINUTE;
}

/** Re-checks the window while the page stays open, so the lock closes and opens on time. */
export function useTeacherExercisesOpen(): boolean {
  const [open, setOpen] = useState(() => teacherExercisesOpen());
  useEffect(() => {
    const id = window.setInterval(() => setOpen(teacherExercisesOpen()), CHECK_EVERY_MS);
    return () => window.clearInterval(id);
  }, []);
  return open;
}

/** Server gate for the exercise page. A signed-in teacher asks the database
 * RPC `teacher_exercises_open`. The server answer is authoritative; a missing
 * teacher session or a failed call counts as closed. Preview has no client and
 * uses the local clock. */
export function useTeacherExercisesGate(client: SupabaseClient | null): boolean {
  const local = useTeacherExercisesOpen();
  const [server, setServer] = useState<'checking' | 'open' | 'closed'>('checking');
  useEffect(() => {
    if (!client) return;
    let alive = true;
    setServer('checking');
    const check = async () => {
      try {
        const { data, error } = await client.rpc('teacher_exercises_open');
        if (alive) setServer(!error && data === true ? 'open' : 'closed');
      } catch {
        if (alive) setServer('closed');
      }
    };
    void check();
    const id = window.setInterval(() => void check(), CHECK_EVERY_MS);
    return () => { alive = false; window.clearInterval(id); };
  }, [client]);
  return client ? server === 'open' : local;
}
