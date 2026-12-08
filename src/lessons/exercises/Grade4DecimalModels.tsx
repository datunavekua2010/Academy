import {useState} from 'react';
export function Grade4DecimalModels(){
 const [parts,setParts]=useState<10|100>(10);const [picked,setPicked]=useState<number[]>([]);
 const decimal=parts===10?`0,${picked.length}`:`0,${String(picked.length).padStart(2,'0')}`;
 const shown=picked.length===parts?'1,00':decimal;
 return <section className="lab"><p>აირჩიე მეათედები ან მეასედები; შეეხე ტოლ ნაწილებს და გააფერადე. ათი მეათედი ან ასი მეასედი ერთი მთელია.</p><div role="group" aria-label="მოდელის დანაყოფები">{([10,100] as const).map(x=><button type="button" key={x} className="btn btn-ghost" aria-pressed={parts===x} onClick={()=>{setParts(x);setPicked([])}}>{x===10?'მეათედები':'მეასედები'}</button>)}</div><div role="group" aria-label={`${parts} ტოლი ნაწილი`} style={{display:'grid',gridTemplateColumns:'repeat(10, minmax(28px, 35px))',gap:2,margin:'10px 0'}}>{Array.from({length:parts},(_,i)=><button key={i} type="button" aria-label={`ნაწილი ${i+1}`} aria-pressed={picked.includes(i)} onClick={()=>setPicked(p=>p.includes(i)?p.filter(x=>x!==i):[...p,i])} style={{aspectRatio:'1',padding:0,minWidth:28,border:'1px solid #9a3412',background:picked.includes(i)?'#ea580c':'#fff'}}/>)}</div><p role="status">შეღებილია {picked.length}/{parts} = {shown}.</p><button type="button" className="btn btn-ghost" onClick={()=>setPicked([])}>გასუფთავება</button></section>;
}
