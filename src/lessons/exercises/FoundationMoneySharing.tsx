import { useState } from 'react';
import { generateQuestion } from '../../practice/generator';
import { GRADE1_PRACTICE } from '../grade1Foundations';
import { MoneyPiece } from './MoneyBoard';

/** The guided comparison is the actual bank variation; no replacement choices are invented. */
export function FewestCoinRows() {
 const q=generateQuestion(GRADE1_PRACTICE.moneyFewest,410,{templateId:'g1-u14-3-fewest-row'});
 const [picked,setPicked]=useState<string|null>(null);
 if(!q) return <p>სავარჯიშო დროებით მიუწვდომელია.</p>;
 return <div className="lab"><p>{q.prompt}</p><p>{q.visual}</p><div role="group" aria-label="მონეტების ვარიანტები">{q.options.map(row=><button key={row} type="button" className="btn btn-ghost" aria-pressed={picked===row} onClick={()=>setPicked(row)}>{row} თეთრი {picked!==null&&<span> — {row.split('+').length} მონეტა</span>}</button>)}</div>
 {picked!==null&&<p role="status">{picked===q.answer?'სწორია! ყველაზე ცოტა მონეტა შეარჩიე.':'შეადარე მონეტების რაოდენობა და სცადე ისევ.'}</p>}</div>;
}
const scenarios=[{available:8,price:10},{available:10,price:10},{available:12,price:10}];
export function EnoughMoney() {
 const [index,setIndex]=useState(0);const [picked,setPicked]=useState<string|null>(null);const a=scenarios[index];
 const correct=a.available<a.price?'არ არის საკმარისი':a.available===a.price?'ზუსტად საკმარისია':'საკმარისია — ფასზე მეტია';
 return <div className="lab"><p>არსებული თანხა: <b>{a.available} თეთრი</b> · ფასი: <b>{a.price} თეთრი</b></p>
 <div aria-hidden="true"><p>თანხა <span style={{display:'inline-block',width:`${a.available/12*100}%`,height:14,background:'#16a34a'}}/></p><p>ფასი <span style={{display:'inline-block',width:`${a.price/12*100}%`,height:14,background:'#e9a640'}}/></p></div>
 <div role="group" aria-label="შეადარე თანხა და ფასი">{['არ არის საკმარისი','ზუსტად საკმარისია','საკმარისია — ფასზე მეტია'].map(x=><button type="button" key={x} className="btn btn-ghost" aria-pressed={picked===x} onClick={()=>setPicked(x)}>{x}</button>)}</div>
 {picked&&<p role="status">{picked===correct?`სწორია! ${a.available} ${a.available<a.price?'ნაკლებია':a.available===a.price?'ტოლია':'მეტია'} ${a.price}-ზე.`:'შეადარე თანხა ფასს და სცადე ისევ.'}</p>}
 <button type="button" className="btn btn-ghost" onClick={()=>{setIndex((index+1)%scenarios.length);setPicked(null);}}>შემდეგი მაგალითი</button></div>;
}
const COINS=[10,5,2,2,1];
export function PayWithCoins() {
 const [chosen,setChosen]=useState<number[]>([]);const [checked,setChecked]=useState(false);const total=chosen.reduce((sum,i)=>sum+COINS[i],0);
 return <div className="lab"><p>საგნის ფასი 10 თეთრია. აირჩიე ხელმისაწვდომი მონეტები, რომ ფასს ეყოს.</p><div role="group" aria-label="ხელმისაწვდომი მონეტები">{COINS.map((v,i)=><button key={i} type="button" className="btn btn-ghost" aria-label={`${i+1}-ე მონეტა: ${v} თეთრი`} aria-pressed={chosen.includes(i)} onClick={()=>{setChosen(a=>a.includes(i)?a.filter(x=>x!==i):[...a,i]);setChecked(false);}}><MoneyPiece value={v}/></button>)}</div><p>არჩეულია: {total} თეთრი</p><button type="button" className="btn btn-primary" disabled={!chosen.length} onClick={()=>setChecked(true)}>შეამოწმე</button>{checked&&<p role="status">{total>=10?'სწორია, არჩეული თანხა ფასს ჰყოფნის.':'თანხა 10 თეთრზე ნაკლებია; სცადე კიდევ.'}</p>}</div>;
}
/** Equal versus unequal sets with counts visible after the learner responds. */
export function FairGroups() {
 const [answers,setAnswers]=useState<Record<number,boolean>>({});
 return <div className="lab">{[[3,3],[2,4]].map((counts,i)=><div key={i}><div role="img" aria-label={`ჯგუფები: ${counts[0]} და ${counts[1]} საგანი`} style={{display:'flex',gap:16}}>{counts.map((n,j)=><div key={j} style={{border:'2px solid #8da',padding:12}}>{'● '.repeat(n)}</div>)}</div><div role="group" aria-label={`${i+1}-ელი განაწილება`}>{[true,false].map(v=><button key={String(v)} type="button" className="btn btn-ghost" aria-pressed={answers[i]===v} onClick={()=>setAnswers(a=>({...a,[i]:v}))}>{v?'თანაბარია':'არათანაბარია'}</button>)}</div>{i in answers&&<p role="status">{answers[i]===(counts[0]===counts[1])?'სწორია!':'სცადე ისევ.'} ჯგუფებშია {counts.join(' და ')} საგანი.</p>}</div>)}</div>;
}
/** Drag or select one object, then choose a group; every object has a single location. */
export function FairShare({total,groups}:{total:number;groups:number}) {
 const [locations,setLocations]=useState<(number|null)[]>(()=>Array(total).fill(null));
 const [selected,setSelected]=useState<number|null>(null);
 const assign=(item:number,group:number|null)=>{if(item<0||item>=total)return;setLocations(a=>a.map((x,i)=>i===item?group:x));setSelected(null);};
 const counts=Array.from({length:groups},(_,g)=>locations.filter(x=>x===g).length);
 const left=locations.filter(x=>x===null).length;
 const fair=left===0&&counts.every(n=>n===counts[0]);
 return <div className="lab"><p>აირჩიე საგანი და შემდეგ ჯგუფი, ან გადაიტანე საგანი ჯგუფში.</p><div role="group" aria-label="საგნები">{locations.map((where,i)=>where===null&&<button key={i} type="button" draggable className="btn btn-ghost btn-small" aria-label={`საგანი ${i+1}`} aria-pressed={selected===i} onDragStart={e=>e.dataTransfer.setData('text/plain',String(i))} onClick={()=>setSelected(i)}>🍎 {i+1}</button>)}</div>
 <div style={{display:'flex',flexWrap:'wrap',gap:12}}>{counts.map((count,g)=><div key={g} style={{border:'2px solid #16a34a',borderRadius:12,padding:12,minWidth:130}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const raw=e.dataTransfer.getData('text/plain');if(/^\d+$/.test(raw))assign(Number(raw),g);}}><button type="button" className="btn btn-ghost" disabled={selected===null} onClick={()=>selected!==null&&assign(selected,g)}>ჯგუფი {g+1} — დაამატე</button><p>სულ: {count}</p>{locations.map((where,i)=>where===g&&<button key={i} type="button" className="btn btn-ghost btn-small" onClick={()=>assign(i,null)} aria-label={`საგანი ${i+1} ჯგუფიდან დააბრუნე`}>🍎 {i+1} ×</button>)}</div>)}</div>
 <p role="status">დარჩა {left}. {fair?`სწორია: თითოეულ ჯგუფში ${counts[0]} საგანია.`:left===0?'ჯგუფები განსხვავებულია; დააბრუნე საგანი და სცადე ისევ.':'გაანაწილე საგნები და შეადარე ჯგუფები.'}</p></div>;
}
const PARTS=[{title:'პირველი ფიგურა',equal:true,widths:[50,50]},{title:'მეორე ფიგურა',equal:false,widths:[25,75]}];
export function EqualPartPictures() {
 const [answers,setAnswers]=useState<Record<number,boolean>>({});
 return <div className="lab">{PARTS.map((p,i)=><div key={p.title}><svg viewBox="0 0 100 40" width="200" height="80" role="img" aria-label={`${p.title}: მართკუთხედი, ${p.equal?'თანაბარი ზომის':'განსხვავებული ზომის'} ორი ნაწილი`}><rect x="0" y="0" width={p.widths[0]} height="40" fill="#ea580c" stroke="#4a2c1c"/><rect x={p.widths[0]} y="0" width={p.widths[1]} height="40" fill="#f7cf92" stroke="#4a2c1c"/></svg><div role="group" aria-label={p.title}>{[true,false].map(v=><button key={String(v)} type="button" className="btn btn-ghost" aria-pressed={answers[i]===v} onClick={()=>setAnswers(a=>({...a,[i]:v}))}>{v?'ნაწილები ტოლია':'ნაწილები არ არის ტოლი'}</button>)}</div>{i in answers&&<p role="status">{answers[i]===p.equal?'სწორია!':'შეადარე ნაწილების ზომა და სცადე ისევ.'}</p>}</div>)}</div>;
}
export function CoinCollection({target}:{target?:number}) {
 const [chosen,setChosen]=useState<number[]>([]);const total=chosen.reduce((s,i)=>s+COINS[i],0);
 return <div className="lab">{target!==undefined&&<p>მიზანი: {target} თეთრი. რომელი მონეტები გამოგვადგება?</p>}<div role="group" aria-label="მონეტების კოლექცია">{COINS.map((value,i)=><button key={i} type="button" className="btn btn-ghost" aria-label={`${i+1}-ე მონეტა: ${value} თეთრი`} aria-pressed={chosen.includes(i)} onClick={()=>setChosen(a=>a.includes(i)?a.filter(n=>n!==i):[...a,i])}><MoneyPiece value={value}/></button>)}</div><p role="status">არჩეულია {chosen.length} მონეტა. სულ: {total} თეთრი.</p><p>მონეტის დასაბრუნებლად კვლავ შეეხე მას.</p></div>;
}
