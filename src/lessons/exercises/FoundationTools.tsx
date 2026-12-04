import { useState } from 'react';
import { ObjectField } from './Objects';

export function ClassRules() {
  const rules = [
    ['👀', 'ვუყურებ და ვუსმენ', 'ვუყურებ ეკრანს და ყურადღებით ვუსმენ ახსნას.'],
    ['✋', 'ჯერ თავად ვცდილობ', 'ჯერ თავად ვფიქრობ და შემდეგ ვამოწმებ პასუხს.'],
    ['🌱', 'შეცდომით ვსწავლობ', 'შეცდომა სწავლის ნაწილია. შემიძლია ხელახლა ვცადო.'],
  ];
  const [open, setOpen] = useState<number | null>(null);
  return <div className="foundation-rules">{rules.map(([icon, title, detail], i) => <div key={title}>
    <button type="button" className="foundation-rule" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}><span aria-hidden="true">{icon}</span> {title}</button>
    {open === i && <p>{detail}</p>}
  </div>)}</div>;
}

export function PositionLab() {
  const [slot, setSlot] = useState(1);
  const positions = ['მარცხნივ', 'შუაში', 'მარჯვნივ'];
  return <div className="foundation-lab"><div className="foundation-row" aria-label={`ბურთი ${positions[slot]} არის`}>
    {positions.map((position, i) => <div key={position}><span aria-hidden="true">{i === slot ? '⚽' : '◯'}</span><small>{position}</small></div>)}
  </div><p>სად გადავიტანოთ ბურთი?</p><div className="foundation-actions">{positions.map((position, i) => <button type="button" key={position} className="btn btn-ghost" aria-pressed={slot === i} onClick={() => setSlot(i)}>{position}</button>)}</div><p role="status">ბურთი {positions[slot]} არის.</p></div>;
}

export function ParityLab({ start }: { start: number }) {
  const [count, setCount] = useState(start);
  const [pairs, setPairs] = useState(0);
  const maximum = Math.floor(count / 2);
  const remaining = count - pairs * 2;
  return <div className="foundation-lab"><div className="foundation-actions"><button type="button" className="btn btn-ghost" disabled={count <= 1} onClick={() => { setCount(count - 1); setPairs(0); }}>− ერთი საგანი</button><strong>{count} საგანი</strong><button type="button" className="btn btn-ghost" disabled={count >= 20} onClick={() => { setCount(count + 1); setPairs(0); }}>+ ერთი საგანი</button></div>
    <div className="foundation-pairs" aria-label={`${pairs} წყვილი; ${remaining} დაუწყვილებელი`}>{Array.from({ length: pairs }, (_, i) => <span key={i}>● ●</span>)}{Array.from({ length: remaining }, (_, i) => <span key={`remaining-${i}`}>●</span>)}</div>
    <button type="button" className="btn btn-primary" disabled={pairs >= maximum} onClick={() => setPairs(pairs + 1)}>ორი საგნის დაწყვილება</button>
    <p role="status">{pairs < maximum ? `წყვილები: ${pairs}. კიდევ შეგიძლია ორი საგანი დააწყვილო.` : remaining === 0 ? 'ყველას ჰყავს წყვილი: ეს ლუწი რაოდენობაა.' : 'ერთი საგანი უწყვილოდ დარჩა: ეს კენტი რაოდენობაა.'}</p>
  </div>;
}

