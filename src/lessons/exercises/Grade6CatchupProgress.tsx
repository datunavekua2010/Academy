import {usePractice} from '../../practice/PracticeProvider';
import {navigate} from '../../router';
import {getLessonProgress,useLessonProgress} from '../progress';
import {GRADE6_LABEL,GRADE6_PRACTICE,GRADE6_TERM1_SKILLS,type Grade6Skill} from '../grade6Foundations';
import {selectGrade6Catchup} from '../grade6Catchup';
import {FoundationPractice} from '../FoundationPractice';
import type {LessonSkill} from '../foundationSkills';
import {lessonHref} from '../routes';
import {getLessonEntry} from '../catalog';

type Results=Partial<Record<LessonSkill,{firstCorrect:number;total:number}>>;
export function Grade6CatchupProgress({lessonId,mode,results,preview}:{lessonId:string;mode:'progress'|'unfinished'|'summary';results:Results;preview:boolean}){
 const {progressFor,progressForAssignment,assignments,startPractice,session}=usePractice();const history=useLessonProgress(preview);
 if(preview)return <p>პირადი შედეგების სანახავად შედი ანგარიშით.</p>;
 const active=session&&!session.completed&&!session.exhausted;
 const pending=(assignments??[]).filter(a=>a.ref.grade===6&&GRADE6_TERM1_SKILLS.some(s=>{const r=GRADE6_PRACTICE[s];return r.topicId===a.ref.topicId&&r.subtopicId===a.ref.subtopicId})&&!progressForAssignment(a).completed);
 const scores=Object.fromEntries(GRADE6_TERM1_SKILLS.map(s=>[s,progressFor(GRADE6_PRACTICE[s])]));
 const selected=selectGrade6Catchup({scores,progress:history,assigned:pending.map(a=>a.ref)});
 const belowFull=GRADE6_TERM1_SKILLS.filter(s=>scores[s].attempts>0&&scores[s].bestScore<100);
 const started=Array.from({length:22},(_,i)=>`g6-u20-l${i+1}`).filter(id=>getLessonProgress(history,id)?.status==='started');
 const show=(skill:Grade6Skill)=>{const value=scores[skill];const misses=selected.missed[skill]??0;return <li key={skill}>{GRADE6_LABEL[skill]} — {value.attempts?`${value.bestScore}/100`:'ამ სავარჯიშოს შედეგი ჯერ არ არის'}{misses>1?' · წინა შემოწმებების პასუხებში რამდენიმე შეცდომა':misses===1?' · ერთი წინა შეცდომა; დამატებითი ცდა შეიძლება დაგეხმაროს':''}{' '}<button type="button" className="btn btn-ghost btn-small" onClick={()=>{if(!active)startPractice(GRADE6_PRACTICE[skill]);navigate('/student/practice')}}>{active?'მიმდინარე ვარჯიში':'ვარჯიშის დაწყება'}</button></li>};
 return <section><p>ეს არის ამ მოწყობილობაზე შენახული გაკვეთილებისა და ხელმისაწვდომი სავარჯიშოების შედეგები; ისინი ცოდნის სრულ ათვისებას არ ადასტურებს.</p>
 {active&&<p><button type="button" className="btn btn-ghost" onClick={()=>navigate('/student/practice')}>დაუბრუნდი მიმდინარე ვარჯიშს</button></p>}
 {pending.length>0&&<><p>დაუსრულებელი დავალებები:</p><ul>{pending.map(a=><li key={a.id}>{a.title??a.ref.subtopicId}{' '}<button type="button" className="btn btn-ghost btn-small" onClick={()=>{if(!active)startPractice(a.ref,a);navigate('/student/practice')}}>{active?'მიმდინარე ვარჯიში':'დავალების დაწყება'}</button></li>)}</ul></>}
 {started.length>0&&<><p>დაწყებული, მაგრამ დაუსრულებელი გაკვეთილები:</p><ul>{started.map(id=><li key={id}><a href={`#${lessonHref(id)}`}>{getLessonEntry(id)?.title??id}</a></li>)}</ul></>}
 {selected.evidence?<><p>შესაძლო შემდეგი ნაბიჯები (დაუწყებელი ცალკეა აღნიშნული):</p><ul>{selected.selected.map(show)}</ul></>:<p>ამ საკითხებზე არასრული ან დაუწყებელი სავარჯიშო არ ჩანს. სურვილისამებრ სცადე შერეული გამოწვევა.</p>}
 {mode==='summary'&&<>{belowFull.length>0&&<details><summary>ყველა ნავარჯიშები თემა სრული ქულის გარეშე ({belowFull.length})</summary><ul>{belowFull.map(show)}</ul></details>}<p>საშინაო დავალება: დაუბრუნდი არასრულ ან დამატებით პრაქტიკას საჭირო თემებში.</p><FoundationPractice lessonId={lessonId} results={results}/></>}
 </section>;
}
