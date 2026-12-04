import { useMemo } from 'react';
import { usePractice } from '../practice/PracticeProvider';
import { Link, navigate } from '../router';
import { getLessonEntry } from '../lessons/catalog';
import { lessonHref } from '../lessons/routes';
import { lessonForSkill } from './explanations';
import { buildSkillEvidence } from './evidence';
import { recommendNext } from './recommend';
import { SKILL_REFS, freshFinding, validSkillRef } from './diagnostic';
import { grade1Recommendation } from './grade1-diagnostic';
import { getSubtopic } from '../practice/curriculum';
import './adaptive.css';

/** Augments, but never changes, the saved topic-order snapshot. */
export function AdaptivePath() {
 const {attempts,grade,session,startPractice,preview,diagnosticFinding,grade1Finding} = usePractice();
 const evidence = useMemo(()=>buildSkillEvidence(attempts).filter(item=>item.ref.grade===grade),[attempts,grade]);
 const next = useMemo(()=>{
  const recommendation = recommendNext(evidence);
  if(grade===1 && grade1Finding) {
   const ref=grade1Recommendation(grade1Finding); const title=ref && getSubtopic(ref.grade,ref.topicId,ref.subtopicId)?.title;
   if(ref && title) return {ref,title,kind:'prerequisite' as const,reason:'მოკლე შემოწმებაში ეს საკითხი დამატებითი ვარჯიშისთვის გამოჩნდა; ეს არ არის საბოლოო დასკვნა.'};
  }
  if (diagnosticFinding && diagnosticFinding.target.grade===grade && freshFinding(diagnosticFinding) && diagnosticFinding.skill!=='application') {
   const ref=SKILL_REFS[diagnosticFinding.skill];
   const title=getSubtopic(ref.grade,ref.topicId,ref.subtopicId)?.title;
   if(title && validSkillRef(ref)) return {ref,title,kind:'prerequisite' as const,reason:'მოკლე შემოწმებაში ეს საკითხი დამატებითი ვარჯიშისთვის გამოჩნდა; ეს არ არის საბოლოო დასკვნა.'};
  }
  return recommendation;
 },[evidence,grade,diagnosticFinding,grade1Finding]);
 if (preview) return null;
 const lesson = next && lessonForSkill(next.ref);
 const pending = session && !session.completed && !session.diagnosticDone;
 return <section className="adaptive-card" aria-labelledby="adaptive-heading">
  <h3 id="adaptive-heading">შემდეგი ნაბიჯი</h3>
  <p>რჩევა შეიძლება ეფუძნებოდეს ვარჯიშების პასუხებს ან მოკლე შემოწმების შედეგს და არა მხოლოდ სესიის ქულას. ეს ჯერ ცოდნის საბოლოო შეფასება არ არის.</p>
  {next ? <><strong>{next.title}</strong><p>{next.reason}</p>
    {next.kind==='diagnostic' && <p>მეტი ინფორმაცია ჯერ არ გვაქვს; ეს ჩვეულებრივი ვარჯიშია, არა დიაგნოსტიკური შემოწმება.</p>}
    <button type="button" className="btn btn-primary btn-small" onClick={()=>{if(!pending)startPractice(next.ref);navigate('/student/practice');}}>{pending?'მიმდინარე ვარჯიშის გაგრძელება':'ვარჯიშის დაწყება'}</button>
    {lesson && getLessonEntry(lesson) && <p><Link to={lessonHref(lesson)}>შესაბამისი გაკვეთილი →</Link></p>}
  </> : <p>ჯერ საკმარისი მონაცემი არ არის კონკრეტული რჩევისთვის. აირჩიე ნებისმიერი საკითხი და ივარჯიშე.</p>}
  {evidence.length>0 && <details><summary>რა ჩანს ჩემს პასუხებში?</summary><ul>{evidence.map(item=><li key={item.key}><strong>{item.title}</strong> · {item.status==='insufficient'?'ჯერ ცოტა პასუხია':item.status==='developing'?'დამატებითი ვარჯიში გამოგადგება':item.status==='revision'?'სურვილისამებრ გამეორება':'ბოლო პასუხები დამაიმედებელია'} · {item.recentCorrect}/{item.recentTotal} ბოლო პასუხი{item.previousTotal>=5 && <> · მანამდე {item.previousCorrect}/{item.previousTotal}</>}</li>)}</ul></details>}
 </section>;
}
