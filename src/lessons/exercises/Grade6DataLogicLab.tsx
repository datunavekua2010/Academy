import {useState} from 'react';

/** Touchable controls are native buttons/ranges, with textual equivalents for the diagrams. */
export function Grade6DataLogicLab({mode}:{mode:'data'|'logic'}){
 const [last,setLast]=useState(6);const [step,setStep]=useState(3);const [feedback,setFeedback]=useState('');
 if(mode==='data'){
  const data=[2,4,4,last];const sorted=[...data].sort((a,b)=>a-b);const mean=data.reduce((a,b)=>a+b,0)/data.length;const median=(sorted[1]+sorted[2])/2;const format=(n:number)=>String(n).replace('.',',');
  return <section className="lab"><p>ოთხი დაკვირვებაა. შეცვალე ბოლო მნიშვნელობა და შეადარე საშუალო და მედიანა.</p><label>ბოლო მნიშვნელობა <input aria-label="ბოლო მნიშვნელობა" type="range" min="1" max="10" value={last} onChange={e=>setLast(Number(e.target.value))}/> {last}</label><p>მონაცემები: {data.join(', ')}. დალაგებული: {sorted.join(', ')}.</p><div role="img" aria-label={`ოთხი სვეტი: ${data.join(', ')}`} style={{display:'flex',alignItems:'end',gap:8,height:130}}>{data.map((x,i)=><div key={i} aria-hidden="true" style={{textAlign:'center'}}><div style={{background:'#ea580c',width:30,height:x*10}}/><span>{x}</span></div>)}</div><p role="status">საშუალო: ({data.join(' + ')}) ÷ 4 = {format(mean)}; მედიანა: ({sorted[1]} + {sorted[2]}) ÷ 2 = {format(median)}.</p></section>;
 }
 const values=[2,2+step,2+2*step,2+3*step];
 return <section className="lab"><p>მიმდევრობა 2-ით იწყება; აირჩიე მუდმივი სხვაობა.</p><label>ნაბიჯი <input aria-label="ნაბიჯი" type="range" min="1" max="5" value={step} onChange={e=>{setStep(Number(e.target.value));setFeedback('')}}/> {step}</label><p role="status">{values.join(', ')}, …</p><p>თუ იგივე წესი გრძელდება, რომელი იქნება შემდეგი წევრი?</p>{[values[3]+step,values[3]+step+1,values[3]-step].map((n,i)=><button type="button" key={i} onClick={()=>setFeedback(i===0?`სწორია: ${values[3]} + ${step} = ${n}.`:`კიდევ სცადე: ბოლო წევრს ${step} დაუმატე.`)}>{n}</button>)}<p role="status">{feedback}</p><p>რამდენიმე წევრი ზოგჯერ სხვადასხვა წესითაც აიხსნება; აქ მუდმივი სხვაობა მოცემულია.</p></section>;
}
