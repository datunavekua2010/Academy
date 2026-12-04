import { useEffect, useState } from 'react';
import { supabaseConfiguration } from '../lib/supabase';
import { getLessonEntry } from './catalog';
import { getSubtopic } from '../practice/curriculum';
import { usePractice } from '../practice/PracticeProvider';
import { navigate } from '../router';
import { useStudentSession } from '../student/session';
import { hasLessonPracticeMapping, lessonFollowups, type LessonFollowup } from './followups';

/** Creates one bank follow-up after the local lesson check; not verified completion. */
export function LessonFollowup({ lessonId }: { lessonId: string }) {
  const { mode } = useStudentSession();
  const { startPractice, session } = usePractice();
  const [state, setState] = useState<'loading' | 'error' | 'ready'>('loading');
  const [followup, setFollowup] = useState<LessonFollowup | null>(null);
  const [retry, setRetry] = useState(0);
  const mapped = hasLessonPracticeMapping(lessonId);
  const client = mode === 'test' ? null : supabaseConfiguration.client;
  useEffect(() => {
    if (!mapped) return;
    let alive = true;
    setState('loading');
    lessonFollowups(client, mode === 'test', lessonId).then((rows) => {
      const row = rows.find((item) => item.lessonId === lessonId);
      if (!row) throw new Error('Unavailable');
      if (alive) { setFollowup(row); setState('ready'); }
    }).catch(() => { if (alive) setState('error'); });
    return () => { alive = false; };
  }, [client, lessonId, mapped, mode, retry]);

  if (!mapped) return <p className="lp-followup-note">ამ გაკვეთილისთვის სავარჯიშოების შესაბამისობა ჯერ არ არის დადასტურებული.</p>;
  if (state === 'loading') return <p className="lp-followup-note" role="status">სავარჯიშო მზადდება…</p>;
  if (state === 'error' || !followup) return <div className="lp-followup-note" role="alert">სავარჯიშო ვერ შეინახა. <button type="button" className="btn btn-ghost btn-small" onClick={() => setRetry((n) => n + 1)}>ხელახლა ცდა</button></div>;
  const title = getSubtopic(followup.grade, followup.topicId, followup.subtopicId)?.title;
  const unfinished = session && !session.completed && !session.exhausted && !session.diagnosticDone;
  return <div className="lp-followup-note" role="status">
    <strong>გაკვეთილის შემდეგი სავარჯიშო: {title}</strong>
    <p>კითხვები ჩვენი სავარჯიშოების ბანკიდანაა. ეს არ არის მასწავლებლის დავალება ან ცოდნის დადასტურება.</p>
    <button type="button" className="btn btn-primary btn-small" onClick={() => {
      if (!unfinished) startPractice({ grade: followup.grade, topicId: followup.topicId, subtopicId: followup.subtopicId });
      navigate('/student/practice');
    }}>{unfinished ? 'მიმდინარე ვარჯიშის გაგრძელება' : 'სავარჯიშოს დაწყება'}</button>
  </div>;
}

/** Saved post-lesson practice is separate from teacher-issued assignments. */
export function SavedLessonFollowups() {
  const { mode } = useStudentSession();
  const { attempts, session, startPractice } = usePractice();
  const [items, setItems] = useState<LessonFollowup[]>([]);
  const client = mode === 'test' ? null : supabaseConfiguration.client;
  useEffect(() => {
    let alive = true;
    lessonFollowups(client, mode === 'test').then((rows) => {
      // These unversioned IDs refer to removed content, not its replacements.
      if (alive) setItems(rows.filter((row) => !/^g1-u0[12]-l[1-6]$/.test(row.lessonId)));
    }).catch(() => { if (alive) setItems([]); });
    return () => { alive = false; };
  }, [client, mode]);
  if (!items.length) return null;
  const unfinished = session && !session.completed && !session.exhausted && !session.diagnosticDone;
  return <section className="dash-card lesson-followups" aria-labelledby="lesson-followups-title">
    <h2 id="lesson-followups-title">გაკვეთილის შემდეგ სავარჯიშოები</h2>
    <p>ეს სავარჯიშოები მასწავლებლის დავალებებისგან განცალკევებულია. შედეგი სერვერზე შეფასებული არ არის.</p>
    <ul>{items.map((item) => {
      const attempted = attempts.some((a) => a.ref.grade === item.grade && a.ref.topicId === item.topicId && a.ref.subtopicId === item.subtopicId && Date.parse(a.finishedAt) >= Date.parse(item.createdAt));
      return <li key={item.lessonId}><span><strong>{getSubtopic(item.grade, item.topicId, item.subtopicId)?.title}</strong><small>{getLessonEntry(item.lessonId.split('@')[0])?.title} · {attempted ? 'ვარჯიში დაფიქსირდა (დაუდასტურებელი)' : 'სავარჯიშო გელოდება'}</small></span><button type="button" className="btn btn-ghost btn-small" onClick={() => {
        if (!unfinished) startPractice({ grade: item.grade, topicId: item.topicId, subtopicId: item.subtopicId });
        navigate('/student/practice');
      }}>{unfinished ? 'მიმდინარე ვარჯიში' : 'ვარჯიში'}</button></li>;
    })}</ul>
  </section>;
}