export function HundredChart({ start }: { start: number }) {
  const [selected, setSelected] = useState(start);
  return <div className="foundation-chart-wrap"><p>მონიშნულია {selected}. მარჯვნივ — ერთით მეტი, ქვემოთ — ათით მეტი.</p>
    <div className="foundation-chart" role="group" aria-label="ასეულის ცხრილი">{Array.from({length:100}, (_,i) => i + 1).map(n => <button key={n} type="button" aria-label={`რიცხვი ${n}`} aria-pressed={selected === n} className={selected === n ? 'is-active' : ''} onClick={() => setSelected(n)}>{n}</button>)}</div>
    <div className="foundation-actions">{[{label:'მარცხნივ', next:selected-1, ok:selected%10!==1}, {label:'მარჯვნივ', next:selected+1, ok:selected%10!==0}, {label:'ზემოთ', next:selected-10, ok:selected>10}, {label:'ქვემოთ', next:selected+10, ok:selected<=90}].map(({label,next,ok}) => <button key={label} type="button" className="btn btn-ghost btn-small" disabled={!ok} onClick={() => setSelected(next)}>{label}</button>)}</div>
    <p role="status">რიცხვი {selected}</p></div>;
}
export function TenGroups({ groups }: { groups: number }) {
  const [revealed, setRevealed] = useState(1);
  const [open, setOpen] = useState<number | null>(null);
  const [counted, setCounted] = useState<Record<number, number[]>>({});
  const [note, setNote] = useState('');
  return <div className="foundation-lab"><p>ათეულები: {revealed}. სულ {revealed*10} საგანი.</p><div className="foundation-tens">{Array.from({length:revealed},(_,i)=><div key={i} className="foundation-ten"><button type="button" aria-expanded={open===i} onClick={() => { setOpen(open===i ? null : i); setNote(''); }}>ათეული {i+1}</button><span aria-hidden="true">● ● ● ● ●<br />● ● ● ● ●</span>{open===i && <div><p>შეეხე საგნებს და დაითვალე.</p><ObjectField count={10} glyph="star" layout="rows" counted={counted[i] ?? []} label={`ათეული ${i+1}`} onTap={(index) => {
    const previous = counted[i] ?? [];
    if (previous.includes(index)) { setNote('ეს საგანი უკვე დათვალე.'); return; }
    setCounted((all) => ({...all, [i]: [...previous, index]}));
    setNote(previous.length === 9 ? 'ათეული ათი საგანია.' : `დათვლილია ${previous.length + 1}.`);
  }} /></div>}</div>)}</div><button type="button" className="btn btn-primary" disabled={revealed>=groups} onClick={()=>setRevealed(revealed+1)}>კიდევ ერთი ათეული</button><p role="status">{note || `${revealed*10}${revealed===10 ? ' — მივაღწიეთ 100-ს!' : ''}`}</p></div>;
}
export function CountPath({ start, direction, steps }: {start:number; direction:'forward'|'backward'; steps:number}) {
  const [count,setCount]=useState(0); const [note,setNote]=useState(''); const [hints,setHints]=useState(false);
  const current=start+(direction==='forward'?count:-count); const goal=current+(direction==='forward'?1:-1);
  const choices=[goal-1,goal,goal+1].filter(n=>n>=0&&n<=100);
  return <div className="foundation-lab"><p>ამჟამინდელი რიცხვია <strong>{current}</strong>. შეეხე {direction==='forward'?'შემდეგ':'წინა'} რიცხვს.</p>
    <div className="foundation-actions">{choices.map(n=><button key={n} type="button" className="btn btn-ghost" disabled={count>=steps} onClick={()=>{if(n===goal){setCount(count+1);setNote('სწორია, ერთი ნაბიჯით გადავედით.'); if(count>=1)setHints(false);}else setNote('სცადე ისევ: მხოლოდ ერთი ნაბიჯით გადავდივართ.');}}>{n}</button>)}</div>
    <button type="button" className="btn btn-ghost btn-small" onClick={()=>setHints(!hints)}>{hints?'დამალე მინიშნება':'მინიშნება'}</button>{hints&&<p>{direction==='forward'?'წინ თვლისას ერთს ვამატებთ.':'უკან თვლისას ერთს ვაკლებთ.'}</p>}
    <p role="status">{count>=steps?'ყოჩაღ, გზა გაიარე.':note}</p></div>;
}
export function SortSymbols({mode}: {mode:'parity'|'symbols'}) {
  const items=mode==='parity'?['4','7','12','15','20','9']:['ა','4','ბ','7','გ','2'];
  const [index,setIndex]=useState(0); const [note,setNote]=useState('');
  const item=items[index]; const correct=mode==='parity'?Number(item)%2===0?'first':'second':/^\d$/.test(item)?'first':'second';
  function pick(value:string) { if(value===correct){setNote('სწორია!');setIndex(index+1);}else setNote('ჯერ არ არის სწორი. დააკვირდი და სცადე ისევ.'); }
  return <div className="foundation-lab"><p>{mode==='parity'?'დაალაგე ლუწი და კენტი რიცხვები.':'დაალაგე ციფრები და ასოები.'}</p>{index<items.length?<><strong className="foundation-sort-item">{item}</strong><div className="foundation-actions"><button type="button" className="btn btn-ghost" onClick={()=>pick('first')}>{mode==='parity'?'ლუწი':'ციფრი'}</button><button type="button" className="btn btn-ghost" onClick={()=>pick('second')}>{mode==='parity'?'კენტი':'ასო'}</button></div></>:<p>ყველა ბარათი დაალაგე.</p>}<p role="status">{note}</p><button type="button" className="btn btn-ghost btn-small" onClick={()=>{setIndex(0);setNote('');}}>თავიდან</button></div>;
}

