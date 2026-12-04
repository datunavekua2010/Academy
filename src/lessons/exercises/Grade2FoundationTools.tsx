import { useState } from 'react';
import { AddLab, SubtractLab } from './AddSubTools';
import { numberName } from '../numberNames';
import { PlaceBlocks } from './PlaceValueBoard';
import { BuildDouble } from './FoundationTools';

export function Grade2Chart({target}:{target:number}) {
 const [selected,setSelected]=useState<number|null>(null);const [hint,setHint]=useState(false);
 const row=(n:number)=>Math.floor((n-1)/10);const col=(n:number)=>(n-1)%10;
 return <div className="foundation-chart-wrap"><p>იპოვე {target}.</p><div className="foundation-chart" role="group" aria-label="ასეულის ცხრილი">{Array.from({length:100},(_,i)=>i+1).map(n=><button type="button" key={n} aria-label={`რიცხვი ${n}`} aria-pressed={selected===n} className={selected===n?'is-active':''} style={selected!==null&&(row(selected)===row(n)||col(selected)===col(n))&&selected!==n?{background:'#e2f4e8'}:hint&&row(n)===row(target)?{outline:'2px solid #a8762c'}:undefined} onClick={()=>setSelected(n)}>{n}</button>)}</div>
 <p role="status">{selected===null?'შეეხე რიცხვს.':selected===target?'სწორია!':`ჯერ არა. შეამოწმე ${row(target)+1}-ე მწკრივი და სცადე ისევ.`}</p><button type="button" className="btn btn-ghost btn-small" onClick={()=>setHint(v=>!v)}>{hint?'დამალე მინიშნება':'მინიშნება'}</button>{hint&&<p>რიცხვი {row(target)+1}-ე მწკრივშია. შეადარე ამ მწკრივის რიცხვები.</p>}</div>;
}
const NUMBERS=[12,24,46];
export function NumberWordMatch() {
 const [selected,setSelected]=useState<number|null>(null);const [matches,setMatches]=useState<number[]>([]);const [note,setNote]=useState('');
 return <div className="lab"><p>ჯერ რიცხვი აირჩიე, შემდეგ — მისი სახელი.</p><div role="group" aria-label="რიცხვები">{NUMBERS.map(n=><button type="button" key={n} className="btn btn-ghost" disabled={matches.includes(n)} aria-pressed={selected===n} onClick={()=>setSelected(n)}>{n}</button>)}</div><div role="group" aria-label="რიცხვების სახელები">{[46,12,24].map(n=><button type="button" key={n} className="btn btn-ghost" disabled={matches.includes(n)||selected===null} onClick={()=>{if(selected===n){setMatches(a=>[...a,n]);setSelected(null);setNote('სწორია!');}else setNote('კიდევ წაიკითხე და სცადე ისევ.');}}>{numberName(n)}</button>)}</div><p role="status">{matches.length===3?'ყველა წყვილი იპოვე!':note}</p></div>;
}
export function OrdinalRow() {
 const glyphs=['🐻','🐱','🐸','🐰','🦊'];const [target,setTarget]=useState(0);const [picked,setPicked]=useState<number|null>(null);const targets=[1,3,5];
 return <div className="lab"><p>მარცხნიდან აირჩიე {targets[target]}-ე სათამაშო.</p><div role="group" aria-label="სათამაშოების რიგი">{glyphs.map((g,i)=><button type="button" className="btn btn-ghost" key={g} aria-label={`${i+1}-ე სათამაშო`} aria-pressed={picked===i} onClick={()=>setPicked(i)}>{g}</button>)}</div>{picked!==null&&<p role="status">{picked+1===targets[target]?'სწორია!':'დაიწყე მარცხნიდან და სათითაოდ დაითვალე.'}</p>}<button type="button" className="btn btn-ghost" onClick={()=>{setTarget((target+1)%targets.length);setPicked(null);}}>შემდეგი ადგილი</button></div>;
}
const MODELS=[{tens:3,ones:4},{tens:4,ones:3},{tens:2,ones:4}];
export function ModelChoice() {
 const [picked,setPicked]=useState<number|null>(null);
 return <div className="lab"><p>რომელი მოდელი აჩვენებს 34-ს?</p><div role="group" aria-label="მოდელები">{MODELS.map((m,i)=><button key={i} type="button" className="btn btn-ghost" aria-label={`მოდელი ${i+1}: ${m.tens} ათეული და ${m.ones} ერთეული`} aria-pressed={picked===i} onClick={()=>setPicked(i)}><PlaceBlocks counts={{hundreds:0,tens:m.tens,ones:m.ones}} size={22} label={`მოდელი ${i+1}`} showValue={false}/></button>)}</div>{picked!==null&&<p role="status">{picked===0?'სწორია: 3 ათეული და 4 ერთეული.':MODELS[picked].tens!==3?'ჯერ ათეულები შეამოწმე.':'ახლა ერთეულები შეამოწმე.'}</p>}</div>;
}
export function LineWalk({start,target}:{start:number;target:number}) {
 const [n,setN]=useState(start);const [step,setStep]=useState(1);
 return <div className="lab"><p>დაიწყე {start}-დან და მიდი {target}-მდე. მიმდინარე რიცხვია <strong>{n}</strong>.</p><div aria-label="რიცხვითი ღერძის ახლო მონაკვეთი" className="foundation-actions">{Array.from({length:Math.min(11,101-Math.max(0,Math.min(90,n-5)))},(_,i)=>Math.max(0,Math.min(90,n-5))+i).map(x=><span key={x} className={n===x?'foundation-next-slot':''}>{x} </span>)}</div><div role="group" aria-label="ნაბიჯის ზომა">{[1,5,10].map(v=><button key={v} type="button" className="btn btn-ghost" aria-pressed={step===v} onClick={()=>setStep(v)}>{v}</button>)}</div><div className="foundation-actions"><button type="button" className="btn btn-ghost" disabled={n-step<0} onClick={()=>setN(n-step)}>← {step}-ით უკან</button><button type="button" className="btn btn-ghost" disabled={n+step>100} onClick={()=>setN(n+step)}>{step}-ით წინ →</button><button type="button" className="btn btn-ghost" onClick={()=>setN(start)}>თავიდან</button></div><p role="status">{n===target?'მიზანს მიაღწიე!':`ახლა ხარ ${n}-ზე. მარჯვნივ მეტი, მარცხნივ ნაკლებია.`}</p></div>;
}
const ROMANS=[['I',1],['V',5],['X',10],['L',50]] as const;
export function RomanLab() {
 const [active,setActive]=useState(0);return <div className="lab"><div role="group" aria-label="რომაული სიმბოლოები">{ROMANS.map(([symbol],i)=><button key={symbol} type="button" className="btn btn-ghost" aria-pressed={active===i} onClick={()=>setActive(i)}>{symbol}</button>)}</div><p role="status">{ROMANS[active][0]} ნიშნავს {ROMANS[active][1]}-ს.</p></div>;
}
export function ChooseDouble() {
 const [n,setN]=useState(2);return <div><div role="group" aria-label="აირჩიე რიცხვი">{[2,3,4,5].map(x=><button key={x} type="button" className="btn btn-ghost" aria-pressed={x===n} onClick={()=>setN(x)}>{x}</button>)}</div><BuildDouble key={n} amount={n}/></div>;
}
export function MultiAdd() {
 const groups=[2,3,4];const [chosen,setChosen]=useState<number[]>([]);
 const sum=chosen.reduce((s,i)=>s+groups[i],0);
 return <div className="lab"><p>აირჩიე ორი ჯგუფი ნებისმიერი რიგით, შემდეგ დაამატე მესამე.</p><div role="group" aria-label="საგნების ჯგუფები">{groups.map((n,i)=><button key={i} type="button" className="btn btn-ghost" aria-pressed={chosen.includes(i)} disabled={chosen.includes(i)} onClick={()=>setChosen(a=>[...a,i])}>{'● '.repeat(n)} ({n})</button>)}</div><p role="status">{chosen.length?`${chosen.map(i=>groups[i]).join(' + ')} = ${sum}${chosen.length===3?' — ყველა ჯგუფი შეკრებილია.':''}`:'შეეხე პირველ ჯგუფს.'}</p><button type="button" className="btn btn-ghost" onClick={()=>setChosen([])}>თავიდან</button></div>;
}

