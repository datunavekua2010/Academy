import {useState} from 'react';
import {usePractice} from '../../practice/PracticeProvider';
import {navigate} from '../../router';
import {GRADE7_LABEL,type Grade7Skill} from '../grade7Foundations';
import {selectTerm2} from '../grade7Term2';
import type {Grade7Snapshot} from '../grade7Catchup';
import type {LessonSkill} from '../foundationSkills';
import {FoundationPractice} from '../FoundationPractice';
import {lessonHref} from '../routes';
import {getLessonProgress} from '../progress';
import {getLessonEntry} from '../catalog';
import {bank7} from '../content/g7-bank';
import {ResponseInput} from './ResponseInput';
import {evaluateAnswer} from '../check';
import type {AnswerInput} from '../types';
type Results=Partial<Record<LessonSkill,{firstCorrect:number;total:number}>>;
export function Grade7Term2Progress({lessonId,mode,snapshot,focus,onFocus,results,practiceMisses,preview}:{lessonId:string;mode:'plan'|'select'|'outstanding'|'summary';snapshot:Grade7Snapshot;focus?:Grade7Skill;onFocus?:(s:Grade7Skill)=>void;results:Results;practiceMisses:Partial<Record<Grade7Skill,number>>;preview:boolean}){
 const {assignments,progressForAssignment,startPractice,session}=usePractice();
 if(preview)return <p>პირადი შედეგების სანახავად შედი ანგარიშით.</p>;
 const selected=selectTerm2(snapshot),pending=(assignments??[]).filter(a=>a.ref.grade===7&&snapshot.assigned.some(ref=>ref.topicId===a.ref.topicId&&ref.subtopicId===a.ref.subtopicId)&&!progressForAssignment(a).completed),active=session&&!session.completed&&!session.exhausted;
 const started=Array.from({length:17},(_,i)=>`g7-u20-l${i+27}`).filter(id=>getLessonProgress(snapshot.progress,id)?.status==='started');
 const merged:Results={...results};for(const skill of [...selected.priorities,...Object.keys(practiceMisses) as Grade7Skill[]]){const r=merged[skill];if(!r||r.firstCorrect===r.total)merged[skill]={firstCorrect:0,total:1}}
 return <section><p>დაწყებული სამუშაო და ხელმისაწვდომი შედეგები; ერთი სწორი პასუხი სრულ ათვისებას არ ადასტურებს.</p>
 {started.length>0&&<><h3>დაუსრულებელი გაკვეთილები</h3><ul>{started.map(id=><li key={id}><a href={`#${lessonHref(id)}`}>{getLessonEntry(id)?.title??id}</a></li>)}</ul></>}
 {pending.length>0&&<><h3>დაუსრულებელი დავალებები</h3><ul>{pending.map(a=><li key={a.id}>{a.title??a.ref.subtopicId} <button type="button" onClick={()=>{if(!active)startPractice(a.ref,a);navigate('/student/practice')}}>{active?'მიმდინარე ვარჯიში':'დავალების გაგრძელება'}</button></li>)}</ul></>}
 {selected.below.length>0&&<><h3>სრული ქულის გარეშე</h3><ul>{selected.below.map(s=><li key={s}>{GRADE7_LABEL[s]} — {snapshot.scores[s]?.lastScore??snapshot.scores[s]?.bestScore}/100</li>)}</ul></>}
 {selected.priorities.length>0?<><h3>პრიორიტეტები</h3><ol>{selected.priorities.map(s=><li key={s}>{GRADE7_LABEL[s]} {mode==='select'&&onFocus&&<button type="button" aria-pressed={focus===s} onClick={()=>onFocus(s)}>ამ თემის არჩევა</button>}</li>)}</ol></>:<p>{selected.leastSecure?'დაუსრულებელი ან სრული ქულის გარეშე სამუშაო არ ჩანს; ხელმისაწვდომ შედეგებში ყველაზე დაბალი შედეგის საკითხია '+GRADE7_LABEL[selected.leastSecure]+'.':'პრიორიტეტის შესარჩევად ჯერ არ არის საკმარისი შედეგი.'}</p>}
 {mode==='summary'&&<><h3>ამ გაკვეთილის დამოუკიდებელი ცდები</h3>{Object.keys(results).length?<ul>{Object.entries(results).map(([s,r])=><li key={s}>{GRADE7_LABEL[s as Grade7Skill]??s}: {r!.firstCorrect}/{r!.total} პირველ ცდაზე</li>)}</ul>:<p>დამოუკიდებელი შედეგი ჯერ არ არის.</p>}<p>სრული ქულა კონკრეტულ სავარჯიშოთა ნაკრებს ეხება და მთელი ცნების ათვისებას არ ადასტურებს.</p><FoundationPractice lessonId={lessonId} results={merged}/></>}
 </section>;
}
export function Grade7Term2Game({onRecord,results}:{onRecord:(s:Grade7Skill,correct:boolean)=>void;results:Results}){
 const skills:Grade7Skill[]=['g7U08_6','g7U10_4','g7U12_2','g7U13_5'];const [selected,setSelected]=useState<Grade7Skill|null>(null);const [values,setValues]=useState<Partial<Record<Grade7Skill,AnswerInput>>>({});const [message,setMessage]=useState<Partial<Record<Grade7Skill,string>>>({});const [done,setDone]=useState<Grade7Skill[]>([]);
 const item=selected?bank7(selected,44000+skills.indexOf(selected),'check','game-choice'):null;
 return <section><p>აირჩიე გამოწვევების რიგი; არ არის ქულათა ცხრილი ან შეჯიბრი.</p><div role="group" aria-label="გამოწვევები">{skills.map(s=><button type="button" key={s} aria-pressed={selected===s} onClick={()=>setSelected(s)}>{GRADE7_LABEL[s]}{done.includes(s)?' ✓':''}</button>)}</div>{item&&selected&&<section><p>{item.prompt}</p><ResponseInput response={item.response} value={values[selected]??''} onChange={value=>setValues(v=>({...v,[selected]:value}))} onSubmit={()=>{}} disabled={done.includes(selected)} label={item.prompt}/><button type="button" disabled={done.includes(selected)} onClick={()=>{const r=evaluateAnswer(item,values[selected]??'');if(r.verdict==='incomplete'){setMessage(m=>({...m,[selected]:'ჯერ აირჩიე პასუხი.'}));return}if(!results[selected])onRecord(selected,r.verdict==='correct');if(r.verdict==='correct'){setDone(d=>[...d,selected]);setMessage(m=>({...m,[selected]:`სწორია! ${item.explanation}`}))}else setMessage(m=>({...m,[selected]:`კიდევ სცადე. ${item.hints[1]}`}))}}>შემოწმება</button><p role="status">{message[selected]}</p></section>}</section>;
}
