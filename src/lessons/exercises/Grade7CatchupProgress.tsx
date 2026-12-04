import {usePractice} from '../../practice/PracticeProvider';
import {navigate} from '../../router';
import {getLessonProgress,useLessonProgress} from '../progress';
import {GRADE7_LABEL,GRADE7_PRACTICE,GRADE7_TERM1_SKILLS,type Grade7Skill} from '../grade7Foundations';
import {selectGrade7Catchup} from '../grade7Catchup';
import {FoundationPractice} from '../FoundationPractice';
import type {LessonSkill} from '../foundationSkills';
import {lessonHref} from '../routes';
import {getLessonEntry} from '../catalog';
type Results=Partial<Record<LessonSkill,{firstCorrect:number;total:number}>>;
export function Grade7CatchupProgress({lessonId,mode,results,practiceMisses,preview}:{lessonId:string;mode:'progress'|'summary';results:Results;practiceMisses:Partial<Record<Grade7Skill,number>>;preview:boolean}){
 const {progressFor,progressForAssignment,assignments,session,startPractice}=usePractice();const history=useLessonProgress(preview);
 if(preview)return <p>პირადი შედეგების სანახავად შედი ანგარიშით.</p>;
 const pending=(assignments??[]).filter(a=>a.ref.grade===7&&GRADE7_TERM1_SKILLS.some(s=>{const ref=GRADE7_PRACTICE[s];return ref.topicId===a.ref.topicId&&ref.subtopicId===a.ref.subtopicId})&&!progressForAssignment(a).completed);
 const scores=Object.fromEntries(GRADE7_TERM1_SKILLS.map(s=>[s,progressFor(GRADE7_PRACTICE[s])]));const selected=selectGrade7Catchup({scores,progress:history,assigned:pending.map(a=>a.ref)});
 const started=Array.from({length:25},(_,i)=>`g7-u20-l${i+1}`).filter(id=>getLessonProgress(history,id)?.status==='started');
 const active=session&&!session.completed&&!session.exhausted;
 const merged:Results={...results};for(const skill of [...selected.priorities,...Object.keys(practiceMisses) as Grade7Skill[]]){const current=merged[skill];if(!current||current.firstCorrect===current.total)merged[skill]={firstCorrect:0,total:1};}
 return <section><p>სია ეფუძნება ამ მოწყობილობაზე შენახულ გაკვეთილებსა და ხელმისაწვდომ პრაქტიკის შედეგებს. ისტორიული შეცდომა ან ერთი სწორი პასუხი ათვისებას არ ადასტურებს.</p>
 {started.length>0&&<><p>დაწყებული, მაგრამ დაუსრულებელი გაკვეთილები:</p><ul>{started.map(id=><li key={id}><a href={`#${lessonHref(id)}`}>{getLessonEntry(id)?.title??id}</a></li>)}</ul></>}
 {pending.length>0&&<><p>დაუსრულებელი დავალებები:</p><ul>{pending.map(a=><li key={a.id}>{a.title??a.ref.subtopicId} <button type="button" onClick={()=>{if(!active)startPractice(a.ref,a);navigate('/student/practice')}}>{active?'მიმდინარე ვარჯიში':'დავალების დაწყება'}</button></li>)}</ul></>}
 {selected.evidence?<><p>პრიორიტეტები (წინა შეცდომები და სრული ქულის გარეშე პრაქტიკა):</p><ul>{selected.priorities.map(s=><li key={s}>{GRADE7_LABEL[s]}{selected.below.includes(s)?` — ბოლო ქულა ${scores[s].lastScore??scores[s].bestScore}/100`:''}{selected.missed[s]?` — წინა პირველ ცდებზე შეცდომა: ${selected.missed[s]}`:''}</li>)}</ul></>:<p>დაუსრულებელი სამუშაო ან შესარჩევი შეცდომა არ ჩანს; შეთავაზებული მაგალითები მხოლოდ სურვილისამებრ გამეორებაა და ათვისებას არ ადასტურებს.</p>}
 {mode==='summary'&&<>{Object.keys(practiceMisses).length>0&&<><p>ამ გაკვეთილის სავარჯიშოებში განმეორებითი ცდა დაგჭირდა:</p><ul>{Object.entries(practiceMisses).map(([skill,count])=><li key={skill}>{GRADE7_LABEL[skill as Grade7Skill]}: {count}</li>)}</ul></>}<p>ამ გაკვეთილის დამოუკიდებელი პირველი ცდები:</p><ul>{Object.entries(results).map(([s,r])=><li key={s}>{GRADE7_LABEL[s as Grade7Skill]??s}: {r!.firstCorrect}/{r!.total}</li>)}</ul><p>დაუბრუნდი ქვემოთ ჩამოთვლილ თემებს; წინა შეცდომები რჩება ხილული და არ ნიშნავს, რომ თემა ვერ ისწავლე.</p><FoundationPractice lessonId={lessonId} results={merged}/></>}
 </section>;
}
