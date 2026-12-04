import {useMemo,useState} from 'react';
import {bank} from '../content/g5-first-lessons';
import {GRADE5_LABEL,GRADE5_REVIEW_SETS,type Grade5Skill} from '../grade5Foundations';
import {FoundationPractice} from '../FoundationPractice';
import {evaluateAnswer} from '../check';
import type {AttemptState} from '../attempt';
import type {Activity,AnswerInput,QuestionActivity} from '../types';
import {ResponseInput} from './ResponseInput';
import {RichText} from '../RichText';
import type {LessonSkill} from '../foundationSkills';
type Results=Partial<Record<LessonSkill,{firstCorrect:number;total:number}>>;
function Similar({original,template}:{original:QuestionActivity;template:QuestionActivity}){
 const similar=useMemo(()=>{let item=bank(original.skill as Grade5Skill,template.sourceTemplateId!,template.sourceSeed!+1000,'practice');for(let i=1;i<30&&item.prompt===original.prompt;i++)item=bank(original.skill as Grade5Skill,template.sourceTemplateId!,template.sourceSeed!+1000+i,'practice');return item;},[original,template]);
 const [value,setValue]=useState<AnswerInput>('');const [message,setMessage]=useState('');const [done,setDone]=useState(false);
 return <div><p>მსგავსი კითხვა: <RichText text={similar.prompt}/></p><ResponseInput response={similar.response} value={value} onChange={setValue} onSubmit={()=>{}} disabled={done} label={similar.prompt}/><button type="button" disabled={done} className="btn btn-ghost" onClick={()=>{const result=evaluateAnswer(similar,value);if(result.verdict==='correct'){setDone(true);setMessage(`სწორია! ${similar.explanation}`);}else if(result.verdict==='incomplete')setMessage('ჯერ აირჩიე ან ჩაწერე პასუხი.');else setMessage(`კიდევ სცადე. ${similar.hints[1]}`);}}>მსგავსი კითხვის შემოწმება</button><p role="status">{message}</p></div>;
}
export function Grade5Review({lessonId,mode,activities,attempts,results,preview}:{lessonId:string;mode:'summary'|'remediation';activities:Activity[];attempts:Record<string,AttemptState>;results:Results;preview:boolean}){
 if(preview)return <p>შედეგების სანახავად და სავარჯიშოდ საჭიროა ანგარიშით შესვლა.</p>;
 if(mode==='summary')return <><p>მიმართულებები ამ მოკლე შემოწმებაში შეზღუდული რაოდენობის კითხვებით შეფასდა. შეცდომა დამატებითი ვარჯიშის მინიშნებაა და არა ცოდნის დიაგნოზი.</p><ul>{(GRADE5_REVIEW_SETS[lessonId]??[]).map(skill=>{const result=results[skill];return <li key={skill}>{GRADE5_LABEL[skill]}: {!result?'არ არის პასუხი':result.firstCorrect===result.total?'პირველივე ცდაზე სწორი':'დამატებითი პრაქტიკა'}</li>})}</ul><FoundationPractice lessonId={lessonId} results={results}/></>;
 const missed=activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check'&&Boolean(attempts[a.id])&&!attempts[a.id].firstTry).filter((a,i,arr)=>arr.findIndex(other=>other.skill===a.skill)===i);
 if(!missed.length)return <p>პირველ ცდებზე შეცდომა არ დაფიქსირებულა; შეგიძლია შემდეგ ეკრანზე გადახვიდე.</p>;
 return <div>{missed.map(a=><section key={a.id}><h2>{GRADE5_LABEL[a.skill as Grade5Skill]}</h2><p>მაგალითი: <RichText text={a.prompt}/></p><p><RichText text={a.explanation}/></p>{activities.find((item):item is QuestionActivity=>item.kind==='question'&&item.stage==='check'&&item.skill===a.skill&&Boolean(item.sourceTemplateId)) && <Similar original={a} template={activities.find((item):item is QuestionActivity=>item.kind==='question'&&item.stage==='check'&&item.skill===a.skill&&Boolean(item.sourceTemplateId))!}/>}</section>)}</div>;
}
