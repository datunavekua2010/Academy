import {useEffect, useRef, useState, type KeyboardEvent} from 'react';
import {createPortal} from 'react-dom';
import type {SubtopicRef} from '../practice/types';
import {grade1Plan, grade1Recommendation, type Grade1Finding} from './grade1-diagnostic';
import {createAdaptiveState, nextAdaptiveQuestion, answerAdaptive, resultAdaptive, stopAdaptive, selectAdaptiveCandidate} from './grade1-adaptive';
import {grade1Followup} from './grade1-followup';
import type {OriginalRoutingClue} from './original-exercise-clue';
import './diagnostic.css';

/** This check never calls the scored practice submission API. */
export function Grade1DiagnosticDialog({target,onClose,onSave,onPractise,storage,originalQuestionId='',originalSessionId='',originalCorrect=null,routingClue='unknown'}:{target:SubtopicRef;onClose:()=>void;onSave:(finding:Grade1Finding)=>boolean|Promise<boolean>;onPractise:(ref:SubtopicRef)=>boolean;storage:'memory'|'device'|'account';originalQuestionId?:string;originalSessionId?:string;originalCorrect?:boolean|null;routingClue?:OriginalRoutingClue}) {
 const plan=grade1Plan(target);
 const [started,setStarted]=useState(false), [choice,setChoice]=useState('');
 const [state,setState]=useState(()=>createAdaptiveState({target,originalQuestionId,originalSessionId,originalCorrect,routingClue}));
 const [finding,setFinding]=useState<Grade1Finding|null>(null), [saved,setSaved]=useState<'saving'|'yes'|'no'>('saving');
 const [demo,setDemo]=useState(false), [guided,setGuided]=useState(''), [feedback,setFeedback]=useState(''), [follow,setFollow]=useState(''), [followFeedback,setFollowFeedback]=useState(''), [practiceError,setPracticeError]=useState(false);
 const panel=useRef<HTMLDivElement>(null), close=useRef(onClose); close.current=onClose;
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null, overflow=document.body.style.overflow;document.body.style.overflow='hidden';panel.current?.focus();const escape=(event:globalThis.KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();close.current();}};document.addEventListener('keydown',escape);return()=>{document.removeEventListener('keydown',escape);document.body.style.overflow=overflow;if(previous?.isConnected)previous.focus();};},[]);
 useEffect(()=>{panel.current?.focus();},[started,state?.observations.length,finding]);
 const trap=(event:KeyboardEvent<HTMLDivElement>)=>{if(event.key!=='Tab')return;const items=Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), [href], [tabindex="0"]')??[]);if(!items.length){event.preventDefault();return;}const first=items[0], last=items[items.length-1];if(event.shiftKey&&(document.activeElement===first||document.activeElement===panel.current)){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}};
 if(!plan || !state) return null;
 const question=nextAdaptiveQuestion(state);
 const finish=(finalState:typeof state)=>{const result=resultAdaptive(finalState);if(!result)return;setState(finalState);setFinding(result);setSaved('saving');Promise.resolve().then(()=>onSave(result)).then(ok=>setSaved(ok?'yes':'no')).catch(()=>setSaved('no'));};
 const advance=(skip:boolean)=>{const next=answerAdaptive(state,skip?null:choice);if(!next)return;setChoice('');if(!nextAdaptiveQuestion(next))finish(next);else setState(next);};
 const current=finding?plan.questions.find(q=>q.id===finding.skill):undefined;
 const practice=finding?grade1Recommendation(finding):null;
 const followup=current?grade1Followup(plan.id,current.id):null;
 const guidedQuestion=current?selectAdaptiveCandidate(state,current.id,1):null;
 return createPortal(<div className="diagnostic-overlay"><div className="diagnostic-dialog" role="dialog" aria-modal="true" aria-labelledby="g1-diagnostic-title" ref={panel} tabIndex={-1} onKeyDown={trap}>
  <header><h2 id="g1-diagnostic-title">სირთულის გარკვევა — {plan.title}</h2><button type="button" aria-label="ფანჯრის დახურვა" onClick={onClose}>×</button></header>
  {!started?<><p>მოკლე კითხვებს შენი პასუხების მიხედვით შევარჩევთ. დრო შეზღუდული არ არის; შეგიძლია გამოტოვო ან შეწყვიტო. ქულები, სიზუსტე და ვარჯიშის სერია არ იცვლება.</p><button className="btn btn-primary" type="button" onClick={()=>{setStarted(true);if(!question)finish({...state,stop:'unavailable'});}}>დაწყება</button></>:!finding && question?<>
   <p>კითხვა {state.observations.length+1} · მაქსიმუმ {state.budget} · ქულების გარეშე</p><fieldset className="diagnostic-options"><legend>{question.prompt}</legend>
   {question.visual && <p className="grade1-dots" role="img" aria-label={question.visual}>{question.visual}</p>}
   {state.observations.some(o=>o.skill===question.skill && o.correct===false) && <p>ვცადოთ მსგავსი საკითხი სხვაგვარად.</p>}
   {question.options.map(option=><label key={option}><input type="radio" name={`g1-diag-${state.observations.length}`} checked={choice===option} onChange={()=>setChoice(option)}/>{option}</label>)}</fieldset>
   <div className="diagnostic-actions"><button className="btn btn-primary" type="button" disabled={!choice} onClick={()=>advance(false)}>შემდეგი</button><button className="btn btn-ghost" type="button" onClick={()=>advance(true)}>გამოტოვება</button><button className="btn btn-ghost" type="button" onClick={()=>finish(stopAdaptive(state))}>შემოწმების დასრულება</button></div>
  </>:finding?<section aria-live="polite"><h3>რა შევამჩნიეთ</h3>
   <p>{current?(finding?.confidence==='likely'?`რამდენიმე პასუხი მიანიშნებს, რომ „${current.skill}“ დამატებით ვარჯიშს საჭიროებს.`:`შესაძლოა „${current.skill}“ დამატებით ვივარჯიშოთ, თუმცა ინფორმაცია არასაკმარისია.`):'ამ მოკლე კითხვებმა კონკრეტული სირთულე ვერ გამოკვეთა; გამოტოვებული კითხვები უცნობია.'} ეს ცოდნის საბოლოო შეფასება არ არის.</p>{current && state.observations.some(o=>o.skill===current.id&&o.correct===true) && state.observations.some(o=>o.skill===current.id&&o.correct===false) && <p>ამ საკითხზე პასუხები განსხვავდებოდა; შესაძლოა შეცდომა შემთხვევითი იყოს, მაგრამ ეს ჯერ ვერ დგინდება.</p>}
   <p>{plan.questions.map(q=>`${q.skill} — ${finding.outcomes[q.id]===null?(state.observations.some(o=>o.skill===q.id)?'გამოტოვებული':'არ შემოწმებულა'):finding.outcomes[q.id]?'სწორი':'შესამოწმებელი'}`).join('; ')}. დასკვნა მხოლოდ შემოწმებულ პასუხებს ეყრდნობა.</p>
   <p>{saved==='saving'?'შედეგი ინახება…':saved==='yes'?(storage==='account'?'შედეგი შენს ანგარიშში შეინახა.':storage==='memory'?'შედეგი ამ შესვლის განმავლობაში ინახება; გვერდის გადატვირთვის შემდეგ დაიკარგება.':'შედეგი მხოლოდ ამ მოწყობილობაზე შეინახა.'):'შედეგის შენახვა ვერ მოხერხდა; ახსნა მაინც ხელმისაწვდომია.'}</p>
   <h3>რატომ არის მნიშვნელოვანი</h3><p>{current?.why??'მოკლე შემოწმება ყველა შესაძლო სირთულეს ვერ ამოიცნობს. ერთად ვნახოთ მაგალითი და ნაბიჯები.'}</p>
   <h3>ნაბიჯ-ნაბიჯ მაგალითი</h3>{(current?.steps??plan.questions[plan.questions.length-1].steps).map(step=><p key={step}>{step}</p>)}
   {current?<>
    <h3>მაგალითი ამ უნარზე</h3><p>{current.prompt}</p><p>{current.steps.join(' ')}</p><div className="grade1-dots"><span>{current.prompt}</span> <span aria-hidden="true">→</span> {demo&&<strong>{current.answer}</strong>}</div><button type="button" className="btn btn-ghost" onClick={()=>setDemo(!demo)}>{demo?'პასუხის დამალვა':'პასუხის ნახვა'}</button>
    {guidedQuestion&&<><h3>სცადე ერთად</h3><p>მინიშნება: {current.steps[0]}</p><fieldset className="diagnostic-options"><legend>{guidedQuestion.prompt}</legend>{guidedQuestion.options.map(option=><label key={option}><input type="radio" name="guided" checked={guided===option} onChange={()=>{setGuided(option);setFeedback('');}}/>{option}</label>)}</fieldset><button type="button" className="btn btn-ghost" disabled={!guided} onClick={()=>setFeedback(guided===guidedQuestion.answer?'სწორია!':`სცადე კიდევ. ${current.steps[0]}`)}>შემოწმება</button>{feedback&&<p role="status">{feedback}</p>}</>}
    {followup&&<><h3>ახლა დამოუკიდებლად სცადე</h3><p>ეს ახალი კითხვა არ ცვლის არც შემოწმების შედეგს და არც ქულებს.</p><fieldset className="diagnostic-options"><legend>{followup.prompt}</legend>{followup.options.map(option=><label key={option}><input type="radio" name="followup" checked={follow===option} onChange={()=>{setFollow(option);setFollowFeedback('');}}/>{option}</label>)}</fieldset><button type="button" className="btn btn-ghost" disabled={!follow} onClick={()=>setFollowFeedback(follow===followup.answer?'სწორია!':'ჯერ ვერ გამოვიდა. გადახედე ნაბიჯებს და კვლავ სცადე.')}>პასუხის შემოწმება</button>{followFeedback&&<p role="status">{followFeedback}</p>}</>}
   </>:<><h3>სცადე მოდელი</h3><p role="img" aria-label={demo?plan.demo.after:plan.demo.before} className="grade1-dots">{demo?(plan.demo.secondVisual??'● '.repeat(plan.demo.second)):(plan.demo.firstVisual??'● '.repeat(plan.demo.first))}</p><p>{demo?plan.demo.after:plan.demo.before}</p><button type="button" className="btn btn-ghost" onClick={()=>setDemo(!demo)}>{demo?'თავიდან':plan.demo.action}</button><h3>ამოხსნილი მაგალითი</h3><p>{plan.worked}</p></>}
   {practice&&<p>შემდეგი ვარჯიში ჩვეულებრივ ქულებს იყენებს. მიმდინარე კითხვა და ჩანაწერი შენარჩუნდება გვერდებს შორის გადასვლისას; გადატვირთვამ ან გამოსვლამ შესაძლოა გაუგზავნელი ჩანაწერი წაშალოს.</p>}
   <div className="diagnostic-actions">{practice&&<button type="button" className="btn btn-primary" onClick={()=>{if(!onPractise(practice))setPracticeError(true);}}>ამ უნარის ვარჯიში</button>}<button type="button" className="btn btn-ghost" onClick={onClose}>ჩემს სავარჯიშოზე დაბრუნება</button></div>
   {practiceError&&<p role="alert">ახლა ვარჯიშის დაწყება შეუძლებელია. დაბრუნდი მიმდინარე კითხვაზე; რჩევას შემდეგ საწყის გვერდზეც იპოვი.</p>}
  </section>:null}
 </div></div>,document.body);
}
