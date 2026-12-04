import {useState} from 'react';
/** A tap-accessible line extending past one whole, in equal quarter steps. */
export function Grade5FractionLine(){
 const [mark,setMark]=useState<number|null>(null);
 const labels=['0','1/4','2/4','3/4','1','5/4','6/4','7/4','2'];
 return <section className="lab"><p>მონიშნე 5/4. ყოველი მეზობელი ნიშნული 1/4-ით განსხვავდება.</p><div role="group" aria-label="რიცხვითი ღერძი 0-დან 2-მდე" style={{display:'flex',flexWrap:'wrap',gap:8}}>{labels.map((label,i)=><button key={label} type="button" className="btn btn-ghost" aria-label={`ნიშნული ${i}: ${label}`} aria-pressed={mark===i} onClick={()=>setMark(i)}>{i===0||i===4||i===8?label:'●'}</button>)}</div><p role="status">{mark===null?'ნულიდან ხუთი თანაბარი შუალედი დათვალე.':mark===5?'სწორია: 5/4 = 1 1/4.':'კიდევ სცადე: 5/4 ერთ მთელზე ერთი მეოთხედით მეტია.'}</p></section>;
}
