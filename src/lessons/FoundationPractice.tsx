import { G7_SHORT_REVIEWS } from './content/g7-first-redesign';
import { G6_SHORT_REVIEWS } from './content/g6-redesign-next';
import { REDESIGNED_G5_IDS } from './content/g5-redesign';
import { REDESIGNED_G4_IDS } from './content/g4-redesign';
import {GRADE7_REVIEW_SETS} from './grade7Foundations';
import {GRADE6_REVIEW_SETS} from './grade6Foundations';
import {GRADE5_REVIEW_SETS} from './grade5Foundations';
import { GRADE4_REVIEW_SETS } from './grade4Foundations';
import { useEffect, useState } from 'react';
import { supabaseConfiguration } from '../lib/supabase';
import { usePractice } from '../practice/PracticeProvider';
import { getSubtopic } from '../practice/curriculum';
import { hasTemplates } from '../practice/generator';
import { navigate } from '../router';
import { useStudentSession } from '../student/session';
import { lessonFollowups } from './followups';
import { GRADE2_REVIEW_SETS } from './grade2Foundations';
import { REVIEW_100_SKILLS, REVIEW_COMPARE_SKILLS, REVIEW_ADDITION_SKILLS, REVIEW_SKILLS } from './grade1Foundations';
import { PRACTICE_REFS, lessonHomework, lessonReviewRecommendations, practiceFollowupId, type LessonSkill } from './foundationSkills';

/** Existing own-student follow-up records; these do not claim teacher assignment or mastery. */
export function FoundationPractice({ lessonId, results }: { lessonId: string; results: Partial<Record<LessonSkill, { firstCorrect: number; total: number }>> }) {
  const { startPractice, session } = usePractice();
  const { mode } = useStudentSession();
  const reviewSet: LessonSkill[] | null = GRADE7_REVIEW_SETS[lessonId] ?? GRADE6_REVIEW_SETS[lessonId] ?? GRADE5_REVIEW_SETS[lessonId] ?? GRADE4_REVIEW_SETS[lessonId] ?? GRADE2_REVIEW_SETS[lessonId] ?? (lessonId === 'g1-u12-l5' ? REVIEW_100_SKILLS : lessonId === 'g1-u13-l5' ? REVIEW_COMPARE_SKILLS : lessonId === 'g1-u15-l4' ? REVIEW_ADDITION_SKILLS : lessonId === 'g1-u02-l6' ? REVIEW_SKILLS : null);
  const quiz = reviewSet !== null;
  const recommendations = lessonReviewRecommendations(results, reviewSet ?? [], lessonId !== 'g1-u02-l6' && !GRADE4_REVIEW_SETS[lessonId]);
  const weak = (GRADE5_REVIEW_SETS[lessonId] || GRADE6_REVIEW_SETS[lessonId] || GRADE7_REVIEW_SETS[lessonId]) ? (reviewSet ?? []).filter(skill => {const r=results[skill];return !!r && r.total>0 && r.firstCorrect<r.total;}) : recommendations.weak;
  const insufficient = (GRADE5_REVIEW_SETS[lessonId] || GRADE6_REVIEW_SETS[lessonId] || GRADE7_REVIEW_SETS[lessonId]) ? [] : recommendations.insufficient;
  // Two-question Grade 1 reviews cannot establish two observations per skill.
  // Keep the fixed homework and do not create a large set of speculative follow-ups.
  const shortGrade1Review = ['g1-u02-l6','g1-u12-l5','g1-u13-l5','g1-u15-l4'].includes(lessonId)
    && Object.values(results).every(result => !result || result.total < 2);
  const shortGrade2Review = Boolean(GRADE2_REVIEW_SETS[lessonId]) && Object.values(results).reduce((sum, result) => sum + (result?.total ?? 0), 0) <= 2;
  const shortGrade4Review = Boolean(GRADE4_REVIEW_SETS[lessonId]) && REDESIGNED_G4_IDS.includes(lessonId) && Object.values(results).reduce((sum, result) => sum + (result?.total ?? 0), 0) <= 2;
  const shortGrade5Review = Boolean(GRADE5_REVIEW_SETS[lessonId]) && REDESIGNED_G5_IDS.includes(lessonId) && Object.values(results).reduce((sum, result) => sum + (result?.total ?? 0), 0) <= 2;
  const shortGrade6Review = G6_SHORT_REVIEWS.includes(lessonId);
  const shortReview = shortGrade1Review || shortGrade2Review || shortGrade4Review || shortGrade5Review || shortGrade6Review || G7_SHORT_REVIEWS.includes(lessonId);
  const skills = reviewSet && !shortReview ? [...new Set([...lessonHomework(lessonId), ...weak, ...insufficient])] : lessonHomework(lessonId);
  const skillKey = skills.join(',');
  const client = mode === 'test' ? null : supabaseConfiguration.client;
  const preview = mode === 'test';
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>(skills.length ? 'loading' : 'ready');
  useEffect(() => {
    let live = true;
    const current = skillKey ? skillKey.split(',') as LessonSkill[] : [];
    if (!current.length) { setState('ready'); return () => { live = false; }; }
    if (current.some((skill) => !hasTemplates(PRACTICE_REFS[skill]))) { setState('error'); return () => { live = false; }; }
    setState('loading');
    Promise.all(current.map((skill) => lessonFollowups(client, preview, practiceFollowupId(lessonId, skill))))
      .then(() => { if (live) setState('ready'); })
      .catch(() => { if (live) setState('error'); });
    return () => { live = false; };
  }, [client, preview, lessonId, skillKey, retry]);
  const unfinished = session && !session.completed && !session.exhausted;
  return <div className="lp-followup-note">
    <strong>{quiz ? 'გამეორებისთვის შერჩეული სავარჯიშოები' : 'სავარჯიშოები გაკვეთილის შემდეგ'}</strong>
    <p>კითხვები სავარჯიშოების ბანკიდანაა. ეს მასწავლებლის დავალება ან ათვისების დადასტურება არ არის.</p>
    {shortReview && <p>ორი კითხვა ყველა მიმართულების შესაფასებლად საკმარისი არ არის; აქ ნაჩვენებია ამ გაკვეთილის არსებული სავარჯიშოები.</p>}
    {state === 'loading' && <p role="status">სავარჯიშოები ინახება…</p>}
    {state === 'error' && <p role="alert">სავარჯიშოების შენახვა ვერ მოხერხდა. <button type="button" className="btn btn-ghost btn-small" onClick={() => setRetry((n) => n + 1)}>ხელახლა ცდა</button></p>}
    {state === 'ready' && quiz && skills.length === 0 && (shortReview ? <p>ამ გაკვეთილს ფიქსირებული სავარჯიშოები არ აქვს.</p> : <p>ამ ცდაში არ დაფიქსირებულა შესარჩევი შეცდომა; ეს შედეგი ათვისებას არ ადასტურებს.</p>)}
    {state === 'ready' && skills.length > 0 && <ul>{skills.map((skill) => {
      const ref = PRACTICE_REFS[skill];
      return <li key={skill}><span>{getSubtopic(ref.grade, ref.topicId, ref.subtopicId)?.title ?? skill}{!shortReview && insufficient.includes(skill) ? ' — არასაკმარისი პასუხი; დამატებითი გამეორება' : ''}</span>{' '}
        <button type="button" className="btn btn-ghost btn-small" onClick={() => {
          if (!unfinished) startPractice(ref);
          navigate('/student/practice');
        }}>{unfinished ? 'მიმდინარე ვარჯიში' : 'ვარჯიშის დაწყება'}</button>
      </li>;
    })}</ul>}
  </div>;
}
