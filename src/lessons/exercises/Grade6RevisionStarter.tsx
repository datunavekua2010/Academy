import {useState} from 'react';
import {bank6} from '../content/g6-first-lessons';
import {evaluateAnswer} from '../check';
import {GRADE6_LABEL,type Grade6Skill} from '../grade6Foundations';
import {ResponseInput} from './ResponseInput';
import type {AnswerInput} from '../types';
const skills:Grade6Skill[]=['g6U01_4','g6U02_7','g6U04_6','g6U05_6','g6U07_1','g6U10_10'];
/** One optional chosen first attempt is passed back to the player for skill evidence. */
export function Grade6RevisionStarter({preview,onRecord}:{preview:boolean;onRecord:(skill:Grade6Skill,correct:boolean)=>void}){
 const [skill,setSkill]=useState<Grade6Skill|null>(null);const [value,setValue]=useState<AnswerInput>('');const [note,setNote]=useState('');const [done,setDone]=useState(false);
 const item=skill?bank6(skill,70001,'check','starter'):null;
 return <section><p>აირჩიე ერთი საწყისი კითხვა. პასუხი პირველი ცდის შედეგებში ჩაიწერება; სურვილის შემთხვევაში შეგიძლია ეს ნაბიჯი გამოტოვო.</p><label>თემა <select aria-label="საწყისი თემა" value={skill??''} disabled={preview||done} onChange={e=>{setSkill(e.target.value as Grade6Skill||null);setValue('');setNote('')}}><option value="">აირჩიე</option>{skills.map(s=><option key={s} value={s}>{GRADE6_LABEL[s]}</option>)}</select></label>{item&&<><p>{item.prompt}</p><ResponseInput response={item.response} value={value} onChange={setValue} onSubmit={()=>{}} disabled={preview||done} label={item.prompt}/><button type="button" disabled={preview||done} onClick={()=>{const v=evaluateAnswer(item,value);if(v.verdict==='incomplete'){setNote('ჯერ აირჩიე პასუხი.');return}setDone(true);setNote(v.verdict==='correct'?`სწორია! ${item.explanation}`:`ამ კითხვას მოგვიანებით დაუბრუნდი. ${item.explanation}`);onRecord(skill!,v.verdict==='correct')}}>პასუხის შემოწმება</button></>}<p role="status">{note}</p></section>;
}
