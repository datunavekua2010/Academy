import { useState } from 'react';
import { TakeAwayBoard } from './TakeAwayBoard';
import { SplitBoard } from './SplitBoard';
import { JumpExplore } from './JumpTools';

/** Individual tap targets; a removed counter can always be restored. */
export function RemoveObjects({total, goal}:{total:number;goal?:number}) {
 const [removed,setRemoved]=useState<number[]>([]); const [hint,setHint]=useState(false);
 return <div className="foundation-lab"><p>{goal===undefined?'შეეხე საგანს, რომ გამოიტანო.':`${total} საგნიდან გამოიტანე ${goal}.`}</p>
 <TakeAwayBoard total={total} glyph="apple" removed={removed} onToggle={(i)=>setRemoved(x=>x.includes(i)?x.filter(n=>n!==i):[...x,i])} showRemaining label="საგნების ჯგუფი" />
 <p role="status">{total} − {removed.length} = {total-removed.length}.{goal!==undefined && removed.length===goal?' საჭირო რაოდენობა გამოტანილია.':''}</p>
 <button type="button" className="btn btn-ghost btn-small" onClick={()=>setHint(!hint)}>{hint?'დამალე მინიშნება':'მინიშნება'}</button>{hint&&<p>გამოტანილები ქვედა ნაწილშია; დარჩენილები ზედა ნაწილში სათითაოდ დაითვალე.</p>}
 <button type="button" className="btn btn-ghost btn-small" onClick={()=>setRemoved([])}>თავიდან</button></div>;
}
export function EqualHalves({total}:{total:number}) {
 const [left,setLeft]=useState(total);const right=total-left;
 return <div className="foundation-lab"><p>{total} საგანი გაყავი ორ ტოლ ჯგუფად.</p><SplitBoard total={total} left={left} onChange={setLeft} ariaLabel="ორი ჯგუფი" />
 <p role="status">{left===right?`ორივე ჯგუფში ${left} საგანია. ${total}-ის ნახევარია ${left}.`:`ერთ ჯგუფში ${left}, მეორეში ${right}; ჯერ არ არის ტოლი.`}</p></div>;
}
export function SubtractionWays({target}:{target:number}) {
 const [start,setStart]=useState(target);const [remove,setRemove]=useState(0);const [found,setFound]=useState<string[]>([]);const [note,setNote]=useState('');
 const save=()=>{if(start-remove!==target){setNote(`დარჩა ${start-remove}; სცადე კიდევ.`);return;}const k=`${start} − ${remove}`;if(found.includes(k)){setNote('ეს გზა უკვე ნაპოვნია.');return;}setFound([...found,k]);setNote('ახალი გზა იპოვე!');};
 return <div className="foundation-lab"><p>დარჩეს {target}. შეცვალე საწყისი რაოდენობა და გამოტანილი საგნები.</p><div className="foundation-actions"><button type="button" className="btn btn-ghost" disabled={start<=target} onClick={()=>{setStart(start-1);setRemove(Math.min(remove,start-1));}}>− საწყისი</button><span>საწყისი {start}</span><button type="button" className="btn btn-ghost" disabled={start>=12} onClick={()=>setStart(start+1)}>+ საწყისი</button></div><div className="foundation-actions"><button type="button" className="btn btn-ghost" disabled={remove<=0} onClick={()=>setRemove(remove-1)}>− გამოტანილი</button><span>გამოტანილი {remove}</span><button type="button" className="btn btn-ghost" disabled={remove>=start} onClick={()=>setRemove(remove+1)}>+ გამოტანილი</button></div><p>{start} − {remove} = {start-remove}</p><button type="button" className="btn btn-primary" onClick={save}>შეამოწმე გზა</button><p role="status">{note}</p><p>ნაპოვნი გზები: {found.length?found.join(', '):'ჯერ არა'}</p></div>;
}
export function SubtractionTable() {
 const [sel,setSel]=useState<[number,number]|null>(null);const [shown,setShown]=useState<number[]>([]);
 return <div className="foundation-lab"><p>მწკრივის რიცხვს სვეტის რიცხვი გამოაკელი. სადაც პასუხი უარყოფითი იქნებოდა, უჯრა დახურულია.</p><div className="foundation-add-table" role="group" aria-label="გამოკლების ცხრილი"><span>−</span>{Array.from({length:6},(_,i)=><strong key={i} className={sel?.[1]===i?'is-active':''}>{i}</strong>)}{Array.from({length:6},(_,r)=><span className="foundation-add-row" key={r}><strong className={sel?.[0]===r?'is-active':''}>{r}</strong>{Array.from({length:6},(_,c)=>{const id=r*6+c;return <button type="button" key={c} disabled={c>r} className={sel?.[0]===r||sel?.[1]===c?'is-active':''} aria-label={`მწკრივი ${r}, სვეტი ${c}${shown.includes(id)?`, სხვაობა ${r-c}`:''}`} onClick={()=>{setSel([r,c]);setShown(x=>x.includes(id)?x:[...x,id]);}}>{c>r?'—':shown.includes(id)?r-c:'?'}</button>;})}</span>)}</div><p role="status">{sel?`${sel[0]} − ${sel[1]} = ${sel[0]-sel[1]}`:'აირჩიე უჯრა.'}</p></div>;
}
export function TensWork({start}:{start:number}) {
 const [groups,setGroups]=useState(start);const [added,setAdded]=useState(0);const [taken,setTaken]=useState(0);
 return <div className="foundation-lab"><p>თითოეული ბარათი ათი საგანია.</p><div className="foundation-tens">{Array.from({length:groups},(_,i)=><div className="foundation-ten" key={i}><span aria-hidden="true">● ● ● ● ●<br/>● ● ● ● ●</span><strong>10</strong></div>)}</div>
 <div className="foundation-actions"><button type="button" className="btn btn-ghost" disabled={groups>=10} onClick={()=>{setGroups(groups+1);setAdded(added+1);}}>ათეულის დამატება</button><button type="button" className="btn btn-ghost" disabled={groups<=0} onClick={()=>{setGroups(groups-1);setTaken(taken+1);}}>ათეულის გამოკლება</button><button type="button" className="btn btn-ghost" onClick={()=>{setGroups(start);setAdded(0);setTaken(0);}}>თავიდან</button></div><p role="status">{start*10} + {added*10} − {taken*10} = {groups*10}. ჯგუფები: {groups}.</p></div>;
}
export function SubtractStrategy({a,b}:{a:number;b:number}) {
 const [mode,setMode]=useState<'objects'|'line'>('objects');
 return <div><div className="foundation-actions" role="group" aria-label="სტრატეგიის არჩევა"><button type="button" className="btn btn-ghost" aria-pressed={mode==='objects'} onClick={()=>setMode('objects')}>საგნებით</button><button type="button" className="btn btn-ghost" aria-pressed={mode==='line'} onClick={()=>setMode('line')}>რიცხვითი ღერძით</button></div>{mode==='objects'?<RemoveObjects total={a} goal={b}/>:<JumpExplore spec={{tool:'jump-line',direction:'back',min:0,max:20,glyph:'apple',examples:[{a,b}]}}/>}</div>;
}