/** One explicit tap makes one pair. Unpaired counters stay visible throughout. */
export function PairGroups({a, b}: {a:number; b:number}) {
  const [paired, setPaired] = useState(0);
  const max = Math.min(a,b);
  return <div className="foundation-lab"><p>შეაერთე თითო საგანი ორივე ჯგუფიდან.</p>
    <div aria-label={`დაწყვილებულია ${paired}; დარჩა ა: ${a-paired}, ბ: ${b-paired}`}>
      <p>წყვილები: {Array.from({length:paired},(_,i)=><span key={i}>🟠↔🔵 </span>)}</p>
      <p>ჯგუფი ა: {Array.from({length:a-paired},(_,i)=><span key={i}>🟠 </span>)}</p>
      <p>ჯგუფი ბ: {Array.from({length:b-paired},(_,i)=><span key={i}>🔵 </span>)}</p>
    </div>
    <button type="button" className="btn btn-primary" disabled={paired===max} onClick={()=>setPaired(paired+1)}>ერთი წყვილის შექმნა</button>{' '}
    <button type="button" className="btn btn-ghost" onClick={()=>setPaired(0)}>თავიდან</button>
    <p role="status">{paired===max ? a===b ? 'ყველა საგანს წყვილი ჰყავს; ჯგუფები ტოლია.' : `დარჩა ${Math.abs(a-b)} საგანი ${a>b?'ა':'ბ'} ჯგუფში.` : `შექმნილია ${paired} წყვილი.`}</p>
  </div>;
}