/** Choose a two-digit strategy without limiting the pupil to a single method. */
export function OperationStrategy({a,b,op}:{a:number;b:number;op:'add'|'subtract'}) {
 const [mode,setMode]=useState<'blocks'|'line'|'mental'>('blocks');const [answer,setAnswer]=useState('');const [note,setNote]=useState('');const target=op==='add'?a+b:a-b;
 return <div className="foundation-lab"><p>{a} {op==='add'?'+':'−'} {b} = ?</p><div role="group" aria-label="სტრატეგიის არჩევა" className="foundation-actions">{([['blocks','ბლოკები'],['line','რიცხვითი ღერძი'],['mental','გონებაში']] as const).map(([m,label])=><button type="button" key={m} className="btn btn-ghost" aria-pressed={mode===m} onClick={()=>{setMode(m);setNote('');}}>{label}</button>)}</div>
 {mode==='blocks'?op==='add'?<AddLab tool={{tool:'add-lab',examples:[{a,b}]}}/>:<SubtractLab tool={{tool:'subtract-lab',examples:[{a,b}]}}/>:mode==='line'?<LineWalk start={a} target={target}/>:<div><label>პასუხი <input inputMode="numeric" value={answer} onChange={e=>setAnswer(e.target.value)}/></label><button type="button" className="btn btn-ghost" onClick={()=>setNote(!answer.trim()?'ჩაწერე პასუხი.':Number(answer)===target?'სწორია!':op==='add'?'ჯერ ათეულები, შემდეგ ერთეულები შეამოწმე.':'შეამოწმე, რამდენი ათეული და ერთეული გამოაკელი.')}>შეამოწმე</button><p role="status">{note}</p></div>}</div>;
}
/** Pair any two addends first, then combine with the remaining number. */
export function HelpfulPair() {
 const nums=[6,4,3];const [chosen,setChosen]=useState<number[]>([]);const [done,setDone]=useState(false);const sum=chosen.reduce((n,i)=>n+nums[i],0);const rest=nums.find((_,i)=>!chosen.includes(i));
 return <div className="foundation-lab"><p>შეარჩიე ორი შესაკრები; შემდეგ დაამატე დარჩენილი.</p><div className="foundation-actions" role="group" aria-label="შესაკრებები">{nums.map((n,i)=><button key={i} type="button" className="btn btn-ghost" disabled={chosen.includes(i)||chosen.length===2} onClick={()=>setChosen(x=>[...x,i])}>{n}</button>)}</div><p role="status">{chosen.length===2?`${nums[chosen[0]]} + ${nums[chosen[1]]} = ${sum}. ${sum===10?'ეს წყვილი ათეულს ქმნის.':'სხვა წყვილით დაწყებაც შეიძლება.'}${done?` ${sum} + ${rest} = ${sum+(rest??0)}.`:''}`:chosen.length===1?'აირჩიე მეორე რიცხვი.':'აირჩიე პირველი რიცხვი.'}</p><button type="button" className="btn btn-ghost" disabled={chosen.length!==2||done} onClick={()=>setDone(true)}>დაამატე დარჩენილი</button><button type="button" className="btn btn-ghost" onClick={()=>{setChosen([]);setDone(false);}}>თავიდან</button></div>;
}
