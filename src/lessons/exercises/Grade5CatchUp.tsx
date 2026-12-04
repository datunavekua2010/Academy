import {useMemo,useState} from 'react';
import {usePractice} from '../../practice/PracticeProvider';
import {navigate} from '../../router';
import {getLessonEntry} from '../catalog';
import {bank,g5FirstLessons} from '../content/g5-first-lessons';
import {g5DivisibilityLessons} from '../content/g5-divisibility-lessons';
import {g5OperationsLessons} from '../content/g5-operations-lessons';
import {g5SpeedLessons} from '../content/g5-speed-lessons';
import {g5DecimalsPercents} from '../content/g5-decimals-percents';
import {g5MeasurementMore} from '../content/g5-measurement-more';
import {g5FractionOperations} from '../content/g5-fraction-operations';
import {g5FractionFoundations} from '../content/g5-fraction-foundations';
import {GRADE5_HOMEWORK,GRADE5_LABEL,GRADE5_PRACTICE,type Grade5Skill} from '../grade5Foundations';
import {useLessonProgress,getLessonProgress} from '../progress';
import {lessonHref} from '../routes';
import {evaluateAnswer} from '../check';
import {ResponseInput} from './ResponseInput';
import {RichText} from '../RichText';
import type {AnswerInput,QuestionActivity} from '../types';
import type {LessonSkill} from '../foundationSkills';

