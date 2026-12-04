import {useState} from 'react';
/** A tap and keyboard accessible grid: every control names its exact intersection. */
export function Grade5CoordinateLab({mode}:{mode:'axes'|'plot'|'move'}){
 const [chosen,setChosen]=useState<[number,number]|null>(null);
 const target:[number,number]=mode==='axes'?[0,0]:mode==='plot'?[2,1]:[1,2];
 const correct=chosen?.[0]===target[0]&&chosen?.[1]===target[1];
 const prompt=mode==='axes'?'მონიშნე სათავე: ღერძების გადაკვეთა (0; 0).':mode==='plot'?'მონიშნე (2; 1): ჯერ x ღერძზე 2, შემდეგ y ღერძზე 1.':'დაიწყე (−1; 1)-დან, გადადი 2 ერთეულით მარჯვნივ და 1-ით ზემოთ. მონიშნე საბოლოო წერტილი.';
 return <section className="lab"><p>{prompt}</p><p>x — ჰორიზონტალური ღერძი; y — ვერტიკალური ღერძი. კოორდინატებზე მდგომი წერტილები კვადრანტებს არ ეკუთვნის.</p><div style={{overflowX:'auto'}}><div role="group" aria-label="საკოორდინატო სიბრტყის წერტილები" style={{display:'grid',gridTemplateColumns:'repeat(6, minmax(44px, 1fr))',gap:3,minWidth:270,maxWidth:420}}>{[3,2,1,0,-1,-2].flatMap(y=>[-2,-1,0,1,2,3].map(x=><button type="button" key={`${x},${y}`} className="btn btn-ghost" style={{minWidth:44,minHeight:44,padding:2,background:chosen?.[0]===x&&chosen?.[1]===y?'#bde5fb':x===0||y===0?'#e8edf5':undefined}} aria-label={`წერტილი (${x}; ${y})`} aria-pressed={chosen?.[0]===x&&chosen?.[1]===y} onClick={()=>setChosen([x,y])}>{x},{y}</button>))}</div></div><p role="status">{!chosen?'':correct?'სწორია!':chosen[0]===target[1]&&chosen[1]===target[0]?'კიდევ სცადე: ჯერ x, შემდეგ y.':'კიდევ სცადე: სათავიდან უჯრები სათითაოდ დათვალე.'}</p></section>;
}
