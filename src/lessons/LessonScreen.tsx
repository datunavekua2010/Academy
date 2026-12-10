import { useEffect, useState } from 'react';
import { Link, navigate } from '../router';
import { supabaseConfiguration } from '../lib/supabase';
import { getLessonEntry } from './catalog';
import { getLessonContent } from './content';
import { LessonPlayer } from './LessonPlayer';
import { Grade8FirstLesson } from './Grade8FirstLesson';
import { LESSONS_HOME, unitHref } from './routes';

/** Resolves a lesson id to catalog entry + content and renders the player. */
export function LessonScreen({ lessonId, preview = false }: { lessonId: string; preview?: boolean }) {
  const entry = getLessonEntry(lessonId);
  const lesson = entry?.planned ? undefined : getLessonContent(lessonId);

  const client = supabaseConfiguration.client;
  const [accessAllowed, setAccessAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    // Preview/guest browsing and the local test account are not gated by the
    // per-student path; the RPC only applies to authenticated students.
    if (preview || !client || typeof client.rpc !== 'function') {
      setAccessAllowed(true);
      return undefined;
    }
    let cancelled = false;
    setAccessAllowed(null);
    void (async () => {
      try {
        const { data, error } = await client.rpc('student_can_access_lesson', { p_lesson_id: lessonId });
        if (cancelled) return;
        setAccessAllowed(error ? false : data === true);
      } catch {
        if (!cancelled) setAccessAllowed(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [lessonId, preview, client]);

  // Record lesson completion for authenticated students so the learning path advances.
  useEffect(() => {
    if (preview || !client || typeof client.rpc !== 'function' || accessAllowed !== true || !lessonId) return undefined;
    void (async () => { try { await client.rpc('record_lesson_completion', { p_lesson_id: lessonId }); } catch {} })();
    return undefined;
  }, [preview, client, accessAllowed, lessonId]);

  // The player is a full-screen focus view: stop the page behind from scrolling.
  useEffect(() => {
    if (!entry || !lesson || accessAllowed !== true) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [entry, lesson, accessAllowed]);

  if (!entry) {
    return (
      <div className="student-page">
        <div className="notfound-card">
          <h1>გაკვეთილი ვერ მოიძებნა.</h1>
          <Link to={LESSONS_HOME} className="btn btn-primary" style={{ marginTop: 14 }}>
            გაკვეთილებზე დაბრუნება
          </Link>
        </div>
      </div>
    );
  }
  if (!lesson) {
    return (
      <div className="student-page">
        <div className="notfound-card">
          <span className="eyebrow">
            <span className="eyebrow-dot" /> {entry.code}
          </span>
          <h1>{entry.title}</h1>
          <p>{entry.planned ? 'ეს გაკვეთილი სასწავლო გეგმის წინასწარი მონახაზია და ჯერ მზად არ არის.' : 'ეს გაკვეთილი ჯერ მზად არ არის. მალე დაემატება.'}</p>
          {entry.planned && <p>დაგეგმილი საშინაო ქვეთემები: {entry.homeworkRefs?.map(ref => `${ref.code} — ${ref.title}`).join('; ')}. ეს განაწილება და შესაბამისობა ეროვნულ სასწავლო გეგმასთან, ასევე U14–U16 კითხვები და პასუხები შემოწმებას საჭიროებს; დავალებები ავტომატურად არ ინიშნება.</p>}
          <Link to={unitHref(entry.unitId)} className="btn btn-primary" style={{ marginTop: 14 }}>
            ბლოკის გაკვეთილებზე დაბრუნება
          </Link>
        </div>
      </div>
    );
  }
  if (accessAllowed === false) {
    return (
      <div className="student-page">
        <div className="notfound-card">
          <h1>ეს გაკვეთილი ჯერ არ არის შენს გზაზე</h1>
          <p>დაუბრუნდი სასწავლო გზას და გაიარე წინა თემები</p>
          <button type="button" className="btn btn-primary" style={{ marginTop: 14, minHeight: 56 }} onClick={() => navigate('/student')}>
            სასწავლო გზაზე დაბრუნება
          </button>
        </div>
      </div>
    );
  }
  if (accessAllowed !== true) {
    return null;
  }
  if (/^g8-u(?:0[1-9]|1[0-6])-l[1-5]$/.test(lesson.id)) return <Grade8FirstLesson key={lesson.id} entry={entry} backTo={unitHref(entry.unitId)} preview={preview} />;
  return <LessonPlayer key={lesson.id} entry={entry} lesson={lesson} backTo={unitHref(entry.unitId)} preview={preview} />;
}