const earlier=[...g5FirstLessons,...g5DivisibilityLessons,...g5OperationsLessons,...g5SpeedLessons,...g5FractionFoundations];
// Follow the numbered term-one curriculum, not object insertion order or supplemental unit IDs.
const termSkills=[...new Set(Object.entries(GRADE5_HOMEWORK).filter(([id])=>/^g5-u20-l\d+$/.test(id)&&Number(id.split('-l')[1])<=23).sort(([a],[b])=>Number(a.split('-l')[1])-Number(b.split('-l')[1])).flatMap(([,skills])=>skills))];
const later=[...g5FractionOperations,...g5DecimalsPercents,...g5MeasurementMore];
const secondTermSkills=[...new Set(Object.entries(GRADE5_HOMEWORK).filter(([id])=>{const n=Number(id.split('-l')[1]);return n===35||(n>=37&&n<=44)}).flatMap(([,skills])=>skills))].filter(s=>!s.startsWith('g5U10_'));
const source=(skill:Grade5Skill)=>[...earlier,...later].flatMap(l=>l.activities).find((a):a is QuestionActivity=>a.kind==='question'&&a.skill===skill&&!!a.sourceTemplateId);
export function selectTerm2Catchup(scores:Record<string,Score>,limit=3):Grade5Skill[]{const eligible=secondTermSkills.filter(skill=>(!scores[skill]||scores[skill].bestScore<100)&&!!source(skill));return [...eligible.filter(s=>scores[s]?.attempts>0),...eligible.filter(s=>!scores[s]?.attempts)].slice(0,limit);}
type Score={attempts:number;bestScore:number};
/** A first attempt is not mastery. Unstarted work stays distinct from low scores. */
export function selectCatchup(scores:Record<string,Score>,limit=3):Grade5Skill[]{
 const eligible=termSkills.filter(skill=>(!scores[skill]||scores[skill].bestScore<100)&&!!source(skill));
 return [...eligible.filter(skill=>scores[skill]?.attempts>0),...eligible.filter(skill=>!scores[skill]?.attempts)].slice(0,limit);
}
export function selectPersonal(scores:Record<string,Score>,results:Partial<Record<LessonSkill,{firstCorrect:number;total:number}>>):Grade5Skill[]{
 const missed=termSkills.filter(s=>{const r=results[s];return !!r&&r.firstCorrect<r.total&&!!source(s)});
 const weak=termSkills.filter(s=>scores[s]?.attempts>0&&scores[s].bestScore<100&&!!source(s));
 const strong=termSkills.filter(s=>scores[s]?.bestScore>=100&&!!source(s));
 const fallback=termSkills.filter(s=>!!source(s));
 return [...new Set([...missed,...weak,...strong,...fallback])].slice(0,3);
}
function Question({skill,seed,worked}:{skill:Grade5Skill;seed:number;worked:boolean}){
 const item=useMemo(()=>{const template=source(skill)!;return bank(skill,template.sourceTemplateId!,template.sourceSeed!+seed,'practice');},[skill,seed]);
 const [value,setValue]=useState<AnswerInput>('');const [message,setMessage]=useState('');const [done,setDone]=useState(false);
 return <section><h3>{GRADE5_LABEL[skill]}</h3>{worked&&<p>მაგალითი: <RichText text={source(skill)!.prompt}/> <RichText text={source(skill)!.explanation}/></p>}<p><RichText text={item.prompt}/></p><ResponseInput response={item.response} value={value} onChange={setValue} onSubmit={()=>{}} disabled={done} label={item.prompt}/><button type="button" className="btn btn-ghost" disabled={done} onClick={()=>{const result=evaluateAnswer(item,value);if(result.verdict==='correct'){setDone(true);setMessage(`სწორია! ${item.explanation}`)}else if(result.verdict==='incomplete')setMessage('ჯერ უპასუხე კითხვას.');else setMessage(`კიდევ სცადე. ${item.hints[1]}`)}}>შეამოწმე</button><p role="status">{message}</p></section>;
}
export function Grade5CatchUp({mode,scope,results,preview}:{mode:'progress'|'guided'|'practice'|'unfinished'|'check'|'challenge'|'summary'|'personal'|'first'|'second'|'reteach';scope?:'term2';results:Partial<Record<LessonSkill,{firstCorrect:number;total:number}>>;preview:boolean}){
 const {progressFor,startPractice,session}=usePractice();const lessons=useLessonProgress();
 if(preview)return <p>პირადი პროგრესის სანახავად შედი ანგარიშით.</p>;
 const skills=scope==='term2'?secondTermSkills:termSkills;
 const scores=Object.fromEntries(skills.map(s=>[s,progressFor(GRADE5_PRACTICE[s])]));
 const selected=scope==='term2'?selectTerm2Catchup(scores):mode==='personal'?selectPersonal(scores,results):selectCatchup(scores);
 const started=(scope==='term2'?[35,36,37,38,39,40,41,42,43,44,45]:Array.from({length:24},(_,i)=>i+1)).map(i=>`g5-u20-l${i}`).filter(id=>getLessonProgress(lessons,id)?.status==='started');
 const completed=skills.filter(s=>scores[s].bestScore>=100);
 const remaining=skills.filter(s=>scores[s].bestScore<100).sort((a,b)=>Number(scores[b].attempts>0)-Number(scores[a].attempts>0));
 if(mode==='progress'||mode==='unfinished'||mode==='summary')return <section><p>სავარჯიშოების პროგრესი: {skills.length-remaining.length} სრული ქულით; {remaining.length} არასრული ან დაუწყებელია. ეს არ არის ცოდნის დიაგნოზი.</p>{completed.length>0&&<details><summary>სრული ქულით შესრულებული თემები ({completed.length})</summary><ul>{completed.map(skill=><li key={skill}>{GRADE5_LABEL[skill]} — {scores[skill].bestScore}/100</li>)}</ul></details>}{started.length>0&&<><p>დაწყებული, მაგრამ დაუსრულებელი გაკვეთილები:</p><ul>{started.map(id=><li key={id}><a href={`#${lessonHref(id)}`}>{getLessonEntry(id)?.title}</a></li>)}</ul></>}{remaining.length===0?<p>ამ თემებზე ყველა სავარჯიშოს სრული ქულა აქვს.</p>:<><p>ჯერ ყურადღებას ადრინდელ საჭირო თემებს მივაქცევთ:</p><ul>{remaining.map(skill=><li key={skill}>{GRADE5_LABEL[skill]} — {scores[skill].attempts?`${scores[skill].bestScore}/100`:'ჯერ დაუწყებელია'}{' '}<button type="button" className="btn btn-ghost btn-small" onClick={()=>{if(!session||session.completed||session.exhausted)startPractice(GRADE5_PRACTICE[skill]);navigate('/student/practice')}}>{session&&!session.completed&&!session.exhausted?'მიმდინარე ვარჯიში':'ვარჯიშის დაწყება'}</button></li>)}</ul></>}</section>;
 if(scope==='term2'&&mode==='second'&&selected.length<2)return <p>მეორე არასრული თემა არ არის; შეგიძლია შემდეგ ეკრანზე გადახვიდე.</p>;
 if(!selected.length)return <p>ამ თემებზე არასრული სავარჯიშო არ ჩანს. შეგიძლია შემდეგ ეკრანზე გადახვიდე.</p>;
 return <section><p>{mode==='personal'?'შერჩეულია ამ ცდის შეცდომები და უკვე ნავარჯიშები თემები; შეუდარებლად და რეიტინგის გარეშე.':'სავარჯიშოები არჩეულია ადრინდელი არასრული ან დაუწყებელი თემებიდან. პასუხი აქ სავარჯიშოს ქულას არ ცვლის; ქულის გასაუმჯობესებლად გაუშვი შესაბამისი სავარჯიშო.'}</p>{(mode==='second'?selected.slice(1,2):selected.slice(0,mode==='guided'||mode==='first'||mode==='reteach'?1:mode==='practice'?2:3)).map((s,i)=><Question key={`${mode}-${s}`} skill={s} seed={3000+i*10+(mode==='check'?300:mode==='challenge'?500:mode==='personal'?700:0)} worked={mode==='guided'||mode==='practice'||mode==='reteach'}/>)}</section>;
}
