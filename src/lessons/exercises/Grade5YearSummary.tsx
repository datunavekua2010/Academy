import {usePractice} from '../../practice/PracticeProvider';
import {navigate} from '../../router';
import {GRADE5_LABEL,GRADE5_PRACTICE,type Grade5Skill} from '../grade5Foundations';
import {getLessonProgress,useLessonProgress} from '../progress';
import type {LessonSkill} from '../foundationSkills';

/** Observations, not mastery or a certificate decision. Final-session results are included live. */
export function Grade5YearSummary({results,preview}:{results:Partial<Record<LessonSkill,{firstCorrect:number;total:number}>>;preview:boolean}){
 const progress=useLessonProgress();const {progressFor,startPractice,session}=usePractice();
 if(preview)return <p>პირადი შედეგების სანახავად საჭიროა ანგარიშით შესვლა.</p>;
 const completed=Array.from({length:71},(_,i)=>getLessonProgress(progress,`g5-u20-l${i+1}`)).filter(p=>p?.status==='completed');
 const totals:Partial<Record<Grade5Skill,{firstCorrect:number;total:number}>>={};
 for(const p of completed) for(const [key,value] of Object.entries(p?.skills??{})) {if(!(key in GRADE5_PRACTICE))continue;const skill=key as Grade5Skill;const prev=totals[skill]??{firstCorrect:0,total:0};totals[skill]={firstCorrect:prev.firstCorrect+value.firstCorrect,total:prev.total+value.total};}
 const finalEvidence=Object.keys(results).length?results:(getLessonProgress(progress,'g5-u20-l72')?.skills??{});
 for(const [key,value] of Object.entries(finalEvidence)){if(!(key in GRADE5_PRACTICE)||!value)continue;const skill=key as Grade5Skill;const prev=totals[skill]??{firstCorrect:0,total:0};totals[skill]={firstCorrect:prev.firstCorrect+value.firstCorrect,total:prev.total+value.total};}
 const skills=Object.keys(GRADE5_PRACTICE) as Grade5Skill[];
 const scores=Object.fromEntries(skills.map(s=>[s,progressFor(GRADE5_PRACTICE[s])]));
 const demonstrated=skills.filter(s=>totals[s]&&totals[s]!.total>=2&&totals[s]!.firstCorrect===totals[s]!.total);
 const weak=skills.filter(s=>(totals[s]&&totals[s]!.firstCorrect<totals[s]!.total)||(scores[s].attempts>0&&(scores[s].lastScore??scores[s].bestScore)<100));
 const observed=skills.filter(s=>totals[s]||scores[s].attempts>0);
 return <section><p>დასრულებული გაკვეთილები 1–71: {completed.length}/71. შედეგები ეყრდნობა ამ მოწყობილობაზე შენახულ გაკვეთილებს და ხელმისაწვდომი ვარჯიშის შედეგებს; საბოლოო ცდის პასუხები აქვე ემატება და დასრულებისას ამ მოწყობილობაზე ინახება.</p><p>სულ {observed.length} თემაზე ჩანს ჩანაწერი. ეს შეზღუდული მონაცემებია და ცოდნის სრულ ათვისებას არ ადასტურებს.</p><h3>რამდენიმე პირველ ცდაზე სწორი პასუხი</h3>{demonstrated.length?<ul>{demonstrated.map(s=><li key={s}>{GRADE5_LABEL[s]} — {totals[s]!.firstCorrect}/{totals[s]!.total}</li>)}</ul>:<p>ჯერ საკმარისი განმეორებითი პასუხი არ ჩანს.</p>}<h3>შემდგომი პრაქტიკის მიზნები</h3>{weak.length?<ul>{weak.map(s=><li key={s}>{GRADE5_LABEL[s]}{' '}<button type="button" className="btn btn-ghost btn-small" onClick={()=>{if(!session||session.completed||session.exhausted)startPractice(GRADE5_PRACTICE[s]);navigate('/student/practice')}}>{session&&!session.completed&&!session.exhausted?'მიმდინარე ვარჯიში':'ვარჯიშის დაწყება'}</button></li>)}</ul>:<p>ამ მონაცემებში შეცდომიანი ცდა არ ჩანს; დაუწყებელი თემები კვლავ შესასწავლია.</p>}<p>სერტიფიკატის გაცემის კრიტერიუმები ამ აპში არ არის განსაზღვრული, ამიტომ ეს შეჯამება სერტიფიკატი არ არის.</p></section>;
}