/** Tap counters into the combined area, tracking each group independently. */
export function JoiningGroups({groups}: {groups:number[]}) {
  const [moved,setMoved]=useState<number[]>(groups.map(()=>0));
  const total=moved.reduce((a,b)=>a+b,0);
  const labels=['ა','ბ','გ'];
  return <div className="foundation-lab"><p>შეეხე ჯგუფის ღილაკს — თითო შეხებით ერთი საგანი ერთიანდება.</p>
    {groups.map((n,i)=><div key={i} className="foundation-join-row"><strong>ჯგუფი {labels[i]}</strong>: {Array.from({length:n-moved[i]},(_,j)=><span aria-hidden="true" key={j}>{['🟠','🔵','🟩'][i]}</span>)} <button className="btn btn-ghost btn-small" type="button" disabled={moved[i]===n} onClick={()=>setMoved(x=>x.map((v,k)=>k===i?v+1:v))}>ჯგუფი {labels[i]}: ერთის გაერთიანება</button></div>)}
    <p>ერთად: {moved.map((n,i)=>Array.from({length:n},(_,j)=><span aria-hidden="true" key={`${i}-${j}`}>{['🟠','🔵','🟩'][i]}</span>))}</p>
    <p role="status">ერთიან ჯგუფშია {total} საგანი{total===groups.reduce((a,b)=>a+b,0)?`: ${groups.join(' + ')} = ${total}.`:'.'}</p>
    <button className="btn btn-ghost btn-small" type="button" onClick={()=>setMoved(groups.map(()=>0))}>თავიდან</button>
  </div>;
}
export function AdditionWays({target}:{target:number}) {
  const [a,setA]=useState(0); const [b,setB]=useState(0); const [found,setFound]=useState<string[]>([]); const [note,setNote]=useState('');
  const save=()=>{ if(a+b!==target){setNote(`ჯერ ${a+b} არის. სცადე კიდევ.`);return;} const key=[a,b].sort((x,y)=>x-y).join('+'); if(found.includes(key)){setNote('ეს წყვილი უკვე ნაპოვნია, თუნდაც შებრუნებული იყოს.');return;} setFound([...found,key]);setNote('ახალი წყვილი იპოვე!'); };
  return <div className="foundation-lab"><p>სამიზნე: {target}. შექმენი ორი ჯგუფი.</p>{([['ა',a,setA],['ბ',b,setB]] as const).map(([label,n,set])=><div className="foundation-actions" key={label}><button type="button" className="btn btn-ghost btn-small" disabled={n===0} onClick={()=>set(n-1)} aria-label={`${label} ჯგუფიდან ერთის ამოღება`}>−</button><span>{label}: {n} · {Array.from({length:n},()=> '●').join(' ')}</span><button type="button" className="btn btn-ghost btn-small" disabled={n===target} onClick={()=>set(n+1)} aria-label={`${label} ჯგუფში ერთის დამატება`}>+</button></div>)}
    <p>{a} + {b} = {a+b}</p><button className="btn btn-primary" type="button" onClick={save}>შეამოწმე წყვილი</button><p role="status">{note}</p><p>ნაპოვნია: {found.length?found.join(', '):'ჯერ არა'}</p>
  </div>;
}
export function AdditionTable() {
  const [selected,setSelected]=useState<[number,number] | null>(null); const [shown,setShown]=useState<number[]>([]);
  return <div className="foundation-lab"><p>აირჩიე უჯრა: მისი მწკრივი და სვეტი შესაკრებებია.</p><div className="foundation-add-table" role="group" aria-label="შეკრების ცხრილი">
    <span>+</span>{Array.from({length:6},(_,i)=><strong key={`h${i}`} className={selected?.[1]===i?'is-active':''}>{i}</strong>)}
    {Array.from({length:6},(_,r)=><span className="foundation-add-row" key={r}><strong className={selected?.[0]===r?'is-active':''}>{r}</strong>{Array.from({length:6},(_,c)=>{const id=r*6+c;return <button type="button" key={c} className={selected?.[0]===r||selected?.[1]===c?'is-active':''} aria-label={`მწკრივი ${r}, სვეტი ${c}${shown.includes(id)?`, ჯამი ${r+c}`:''}`} onClick={()=>{setSelected([r,c]);setShown(x=>x.includes(id)?x:[...x,id]);}}>{shown.includes(id)?r+c:'?'}</button>;})}</span>)}
    </div><p role="status">{selected?`${selected[0]} + ${selected[1]} = ${selected[0]+selected[1]}`:'უჯრა ჯერ არ აგირჩევია.'}</p></div>;
}
export function BuildDouble({amount}:{amount:number}) {
 const [other,setOther]=useState(0); const [joined,setJoined]=useState(false);
 return <div className="foundation-lab"><p>ჯგუფი ა: {Array.from({length:amount},()=> '●').join(' ')}</p><p>ჯგუფი ბ: {Array.from({length:other},()=> '○').join(' ') || 'ცარიელია'}</p>
 <div className="foundation-actions"><button type="button" className="btn btn-ghost" disabled={other===0||joined} onClick={()=>setOther(other-1)}>− ერთი ბ ჯგუფიდან</button><button type="button" className="btn btn-ghost" disabled={other===10||joined} onClick={()=>setOther(other+1)}>+ ერთი ბ ჯგუფში</button><button type="button" className="btn btn-primary" disabled={other!==amount||joined} onClick={()=>setJoined(true)}>ტოლი ჯგუფების გაერთიანება</button><button type="button" className="btn btn-ghost" onClick={()=>{setOther(0);setJoined(false);}}>თავიდან</button></div><p role="status">{joined?`${amount} + ${amount} = ${amount*2}`:other===amount?'ჯგუფები ტოლია; ახლა გააერთიანე.':'შექმენი იმდენივე საგანი ბ ჯგუფში.'}</p></div>;
}
export function GuidedOrder({items,direction}:{items:number[];direction:'asc'|'desc'}) {
 const [placed,setPlaced]=useState<number[]>([]); const [note,setNote]=useState('');const [hint,setHint]=useState(false);
 const available=items.filter(n=>!placed.includes(n)); const expected=direction==='asc'?Math.min(...available):Math.max(...available);
 return <div className="foundation-lab"><p>{direction==='asc'?'უმცირესიდან უდიდესისკენ':'უდიდესიდან უმცირესისკენ'}</p>
 <div className="foundation-actions" aria-label="დასალაგებელი რიცხვები">{items.map(n=><button key={n} type="button" className="btn btn-ghost" disabled={placed.includes(n)} onClick={()=>{if(n===expected){setPlaced([...placed,n]);setNote('სწორია!');setHint(false);}else setNote('ჯერ არა. შეადარე დარჩენილი რიცხვები და ისევ სცადე.');}}>{n}</button>)}</div>
 <p>რიგი: {items.map((_,i)=><span key={i} className={i===placed.length?'foundation-next-slot':''}>{placed[i]??'□'} </span>)}</p>
 <button type="button" className="btn btn-ghost btn-small" onClick={()=>setHint(!hint)}>{hint?'დამალე მინიშნება':'მინიშნება'}</button>{hint&&<p>{direction==='asc'?'მოძებნე დარჩენილთაგან უმცირესი.':'მოძებნე დარჩენილთაგან უდიდესი.'}</p>}
 <p role="status">{available.length===0?'რიგი მზადაა!':note}</p><button type="button" className="btn btn-ghost btn-small" onClick={()=>{setPlaced([]);setNote('');setHint(false);}}>თავიდან</button></div>;
}
