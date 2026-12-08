import {useState} from 'react';
const items=[
 {name:'წრფე',note:'წრფეს ბოლო წერტილები არ აქვს: ის ორივე მიმართულებით უსასრულოდ გრძელდება.'},
 {name:'სხივი',note:'სხივს ერთი საწყისი წერტილი აქვს და ერთი მიმართულებით უსასრულოდ გრძელდება.'},
 {name:'მონაკვეთი',note:'მონაკვეთს ორი ბოლო წერტილი აქვს და მისი სიგრძე შეგვიძლია გავზომოთ.'},
 {name:'პარალელური',note:'ერთ სიბრტყეში პარალელური წრფეები ერთმანეთს არ კვეთს.'},
 {name:'გადამკვეთი',note:'გადამკვეთ წრფეებს საერთო წერტილი აქვთ.'},
];
export function Grade4LinesLab(){
 const [index,setIndex]=useState(0);const p=items[index];
 return <section className="lab"><p>აირჩიე ნახაზი. დააკვირდი ბოლო წერტილებს, ისრებს და წრფეებს შორის ურთიერთობას.</p><svg viewBox="0 0 240 135" role="img" aria-label={`${p.name}: ${p.note}`} width="100%" style={{maxWidth:360}}><defs><marker id="g4-line-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 Z" fill="#9a3412"/></marker></defs>{index<3?<><line x1="35" y1="68" x2="205" y2="68" stroke="#9a3412" strokeWidth="4" markerStart={index===0?'url(#g4-line-arrow)':undefined} markerEnd={index!==2?'url(#g4-line-arrow)':undefined}/>{index!==0&&<circle cx="35" cy="68" r="5" fill="#d13c55"/>}{index===2&&<circle cx="205" cy="68" r="5" fill="#d13c55"/>}</>:index===3?<><line x1="25" y1="40" x2="215" y2="40" stroke="#9a3412" strokeWidth="4" markerStart="url(#g4-line-arrow)" markerEnd="url(#g4-line-arrow)"/><line x1="25" y1="95" x2="215" y2="95" stroke="#9a3412" strokeWidth="4" markerStart="url(#g4-line-arrow)" markerEnd="url(#g4-line-arrow)"/></>:<><line x1="30" y1="20" x2="210" y2="115" stroke="#9a3412" strokeWidth="4" markerStart="url(#g4-line-arrow)" markerEnd="url(#g4-line-arrow)"/><line x1="30" y1="115" x2="210" y2="20" stroke="#9a3412" strokeWidth="4" markerStart="url(#g4-line-arrow)" markerEnd="url(#g4-line-arrow)"/><circle cx="120" cy="67.5" r="5" fill="#d13c55"/></>}</svg><div role="group" aria-label="წრფეებისა და მონაკვეთების სახეები">{items.map((x,i)=><button type="button" key={x.name} className="btn btn-ghost" aria-pressed={index===i} onClick={()=>setIndex(i)}>{x.name}</button>)}</div><p role="status">{p.note}</p></section>
}
