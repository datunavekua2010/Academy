import {useState} from 'react';
import {GRADE7_LABEL,GRADE7_REVIEW_SETS,type Grade7Skill} from '../grade7Foundations';
import {FoundationPractice} from '../FoundationPractice';
import {evaluateAnswer} from '../check';
import {ResponseInput} from './ResponseInput';
import {VisualView} from './Visuals';
import {RichText} from '../RichText';
import type {AttemptState} from '../attempt';
import type {LessonSkill} from '../foundationSkills';
import type {Activity,AnswerInput,QuestionActivity} from '../types';
function Retry({item}:{item:QuestionActivity}){
 const [value,setValue]=useState<AnswerInput>('');const [message,setMessage]=useState('');const [done,setDone]=useState(false);
 return <section><h3>{GRADE7_LABEL[item.skill as Grade7Skill]}</h3><p><RichText text={item.prompt}/></p>{item.visual&&<VisualView spec={item.visual}/>}<ResponseInput response={item.response} value={value} onChange={setValue} onSubmit={()=>{}} disabled={done} label={item.prompt}/><button type="button" disabled={done} onClick={()=>{const r=evaluateAnswer(item,value);if(r.verdict==='correct'){setDone(true);setMessage(`სწორია! ${item.explanation}`)}else setMessage(r.verdict==='incomplete'?'ჯერ უპასუხე კითხვას.':`კიდევ სცადე. ${item.explanation}`)}}>ხელახლა შემოწმება</button><p role="status">{message}</p><details><summary>მეთოდის ნახვა</summary><p><RichText text={item.explanation}/></p></details></section>;
}
export function Grade7Review({lessonId,mode,activities,attempts,results,preview}:{lessonId:string;mode:'summary'|'remediation';activities:Activity[];attempts:Record<string,AttemptState>;results:Partial<Record<LessonSkill,{firstCorrect:number;total:number}>>;preview:boolean}){
 if(preview)return <p>შედეგების სანახავად საჭიროა ანგარიშით შესვლა.</p>;
 const missed=activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check'&&!!attempts[a.id]&&!attempts[a.id].firstTry);
 const grouped=GRADE7_REVIEW_SETS[lessonId].map(skill=>({skill,items:missed.filter(item=>item.skill===skill)})).filter(group=>group.items.length>0);
 const list=<ul>{GRADE7_REVIEW_SETS[lessonId].map(skill=>{const r=results[skill];return <li key={skill}>{GRADE7_LABEL[skill]}: {r?`${r.firstCorrect}/${r.total} პირველ ცდაზე${r.firstCorrect<r.total?' — დამატებითი გამეორება შეიძლება დაგეხმაროს':' — ამ კითხვებში უშეცდომოდ'}`:'ჩანაწერი არ არის'}</li>})}</ul>;
 const categories:Record<string,Array<[string,(s:Grade7Skill)=>boolean]>>={
  'g7-u20-l43':[['ალბათობა',s=>/^g7U12_[1-5]$/.test(s)],['დათვლის მეთოდები',s=>/^g7U12_[6-8]$/.test(s)],['ლოგიკა',s=>s.startsWith('g7U13_')]],
  'g7-u20-l52':[['წრფეები და კუთხეები',s=>/^g7U14_[1-4]$/.test(s)],['წრეწირის თვისებები',s=>/^g7U14_(5|6|7|8|9|10|13)$/.test(s)],['წრის ზომები',s=>/^g7U14_(11|12)$/.test(s)]],
  'g7-u20-l57':[['კუთხეები',s=>/^g7U15_[2-4]$/.test(s)],['სამკუთხედის უტოლობა',s=>s==='g7U15_5'],['ტოლობა',s=>s==='g7U15_7'],['მსგავსება',s=>s==='g7U15_8'||s==='g7D_triangleCorrespondence'||s==='g7D_triangleCalculation'],['თეორემების გამოყენება',s=>/^g7U15_(9|10|11)$/.test(s)]]
 };
 const categoryList=categories[lessonId]?.map(([label,match])=>{let first=0,total=0;for(const skill of GRADE7_REVIEW_SETS[lessonId].filter(match)){const r=results[skill];if(r){first+=r.firstCorrect;total+=r.total}}return <li key={label}>{label}: {total?`${first}/${total} პირველ ცდაზე`:'ჩანაწერი არ არის'}</li>});
 if(mode==='summary')return <section><p>შედეგი აღწერს მხოლოდ ამ კითხვების პირველ ცდებს და არ ადასტურებს სრულ ათვისებას.</p>{categoryList&&<ul>{categoryList}</ul>}{list}<p>საშინაო დავალება: შეცდომით შესრულებული თემების გამეორება ცალკე პრაქტიკაში.</p><FoundationPractice lessonId={lessonId} results={results}/></section>;
 return <section><p>შეცდომები სწავლის შესაძლებლობაა. ხელახალი ცდა პირველ შედეგს არ ცვლის.</p>{list}{missed.length?grouped.map(group=><section key={group.skill}><h3>{GRADE7_LABEL[group.skill]}</h3>{group.items.map(item=><Retry key={item.id} item={item}/>)}</section>):<p>პირველ ცდაზე შეცდომა არ დაფიქსირებულა.</p>}</section>;
}
