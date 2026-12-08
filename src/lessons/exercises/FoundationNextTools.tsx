import { useState } from 'react';
import { generateQuestion } from '../../practice/generator';
import { COLOR_LIST } from '../../practice/templates/logic';
import { GRADE1_PRACTICE } from '../grade1Foundations';
import { Shape2D } from './Shape2DBoard';
import { ClockFace } from './ClockBoard';
import { BalanceScale } from './BalanceBoard';
import { WEEKDAYS } from './CalendarGeometry';

/** Count each side or corner once; SVG hit targets also support keyboard use. */
export function ShapeDetective({mode}:{mode:'side'|'corner'}) {
 const [shape,setShape]=useState<'triangle'|'square'>('triangle'); const [marked,setMarked]=useState<number[]>([]);
 const toggle=(n:number)=>setMarked(a=>a.includes(n)?a.filter(x=>x!==n):[...a,n]);
 const total=shape==='triangle'?3:4;
 return <div className="lab">
  <div role="group" aria-label="აირჩიე ფიგურა">{(['triangle','square'] as const).map(k=><button key={k} type="button" className="btn btn-ghost" aria-pressed={k===shape} onClick={()=>{setShape(k);setMarked([]);}}>{k==='triangle'?'სამკუთხედი':'კვადრატი'}</button>)}</div>
  <Shape2D spec={{kind:shape}} size={180} markSides={mode==='side'} markCorners={mode==='corner'} litSides={mode==='side'?marked:[]} litCorners={mode==='corner'?marked:[]} onSide={mode==='side'?toggle:undefined} onCorner={mode==='corner'?toggle:undefined} label={shape==='triangle'?'სამკუთხედი':'კვადრატი'}/>
  <div role="group" aria-label={mode==='side'?'გვერდების არჩევა':'კუთხეების არჩევა'}>{Array.from({length:total},(_,i)=><button key={i} type="button" className="btn btn-ghost btn-small" aria-pressed={marked.includes(i+1)} onClick={()=>toggle(i+1)}>{mode==='side'?'გვერდი':'კუთხე'} {i+1}</button>)}</div>
  <p role="status" aria-live="polite">მონიშნულია {marked.length} / {total}. {marked.length===total?'ყველა იპოვე!':'შეეხე თითოეულს.'}</p>
 </div>;
}
const LINES=[{name:'სამკუთხედი',closed:true,path:'M25 80 L65 15 L105 80 Z'},{name:'ღია ხაზი',closed:false,path:'M25 80 L65 15 L105 80'},{name:'წრე',closed:true,path:'M65 15 A35 35 0 1 1 64.9 15 Z'},{name:'მრუდე ღია ხაზი',closed:false,path:'M25 70 Q65 10 105 70'}];
export function OpenClosedLab() {
 const [selected,setSelected]=useState<Record<string,boolean>>({}); const [closed,setClosed]=useState(false);
 return <div className="lab"><p>შეაერთე ხაზის ბოლოები:</p><svg viewBox="0 0 130 100" role="img" aria-label={closed?'ხაზი დახურულია':'ხაზს ღია ბოლოები აქვს'} width="150"><path d="M25 80 L65 15 L105 80" fill="none" stroke="#4a2c1c" strokeWidth="4"/><line x1="105" y1="80" x2={closed?25:90} y2="80" stroke="#16a34a" strokeWidth="4" style={{transition:'x2 0.3s'}}/></svg>
 <div><button type="button" className="btn btn-ghost" onClick={()=>setClosed(v=>!v)}>{closed?'გახსენი':'შეაერთე ბოლოები'}</button></div>
 {LINES.map(line=><div key={line.name} className="lab-note"><svg viewBox="0 0 130 100" role="img" aria-label={line.name} width="76"><path d={line.path} fill="none" stroke="#4a2c1c" strokeWidth="4"/></svg><div role="group" aria-label={`${line.name}: აირჩიე`}>
  {[false,true].map(value=><button key={String(value)} type="button" className="btn btn-ghost btn-small" aria-pressed={selected[line.name]===value} onClick={()=>setSelected(old=>({...old,[line.name]:value}))}>{value?'დახურული':'ღია'}</button>)}</div>
  {line.name in selected && <p role="status">{selected[line.name]===line.closed?'სწორია!':'დააკვირდი, შეხვდა თუ არა ბოლოები ერთმანეთს. სცადე ისევ.'}</p>}</div>)}
 </div>;
}
/** Tap-to-place ordering, with undo and a full-sequence check. */
export function WeekOrder() {
 const [placed,setPlaced]=useState<number[]>([]);const [checked,setChecked]=useState(false);
 const order=[2,0,5,3,6,1,4];const done=placed.length===7; const correct=done&&placed.every((v,i)=>v===i);
 return <div className="lab"><div role="group" aria-label="კვირის დღეების ბარათები">{order.map(i=><button key={i} type="button" className="btn btn-ghost btn-small" disabled={placed.includes(i)} onClick={()=>{setPlaced(a=>[...a,i]);setChecked(false);}}>{WEEKDAYS[i]}</button>)}</div>
 <ol aria-label="არჩეული რიგი">{placed.map(i=><li key={i}>{WEEKDAYS[i]}</li>)}</ol>
 <button type="button" className="btn btn-ghost" disabled={!placed.length} onClick={()=>{setPlaced(a=>a.slice(0,-1));setChecked(false);}}>ბოლო დღის დაბრუნება</button>{' '}
 <button type="button" className="btn btn-primary" disabled={!done} onClick={()=>setChecked(true)}>შეამოწმე რიგი</button>
 {checked&&<p role="status">{correct?'სწორია! კვირა ორშაბათით იწყება.':'რიგი ჯერ არ არის სწორი. დააბრუნე ბოლო დღეები და თავიდან სცადე.'}</p>}
 </div>;
}
const CLUE_CARDS=[{name:'წითელი წრე',color:'red',shape:'circle',glyph:'🔴'},{name:'წითელი კვადრატი',color:'red',shape:'square',glyph:'🟥'},{name:'ლურჯი წრე',color:'blue',shape:'circle',glyph:'🔵'},{name:'ლურჯი კვადრატი',color:'blue',shape:'square',glyph:'🟦'}];
export function ColorClues() {
 const [step,setStep]=useState(1); const [removed,setRemoved]=useState<string[]>([]);const [picked,setPicked]=useState('');const [checked,setChecked]=useState(false);
 return <div className="lab"><ol><li>ფიგურა წითელია.</li>{step===2&&<li>ფიგურა წრე არ არის.</li>}</ol>
 <button type="button" className="btn btn-ghost btn-small" onClick={()=>setStep(s=>s===1?2:1)}>{step===1?'შემდეგი მინიშნება':'მეორე მინიშნების დამალვა'}</button>
 <div role="group" aria-label="ფიგურების გამორიცხვა">{CLUE_CARDS.map(c=><div key={c.name} style={{opacity:removed.includes(c.name)?0.45:1}}><span aria-hidden="true">{c.glyph}</span> {c.name}{' '}<button type="button" className="btn btn-ghost btn-small" aria-pressed={removed.includes(c.name)} onClick={()=>setRemoved(a=>a.includes(c.name)?a.filter(x=>x!==c.name):[...a,c.name])}>{removed.includes(c.name)?'დააბრუნე':'გამორიცხე'}</button>{' '}<button type="button" className="btn btn-ghost btn-small" aria-pressed={picked===c.name} onClick={()=>{setPicked(c.name);setChecked(false);}}>აირჩიე {c.name}</button></div>)}</div>
 <button type="button" className="btn btn-primary" disabled={!picked||step<2} onClick={()=>setChecked(true)}>შეამოწმე</button>
 {checked&&<p role="status">{picked==='წითელი კვადრატი'?'სწორია! წითელია და წრე არ არის.':'ორივე მინიშნებას შეადარე და კიდევ სცადე.'}</p>}
 </div>;
}
export function ShapeTurns() {
 const [turn,setTurn]=useState(0);
 return <div className="lab"><p>სამკუთხედი მობრუნების შემდეგაც სამკუთხედია.</p><div className="f2-row"><Shape2D spec={{kind:'triangle'}} size={120}/><Shape2D spec={{kind:'triangle',size:70,rotate:turn}} size={95}/></div>
 <button type="button" className="btn btn-ghost" onClick={()=>setTurn(x=>(x+45)%360)}>მოაბრუნე პატარა ფიგურა</button><p role="status">მობრუნება: {turn}°. ორივეს სამი გვერდი აქვს.</p></div>;
}
const SEASONS=[{id:'ზამთარი',picture:'❄️'},{id:'გაზაფხული',picture:'🌷'},{id:'ზაფხული',picture:'☀️'},{id:'შემოდგომა',picture:'🍂'}];
export function SeasonMatch() {
 const [answers,setAnswers]=useState<Record<string,string>>({});
 return <div className="lab" role="group" aria-label="სეზონების სურათები">{SEASONS.map(item=><div key={item.id} className="lab-note"><span aria-hidden="true" style={{fontSize:'2rem'}}>{item.picture}</span> <span>{item.id==='ზამთარი'?'თოვლი':item.id==='გაზაფხული'?'ყვავილი':item.id==='ზაფხული'?'მზე':'ჩამოცვენილი ფოთოლი'}</span>
 <div role="group" aria-label={`${item.picture} აირჩიე სეზონი`}>{SEASONS.map(option=><button key={option.id} type="button" className="btn btn-ghost btn-small" aria-pressed={answers[item.id]===option.id} onClick={()=>setAnswers(old=>({...old,[item.id]:option.id}))}>{option.id}</button>)}</div>
 {answers[item.id] && <p role="status">{answers[item.id]===item.id?'სწორია!':'შეხედე სურათს და კიდევ სცადე.'}</p>}</div>)}</div>;
}
const ROUTINE=[{name:'საუზმე',time:'08:00'},{name:'გაკვეთილი',time:'09:00'},{name:'გასეირნება',time:'10:00'}];
export function RoutineOrder() {
 const [placed,setPlaced]=useState<number[]>([]);const [checked,setChecked]=useState(false);
 return <div className="lab"><div role="group" aria-label="დღის მოვლენები">{[1,2,0].map(i=><button key={i} type="button" className="btn btn-ghost" disabled={placed.includes(i)} onClick={()=>{setPlaced(a=>[...a,i]);setChecked(false);}}>{ROUTINE[i].name} {ROUTINE[i].time}</button>)}</div>
 <ol aria-label="შერჩეული რიგი">{placed.map(i=><li key={i}>{ROUTINE[i].name} — {ROUTINE[i].time}</li>)}</ol>
 <button type="button" className="btn btn-ghost" disabled={!placed.length} onClick={()=>{setPlaced(a=>a.slice(0,-1));setChecked(false);}}>ბოლო მოვლენის დაბრუნება</button>{' '}
 <button type="button" className="btn btn-primary" disabled={placed.length!==3} onClick={()=>setChecked(true)}>შეამოწმე რიგი</button>
 {checked&&<p role="status">{placed.every((v,i)=>v===i)?'სწორია: 08:00 → 09:00 → 10:00.':'პირველად ყველაზე ადრეული დრო აირჩიე; სცადე ისევ.'}</p>}</div>;
}
export function NumberClues() {
 const [step,setStep]=useState(1);const [excluded,setExcluded]=useState<number[]>([]);const [picked,setPicked]=useState<number|null>(null);const [checked,setChecked]=useState(false);
 return <div className="lab"><ol><li>რიცხვი 3-ზე მეტია.</li>{step>=2&&<li>რიცხვი 6-ზე ნაკლებია.</li>}{step>=3&&<li>რიცხვი 4 არ არის.</li>}</ol>
 <button type="button" className="btn btn-ghost" disabled={step===3} onClick={()=>setStep(s=>s+1)}>შემდეგი მინიშნება</button>{' '}<button type="button" className="btn btn-ghost" disabled={step===1} onClick={()=>setStep(s=>s-1)}>წინა მინიშნება</button>
 <div role="group" aria-label="რიცხვების გამორიცხვა">{Array.from({length:9},(_,i)=>i+1).map(n=><div key={n} style={{opacity:excluded.includes(n)?0.45:1}}><strong>{n}</strong>{' '}<button type="button" className="btn btn-ghost btn-small" aria-pressed={excluded.includes(n)} onClick={()=>setExcluded(a=>a.includes(n)?a.filter(x=>x!==n):[...a,n])}>{excluded.includes(n)?`დააბრუნე ${n}`:`გამორიცხე ${n}`}</button>{' '}<button type="button" className="btn btn-ghost btn-small" aria-pressed={picked===n} onClick={()=>{setPicked(n);setChecked(false);}}>აირჩიე {n}</button></div>)}</div>
 <button type="button" className="btn btn-primary" disabled={picked===null||step!==3} onClick={()=>setChecked(true)}>შეამოწმე</button>
 {checked&&<p role="status">{picked===5?'სწორია: 5 მეტია 3-ზე, ნაკლებია 6-ზე და არ არის 4.':'შეადარე რიცხვი სამივე მინიშნებას და სცადე ისევ.'}</p>}</div>;
}
/** Compare three clocks; the third differs by half an hour. */
export function DifferentClock() {
 const [picked,setPicked]=useState<number|null>(null);
 const times=[{h:3,m:0},{h:3,m:30},{h:3,m:0}];
 return <div className="lab"><div role="group" aria-label="რომელი საათი აჩვენებს განსხვავებულ დროს?">{times.map((time,i)=><button type="button" key={i} className="btn btn-ghost" aria-pressed={picked===i} onClick={()=>setPicked(i)}><ClockFace time={time} size={96} label={`${i+1}: ${time.h}:${String(time.m).padStart(2,'0')}`}/><span>საათი {i+1}</span></button>)}</div>{picked!==null&&<p role="status">{picked===1?'სწორია: მეორე საათი 3:30-ს აჩვენებს, დანარჩენები — 3:00-ს.':'შეადარე საათისა და წუთის ისრები; სცადე ისევ.'}</p>}</div>;
}
const SYMMETRY_CARDS=[{name:'პირველი სურათი',cells:[0,3,5,6,8,11],symmetric:true},{name:'მეორე სურათი',cells:[0,3,4,8,11],symmetric:false}];
export function SymmetrySort() {
 const [selected,setSelected]=useState<Record<string,boolean>>({});
 return <div className="lab"><p>შეადარე თითოეული სურათის მარცხენა და მარჯვენა მხარე მონიშნული ხაზის მიმართ.</p>{SYMMETRY_CARDS.map(card=><div key={card.name}><svg width="160" height="120" viewBox="0 0 160 120" role="img" aria-label={`${card.name}: ოთხსვეტიანი ბადე; შევსებული უჯრები ${card.cells.map(c=>`${Math.floor(c/4)+1} რიგი, ${c%4+1} სვეტი`).join('; ')}`}>
 {Array.from({length:12},(_,i)=><rect key={i} x={20+(i%4)*30} y={10+Math.floor(i/4)*30} width="28" height="28" fill={card.cells.includes(i)?'#9a3412':'#fffaf2'} stroke="#9a3412"/>)}<line x1="80" x2="80" y1="5" y2="105" stroke="#da4e68" strokeWidth="3" strokeDasharray="5 3"/></svg><div role="group" aria-label={card.name}>{[true,false].map(v=><button key={String(v)} type="button" className="btn btn-ghost" aria-pressed={selected[card.name]===v} onClick={()=>setSelected(a=>({...a,[card.name]:v}))}>{v?'სიმეტრიულია':'არ არის სიმეტრიული'}</button>)}</div>{card.name in selected&&<p role="status">{selected[card.name]===card.symmetric?'სწორია!':'შეადარე ხაზი ორივე მხარეს და სცადე ისევ.'}</p>}</div>)}</div>;
}
/** Guided two-clue bridge: 2 + ? must balance 5, and the missing number is odd. */
export function BalanceNumberClues() {
 const [step,setStep]=useState(1);const [picked,setPicked]=useState<number|null>(null);const [removed,setRemoved]=useState<number[]>([]);const [checked,setChecked]=useState(false);
 return <div className="lab"><ol><li>მარჯვნივ არის 2 საგანი. რამდენი უნდა დავამატოთ, რომ 5-ს გაუტოლდეს?</li>{step===2&&<li>დასამატებელი რიცხვი კენტია.</li>}</ol><button type="button" className="btn btn-ghost" onClick={()=>setStep(s=>s===1?2:1)}>{step===1?'შემდეგი მინიშნება':'მეორე მინიშნების დამალვა'}</button>
 <BalanceScale label="შეადარე სასწორის მხარეები" scale={{left:{weights:[1,1,1,1,1]},right:{weights:[1,1,...Array(picked??0).fill(1)]}}} size={260}/>
 <div role="group" aria-label="რიცხვების ვარიანტები">{[1,2,3,4,5].map(n=><div key={n} style={{opacity:removed.includes(n)?0.45:1}}><button type="button" className="btn btn-ghost btn-small" aria-pressed={removed.includes(n)} onClick={()=>setRemoved(a=>a.includes(n)?a.filter(x=>x!==n):[...a,n])}>{removed.includes(n)?`დააბრუნე ${n}`:`გამორიცხე ${n}`}</button>{' '}<button type="button" className="btn btn-ghost btn-small" aria-pressed={picked===n} onClick={()=>{setPicked(n);setChecked(false);}}>აირჩიე {n}</button></div>)}</div><button type="button" className="btn btn-primary" disabled={picked===null||step<2} onClick={()=>setChecked(true)}>შეამოწმე</button>{checked&&<p role="status">{picked===3?'სწორია: 2 + 3 = 5 და 3 კენტია.':'შეამოწმე სასწორი და ორივე მინიშნება; სცადე ისევ.'}</p>}</div>;
}

