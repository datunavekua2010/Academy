import { useEffect, useRef, useState } from 'react';
import type { Question, Subtopic } from '../practice/types';
import './adaptive.css';
import { alternativeExample } from './explanations';
import { DiagnosticDialog } from './DiagnosticDialog';
import { Grade1DiagnosticDialog } from './Grade1DiagnosticDialog';
import { additionRoutingClue } from './original-exercise-clue';
import { validBank } from './grade1-adaptive';
import { grade1Plan, type Grade1Finding } from './grade1-diagnostic';
import { supportsDiagnostic, validDiagnostic, type DiagnosticFinding } from './diagnostic';
import type { SubtopicRef } from '../practice/types';
import { AiTutor } from './AiTutor';

type Props = {question:Question; subtopic:Subtopic; answered:boolean; correct?:boolean; repeatedMistakes:boolean; onHint:()=>void; onSaveDiagnostic?: (finding:DiagnosticFinding)=>boolean; onPractiseDiagnostic?: (ref:SubtopicRef)=>boolean; diagnosticStorage?: 'memory' | 'device' | 'account'; onSaveGrade1?: (finding:Grade1Finding)=>boolean|Promise<boolean>; sessionId?:string; originalChoice?:string; homework?:boolean};
/** Authored hints and explanations only. No external service or generated math. */
export function AxiHelp({question,subtopic,answered,correct,repeatedMistakes,onHint,onSaveDiagnostic,onPractiseDiagnostic,diagnosticStorage='device',onSaveGrade1,sessionId,originalChoice,homework}:Props) {
 const root=useRef<HTMLElement>(null);
 useEffect(()=>{const host=root.current?.closest('[data-practice-host]');if(!host)return;const close=()=>setDiagnostic(false);host.addEventListener('axi-practice-detached',close);return()=>host.removeEventListener('axi-practice-detached',close);},[]);
 const [open,setOpen]=useState(false);
 const [diagnostic,setDiagnostic]=useState(false);
 const [approach,setApproach]=useState<'hint'|'concept'|'worked'|'alternative'|null>(null);
 const example = alternativeExample(question, repeatedMistakes);
 const g1Plan = grade1Plan(question);
 const canDiagnostic = Boolean(onPractiseDiagnostic && ((g1Plan && validBank(question) && onSaveGrade1) || (supportsDiagnostic(question) && validDiagnostic() && onSaveDiagnostic))); 
 return <aside ref={root} className={`axi-help${open ? ' is-open' : ''}`} aria-label="დახმარება">
  <button type="button" className="btn btn-ghost btn-small" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'დახმარების დახურვა':'დახმარება'}</button>
  {open && <>{repeatedMistakes && <p>სხვა გზითაც შეგვიძლია ვცადოთ.</p>}<div className="axi-help-actions">
   {canDiagnostic && <button type="button" className="btn btn-ghost btn-small" onClick={()=>setDiagnostic(true)}>სირთულის გარკვევა</button>}
   {!answered && <button type="button" className="btn btn-ghost btn-small" onClick={()=>{setApproach('hint');onHint();}}>მინიშნება</button>}
   <button type="button" className="btn btn-ghost btn-small" onClick={()=>setApproach('concept')}>სხვაგვარად ამიხსენი</button>
   {answered && example && <button type="button" className="btn btn-ghost btn-small" onClick={()=>setApproach('alternative')}>სხვა მაგალითი</button>}
   {answered && <button type="button" className="btn btn-ghost btn-small" onClick={()=>setApproach('worked')}>{correct?'ამოხსნის ნახვა':'რატომ არ იყო სწორი?'}</button>}
  </div>
  {!canDiagnostic && <p>სირთულის მოკლე შემოწმება ამ თემისთვის ჯერ ხელმისაწვდომი არ არის.</p>}
  {approach==='hint' && <p role="status">ჯერ ყურადღებით წაიკითხე პირობა. რას გვეკითხებიან და რა ინფორმაცია გვაქვს?</p>}
  {approach==='concept' && <p role="status">{subtopic.summary}. თუ სურათი ან ხელსაწყო ჩანს, სცადე მისი გამოყენებაც.</p>}
  {approach==='alternative' && answered && example && <div role="status"><strong>{example.title}</strong>{example.steps.map(step=><p key={step}>{step}</p>)}</div>}
  {approach==='worked' && answered && <p role="status">{question.explanation || 'ამ კითხვას დამატებითი ახსნა ჯერ არ აქვს.'}</p>}
  <p>დახმარება არსებულ სასწავლო მასალას ეყრდნობა; შეგიძლია შემდეგ კითხვაზეც სცადო.</p>
  <AiTutor question={question.prompt} topic={subtopic.title} homework={Boolean(homework)} /></>}
 {diagnostic && g1Plan && onSaveGrade1 && onPractiseDiagnostic && <Grade1DiagnosticDialog target={question} originalQuestionId={question.id} originalSessionId={sessionId} routingClue={additionRoutingClue(question,originalChoice,correct)} originalCorrect={answered ? (correct ?? null) : null} onClose={()=>setDiagnostic(false)} onSave={onSaveGrade1} storage={diagnosticStorage} onPractise={ref=>{const started=onPractiseDiagnostic(ref);if(started)setDiagnostic(false);return started;}} />}
 {diagnostic && !g1Plan && onSaveDiagnostic && onPractiseDiagnostic && <DiagnosticDialog onClose={()=>setDiagnostic(false)} onSave={onSaveDiagnostic} storage={diagnosticStorage==='account'?'memory':diagnosticStorage} onPractise={ref=>{const started=onPractiseDiagnostic(ref);if(started)setDiagnostic(false);return started;}} />}
 </aside>;
}
