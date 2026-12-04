import {G6_U18_TEMPLATES} from '../../practice/templates/g6-u18-area-volume';
import {VisualView} from './Visuals';
import {G6_U12_TEMPLATES} from '../../practice/templates/g6-u12-coordinates';
import {G6_U13_TEMPLATES} from '../../practice/templates/g6-u13-powers-roots';
import {G6_U14_TEMPLATES} from '../../practice/templates/g6-u14-patterns-chance';
import {G6_U15_TEMPLATES} from '../../practice/templates/g6-u15-statistics';
import {G6_U16_TEMPLATES} from '../../practice/templates/g6-u16-angles-circles';
import {G6_U17_TEMPLATES} from '../../practice/templates/g6-u17-triangles-quads';
import {bank6} from '../content/g6-first-lessons';
import {useState} from 'react';
import {GRADE6_LABEL,GRADE6_PRACTICE,GRADE6_REVIEW_SETS,GRADE6_FINAL_SKILLS,type Grade6Skill} from '../grade6Foundations';
import {FoundationPractice} from '../FoundationPractice';
import {evaluateAnswer} from '../check';
import type {AttemptState} from '../attempt';
import type {Activity,AnswerInput,QuestionActivity} from '../types';
import type {LessonSkill} from '../foundationSkills';
import {ResponseInput} from './ResponseInput';
import {RichText} from '../RichText';
type Results=Partial<Record<LessonSkill,{firstCorrect:number;total:number}>>;
export function grade6SimilarQuestion(item:QuestionActivity):QuestionActivity{
 const skill=item.skill as Grade6Skill;let similar=bank6(skill,(item.sourceSeed??0)+5000,'practice',`similar-${item.id}`,item.sourceTemplateId);
 for(let i=1;i<20&&similar.prompt===item.prompt;i++)similar=bank6(skill,(item.sourceSeed??0)+5000+i,'practice',`similar-${item.id}`,item.sourceTemplateId);
 if(similar.prompt===item.prompt){
  const ref=GRADE6_PRACTICE[skill];
  for(const candidate of [...G6_U12_TEMPLATES,...G6_U13_TEMPLATES,...G6_U14_TEMPLATES,...G6_U15_TEMPLATES,...G6_U16_TEMPLATES,...G6_U17_TEMPLATES,...G6_U18_TEMPLATES]){
   if(candidate.topicId!==ref.topicId||candidate.subtopicId!==ref.subtopicId||candidate.id===item.sourceTemplateId)continue;
   try{const next=bank6(skill,(item.sourceSeed??0)+5050,'practice',`similar-${item.id}`,candidate.id);if(next.prompt!==item.prompt){similar=next;break;}}catch{/* Some practice templates use interactions that this review cannot render. */}
  }
 }
 return similar;
}
function Retry({item}:{item:QuestionActivity}){
 const [value,setValue]=useState<AnswerInput>('');const [message,setMessage]=useState('');const [done,setDone]=useState(false);
 return <section><h3>{GRADE6_LABEL[item.skill as Grade6Skill]}</h3><p><RichText text={item.prompt}/></p>{item.visual&&<VisualView spec={item.visual}/>}<ResponseInput response={item.response} value={value} onChange={setValue} onSubmit={()=>{}} disabled={done} label={item.prompt}/><button type="button" className="btn btn-ghost" disabled={done} onClick={()=>{const result=evaluateAnswer(item,value);if(result.verdict==='correct'){setDone(true);setMessage(`სწორია! ${item.explanation}`)}else if(result.verdict==='incomplete')setMessage('ჯერ უპასუხე კითხვას.');else setMessage(`კიდევ სცადე. ${item.hints[1] ?? item.fallbackFeedback}`)}}>ხელახლა შემოწმება</button><p role="status">{message}</p>{message&&<details><summary>განმარტების ნახვა</summary><p><RichText text={item.explanation}/></p></details>}</section>;
}
/** Correct only questions actually missed; these optional retries never change the check or its first-attempt evidence. */
export function Grade6ShortRemediation({activities,attempts}:{activities:Activity[];attempts:Record<string,AttemptState>}){
 const missed=activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check'&&!!attempts[a.id]&&attempts[a.id].attempts>0&&!attempts[a.id].firstTry);
 if(!missed.length)return <p>პირველ ცდაზე შეცდომა არ დაფიქსირებულა; ორი კითხვა ცოდნის სრულ ათვისებას არ ადასტურებს.</p>;
 return <section><h2>შეცდომების გამოსწორება</h2><p>სცადე მხოლოდ შეცდომით პასუხგაცემული კითხვები ხელახლა. ეს დამატებითი ცდა პირველ შედეგს და ქულას არ ცვლის.</p>{missed.map(item=><Retry key={item.id} item={item}/>)}</section>;
}
export function Grade6Review({lessonId,mode,activities,attempts,results,preview}:{lessonId:string;mode:'summary'|'remediation';activities:Activity[];attempts:Record<string,AttemptState>;results:Results;preview:boolean}){
 if(preview)return <p>შედეგების სანახავად საჭიროა ანგარიშით შესვლა.</p>;
 const list=<ul>{(GRADE6_REVIEW_SETS[lessonId]??(lessonId==='g6-u20-l72'?GRADE6_FINAL_SKILLS:[])).map(skill=>{const result=results[skill];return <li key={skill}>{GRADE6_LABEL[skill]}: {!result?'პასუხი არ არის':`${result.firstCorrect} / ${result.total} სწორია პირველ ცდაზე${result.total-result.firstCorrect>1?' — ამ შემოწმებაში რამდენიმე შეცდომაა; დამატებითი ვარჯიში სცადე':result.firstCorrect<result.total?' — ერთი შეცდომაა; შესაძლოა გამეორება დაგეხმაროს':''}`} </li>})}</ul>;
 if(mode==='summary')return <><p>ეს მცირე შემოწმება ასახავს მხოლოდ აქ მოცემულ პირველ ცდებს; ერთი შეცდომა არ ადასტურებს მუდმივ სირთულეს ან ათვისებას.</p>{list}<p>{['g6-u20-l70','g6-u20-l71'].includes(lessonId)?'საშინაო დავალებაა შესაბამისი გამეორების ნაკრები.':'საშინაო დავალება: გაიმეორე ის თემები, რომლებზეც დამატებითი ვარჯიში დაგეხმარება.'}</p><FoundationPractice lessonId={lessonId} results={results}/></>;
 const missed=activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check'&&Boolean(attempts[a.id])&&!attempts[a.id].firstTry);
 if(!missed.length)return <><p>პირველი ცდების შედეგები; ეს ცოდნის სრულ ათვისებას არ ადასტურებს.</p>{list}<p>პირველ ცდაზე შეცდომა არ დაფიქსირებულა.</p></>;
 return <><p>პირველი ცდების შედეგები მხოლოდ ამ შემოწმებას აღწერს.</p>{list}<p>სცადე თითოეული შეცდომით პასუხგაცემული კითხვა ხელახლა; ეს დამატებითი ცდა ქულას არ ცვლის.</p>{missed.map(item=><Retry key={item.id} item={item}/>)}{['g6-u20-l37','g6-u20-l46','g6-u20-l54','g6-u20-l62','g6-u20-l69','g6-u20-l72'].includes(lessonId)&&<><h3>მსგავსი დამატებითი კითხვები</h3><p>ეს დამატებითი ცდები შემოწმების პირველ შედეგს არ ცვლის.</p>{missed.filter((item,i,arr)=>arr.findIndex(x=>x.skill===item.skill)===i).map(item=>{const skill=item.skill as Grade6Skill;const similar=grade6SimilarQuestion(item);return <details key={item.id}><summary>{GRADE6_LABEL[skill]} — მსგავსი კითხვა</summary><Retry item={similar}/></details>})}</>}</>;
}