/** Complete the actual bank's color pattern and reveal the missing shape on success. */
export function ColorPatternBank() {
 const q=generateQuestion(GRADE1_PRACTICE.logicColors,410,{templateId:'g1-u16-1-ab-color-sequence'});
 const [picked,setPicked]=useState<string|null>(null);
 if(!q)return <p>სავარჯიშო დროებით მიუწვდომელია.</p>;
 const emoji=COLOR_LIST.find(c=>c.name===q.answer)?.emoji;
 const image=picked===q.answer&&emoji?q.visual?.replace('❓',emoji):q.visual;
 return <div className="lab"><p>{q.prompt}</p><p role="img" aria-label={picked===q.answer?`დასრულებული მიმდევრობა: ${q.prompt.replace('___',q.answer)}`:'ფერების მიმდევრობა, ბოლო ფერი აკლია'} style={{fontSize:'2rem'}}>{image}</p><div role="group" aria-label="აირჩიე ფერი">{q.options.map(option=><button key={option} type="button" className="btn btn-ghost" aria-pressed={picked===option} onClick={()=>setPicked(option)}>{option}</button>)}</div>{picked!==null&&<p role="status">{picked===q.answer?'სწორია! '+q.explanation:'წყვილი იპოვე და კიდევ სცადე.'}</p>}</div>;
}
