import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { PlaceBlocks } from '../lessons/exercises/PlaceValueBoard';
import type { SubtopicRef } from '../practice/types';
import { diagnose, QUESTIONS, SKILL_REFS, validSkillRef, type DiagnosticFinding, type DiagnosticSkill } from './diagnostic';
import './diagnostic.css';
import { ProgressTrack } from '../ui/ProgressTrack';

const copy: Record<DiagnosticSkill | 'application', {notice:string; why:string; steps:string[]}> = {
 place:{notice:'შესაძლოა ათეულებისა და ერთეულების წარმოდგენა კიდევ ვივარჯიშოთ.',why:'გამოკლებისას თითოეული ციფრი თავის თანრიგში გვჭირდება.',steps:['42 შედგება 4 ათეულისა და 2 ერთეულისგან.','4 ათეული არის 40; 40 + 2 = 42.']},
 exchange:{notice:'შესაძლოა ერთი ათეულის ერთეულებად გადაცვლა ჯერ გასამყარებელია.',why:'როცა ერთეულები არ გვყოფნის, ერთი ათეულის 10 ერთეულად დაშლა გვეხმარება.',steps:['ერთი ათეული ათი ცალკეული ერთეულის ჯგუფია.','ათეული რომ ათ ერთეულად დავშალოთ, რაოდენობა არ იცვლება: 10 = 10.']},
 regroup:{notice:'შესაძლოა გადაჯგუფების შემდეგ ათეულებისა და ერთეულების დათვლა დაგვჭირდეს.',why:'გადაცვლისას ერთი ათეული გვაკლდება, მაგრამ 10 ერთეული გვემატება.',steps:['42 არის 4 ათეული და 2 ერთეული.','ერთი ათეული გადავცვალოთ: დარჩება 3 ათეული და 2 + 10 = 12 ერთეული.','3 ათეული და 12 ერთეული ისევ 42-ია: 30 + 12 = 42.']},
 subtract:{notice:'შესაძლოა ერთეულების გამოკლება კიდევ ვივარჯიშოთ.',why:'გადაჯგუფების შემდეგ ერთეულებს ვაკლებთ და შემდეგ ათეულებს.',steps:['12 − 7 ნიშნავს 12 ერთეულიდან 7-ის მოშორებას.','ჯერ 12 − 2 = 10; კიდევ 5 რომ მოვაშოროთ, მივიღებთ 5-ს.']},
 application:{notice:'ამ მოკლე კითხვებმა კონკრეტული სირთულე ვერ გამოკვეთა.',why:'შესაძლოა ნაბიჯების ერთად გამოყენება ან ამოცანის წაკითხვა იყოს რთული; ამას ეს კითხვები ვერ ადგენს.',steps:['ერთად ვნახოთ, როგორ ერთიანდება ათეულები, გადაცვლა და გამოკლება.','თუ რომელიმე კითხვა გამოტოვე, შედეგი განსაკუთრებით არასრულია.']},
};
export function DiagnosticDialog({onClose,onPractise,onSave,storage}: {onClose:()=>void; onPractise:(ref:SubtopicRef)=>boolean; onSave:(finding:DiagnosticFinding)=>boolean; storage: 'memory' | 'device'}) {
 const [index,setIndex]=useState(-1); const [choice,setChoice]=useState('');
 const [answers,setAnswers]=useState<Partial<Record<DiagnosticSkill,string>>>({});
 const [finding,setFinding]=useState<DiagnosticFinding|null>(null); const [saved,setSaved]=useState(false);
 const [practiceError,setPracticeError]=useState(false);
 const [exchanged,setExchanged]=useState(false); const [guided,setGuided]=useState(''); const [guidedFeedback,setGuidedFeedback]=useState('');
 const panel=useRef<HTMLDivElement>(null); const close=useRef(onClose); close.current=onClose;
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;const old=document.body.style.overflow;document.body.style.overflow='hidden';panel.current?.focus();
  const esc=(event: globalThis.KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();close.current();}};document.addEventListener('keydown',esc);
  return()=>{document.removeEventListener('keydown',esc);document.body.style.overflow=old;previous?.focus();};},[]);
 useEffect(()=>{panel.current?.focus();},[index,finding]);
 const trap=(event:KeyboardEvent<HTMLDivElement>)=>{if(event.key!=='Tab')return;const list=Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), [href], [tabindex="0"]')??[]);if(!list.length){event.preventDefault();return;}const first=list[0],last=list[list.length-1];if(event.shiftKey && (document.activeElement===first || document.activeElement===panel.current)){event.preventDefault();last.focus();}else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first.focus();}};
 const advance=(skip=false)=>{const q=QUESTIONS[index];const next=skip?answers:{...answers,[q.id]:choice};setAnswers(next);setChoice('');if(index===QUESTIONS.length-1){const result=diagnose(next);setFinding(result);setSaved(onSave(result));}else setIndex(index+1);};
 const ref=finding?.skill==='application'?null: finding ? SKILL_REFS[finding.skill] : null;
 return createPortal(<div className="diagnostic-overlay"><div className="diagnostic-dialog" role="dialog" aria-modal="true" aria-labelledby="axi-diagnostic-title" ref={panel} tabIndex={-1} onKeyDown={trap}>
  <header><h2 id="axi-diagnostic-title">სირთულის გარკვევა</h2><button type="button" onClick={onClose} aria-label="ფანჯრის დახურვა">×</button></header>
  {index===-1 ? <><p>ოთხი მოკლე კითხვა დაგვეხმარება გავიგოთ, რაზე ვივარჯიშოთ. დრო შეზღუდული არ არის; კითხვების გამოტოვებაც შეგიძლია. ქულები, სიზუსტე და ვარჯიშის სერია არ იცვლება.</p><button type="button" className="btn btn-primary" onClick={()=>setIndex(0)}>დაწყება</button></> : !finding ? <>
   <p>კითხვა {index+1} / 4 · ქულების გარეშე</p><ProgressTrack className="diagnostic-progress" value={index} max={QUESTIONS.length} segments={QUESTIONS.length} label="გავლილი კითხვები" /><fieldset className="diagnostic-options"><legend>{QUESTIONS[index].prompt}</legend>
   {index===2 && answers.place !== QUESTIONS[0].answer && <p>გაიხსენე: 42 არის 4 ათეული და 2 ერთეული. შემდეგ კითხვაში გადაცვლის შედეგი თავად აირჩიე.</p>}
   {index===2 && <PlaceBlocks counts={{hundreds:0,tens:4,ones:2}} label="საწყისი მოდელი" showValue={false} size={22}/>}
   {QUESTIONS[index].options.map(option=><label key={option}><input type="radio" name={`diag-${index}`} checked={choice===option} onChange={()=>setChoice(option)}/>{option}</label>)}</fieldset>
   <div className="diagnostic-actions"><button type="button" className="btn btn-primary" disabled={!choice} onClick={()=>advance()}>შემდეგი</button><button type="button" className="btn btn-ghost" onClick={()=>advance(true)}>გამოტოვება</button></div>
  </> : <section aria-live="polite"><h3>რა შევამჩნიეთ</h3><p>{copy[finding.skill].notice} ერთი პასუხი ცოდნის საბოლოო დასკვნა არ არის.</p><p>კითხვების შედეგი: {QUESTIONS.map(q=>`${({place:'თანრიგი',exchange:'ათეულის გადაცვლა',regroup:'გადაჯგუფება',subtract:'ერთეულების გამოკლება'} as const)[q.id]} — ${finding.outcomes[q.id]===null?'გამოტოვებული':finding.outcomes[q.id]?'სწორი':'შესამოწმებელი'}`).join('; ')}. პირველად საყურადღებო ნაბიჯი ავირჩიეთ; გამოტოვებული საკითხები უცნობია.</p><p>{saved?(storage==='memory'?'შედეგი ამ შესვლის განმავლობაში ინახება; მოწყობილობის გადატვირთვის შემდეგ დაიკარგება.':'ეს მინიშნება მხოლოდ ამ მოწყობილობაზე შეინახა.'):'შედეგის შენახვა ვერ მოხერხდა; შეგიძლია ახსნა მაინც გამოიყენო.'}</p>
   <h3>რატომ არის მნიშვნელოვანი</h3><p>{copy[finding.skill].why}</p><h3>ნაბიჯ-ნაბიჯ</h3>{copy[finding.skill].steps.map(step=><p key={step}>{step}</p>)}
   <h3>სცადე ათეულის გადაცვლა</h3><PlaceBlocks counts={{hundreds:0,tens:exchanged?3:4,ones:exchanged?12:2}} label="ათეულებისა და ერთეულების მოდელი" size={22}/><button type="button" className="btn btn-ghost" onClick={()=>setExchanged(!exchanged)}>{exchanged?'თავიდან':'1 ათეულის 10 ერთეულად გადაცვლა'}</button><p>ორივე წარმოდგენა 42-ს უდრის.</p>
   <h3>ამოხსნილი მაგალითი: 42 − 17</h3><p>42 = 30 + 12. ჯერ ერთეულები: 12 − 7 = 5. შემდეგ ათეულები: 30 − 10 = 20. ერთად 20 + 5 = 25.</p>
   <h3>სცადე ერთად</h3><p>32 = 20 + 12. რამდენია 12 − 4? მინიშნება: 12-დან 2 რომ გამოვაკლოთ, მივიღებთ 10-ს; შემდეგ კიდევ 2 გამოვაკლოთ.</p><label>პასუხი <input inputMode="numeric" value={guided} onChange={e=>{setGuided(e.target.value);setGuidedFeedback('');}} /></label><button type="button" className="btn btn-ghost" onClick={()=>setGuidedFeedback(guided.trim()==='8'?'სწორია! 12 − 4 = 8.':'სცადე კიდევ: 12 − 2 = 10, შემდეგ 10 − 2 = 8.')}>შემოწმება</button>{guidedFeedback && <p role="status">{guidedFeedback}</p>}
   <p>უნარის ვარჯიში ჩვეულებრივი, ქულებით შეფასებული ვარჯიშია; მიმდინარე კითხვა და ჩანაწერი შენარჩუნდება გვერდებს შორის გადასვლისას; გადატვირთვამ ან გამოსვლამ შესაძლოა გაუგზავნელი ჩანაწერი წაშალოს.</p><div className="diagnostic-actions">{ref && validSkillRef(ref) && <button type="button" className="btn btn-primary" onClick={()=>{if(!onPractise(ref))setPracticeError(true);}}>ამ უნარის ვარჯიში</button>}<button type="button" className="btn btn-ghost" onClick={onClose}>ჩემს სავარჯიშოზე დაბრუნება</button></div>{practiceError && <p role="alert">ვარჯიში ამჟამად მიუწვდომელია. დაბრუნდი მიმდინარე კითხვაზე; რჩევას შემდეგ საწყის გვერდზეც იპოვი.</p>}
  </section>}
 </div></div>,document.body);
}
