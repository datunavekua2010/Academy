import {DrawItems} from '../pictures/Diagram';
import {planeItems,planeSize} from '../pictures/draw';
import {PlaneWidget} from './widgetsExtra';
import {useState} from 'react';
import type {InteractionSpec} from './types';
import type {InteractionProps} from './InteractionView';
import {CheckButton} from './shared';

/** Controls change actual lengths, not just the numbers shown next to a fixed drawing. */
export function RightTriangleTool({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'right-triangle-tool'}>}) {
 const [a,setA]=useState(1),[b,setB]=useState(spec.mode==='legs'?1:2),[value,setValue]=useState('');
 const valid=spec.mode==='legs'||b>a;const other=spec.mode==='legs'?b:valid?Math.sqrt(b*b-a*a):0;
 const scale=150/Math.max(a,other,1),w=a*scale,h=other*scale;
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 230 210" role="img" aria-label={valid?`მართკუთხა სამკუთხედი: მოცემული სიგრძეები ${a} და ${b}`:'ჯერ ჰიპოტენუზა კათეტზე მეტი უნდა იყოს'}>{valid&&<><polygon points={`30,180 ${30+w},180 30,${180-h}`} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><path d="M30,168 h12 v12" fill="none" stroke="#4a2c1c"/><text x="80" y="199">{a}</text><text x="8" y="100">{spec.mode==='legs'?b:'?'}</text><text x="145" y="65">{spec.mode==='legs'?'?':b}</text></>}</svg>
 <label>პირველი კათეტი: <input type="range" min="1" max={spec.max} value={a} disabled={done} onChange={e=>setA(Number(e.target.value))}/><output>{a}</output></label>
 <label>{spec.mode==='legs'?'მეორე კათეტი':'ჰიპოტენუზა'}: <input type="range" min="1" max={spec.max} value={b} disabled={done} onChange={e=>setB(Number(e.target.value))}/><output>{b}</output></label>
 {!valid&&<p>ჰიპოტენუზა კათეტზე მეტი უნდა იყოს.</p>}
 <label>{spec.mode==='legs'?'ჰიპოტენუზა':'მეორე კათეტი'}: <input type="text" inputMode="decimal" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label>
 {done&&<p>სწორი მონაცემები: {answer.split('|').join('; ')}.</p>}<CheckButton ready={valid&&!!value.trim()} done={done} onClick={()=>onSubmit(`${a}|${b}|${value}`)}/></div>;
}
export function PythagoreanChecker({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'pythagorean-checker'}>}) {
 const [values,setValues]=useState(['','','']),[kind,setKind]=useState('');const nums=values.map(Number),sorted=[...nums].sort((a,b)=>a-b),valid=values.every(v=>v.trim()!==''&&Number.isFinite(Number(v))&&Number(v)>0)&&sorted[0]!+sorted[1]!>sorted[2]!;
 let shape='';if(valid){const [a,b,c]=nums as [number,number,number],x=(a*a+c*c-b*b)/(2*c),y=Math.sqrt(Math.max(0,a*a-x*x)),scale=150/Math.max(c,y);shape=`30,180 ${30+c*scale},180 ${30+x*scale},${180-y*scale}`;}
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 230 200" role="img" aria-label={valid?'შეყვანილი გვერდებით აგებული სამკუთხედი':'მიუთითე დადებითი გვერდები, რომლებიც სამკუთხედს ქმნის'}>{valid&&<polygon points={shape} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/>}</svg>
 {values.map((v,i)=><label key={i}>გვერდი {i+1}: <input type="number" min="1" value={v} disabled={done} onChange={e=>setValues(old=>old.map((x,j)=>i===j?e.target.value:x))}/></label>)}
 {!valid&&<p>გვერდები უნდა აკმაყოფილებდეს სამკუთხედის უტოლობას.</p>}
 <p>მოთხოვნილი გვერდებია {spec.sides.join(', ')}.</p><label>სამკუთხედის სახე: <select value={kind} disabled={done} onChange={e=>setKind(e.target.value)}><option value="">აირჩიე</option><option value="right">მართკუთხა</option><option value="not-right">არ არის მართკუთხა</option></select></label>{done&&<p>მოცემული გვერდებით: {answer.split('|').slice(0,3).join(', ')}; მართკუთხა.</p>}
 <CheckButton ready={valid&&!!kind} done={done} onClick={()=>onSubmit(`${values.join('|')}|${kind}`)}/></div>;
}
/** Plot the turn and destination in order, then provide straight-line distance. */
export function RouteDistance({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'route-distance'}>}) {
 const [points,setPoints]=useState<string[]>([]),[value,setValue]=useState('');const pts=points.map(p=>p.split(',').map(Number) as [number,number]);
 const source:[number,number]=[0,0],segments:Array<[[number,number],[number,number]]>=[];if(pts[0])segments.push([source,pts[0]]);if(pts[0]&&pts[1])segments.push([pts[0],pts[1]]);
 return <div className="ix-widget"><p>{points.length===0?'მონიშნე აღმოსავლეთით გადაადგილების ბოლო.':points.length===1?'მონიშნე ჩრდილოეთით გადაადგილების ბოლო.':'გამოთვალე საწყისიდან საბოლოო წერტილამდე მანძილი.'}</p>
 {points.length<2&&!done&&<PlaneWidget key={points.length} spec={{kind:'plane',xmin:-1,xmax:spec.east+1,ymin:-1,ymax:spec.north+1,cell:20,points:[{x:0,y:0,label:'O'},...pts.map(([x,y],i)=>({x,y,label:i?'B':'A'}))],segments}} answer="" chosen={null} done={false} onSubmit={p=>setPoints(old=>[...old,p])}/>}
 {points.length===2&&<><svg role="img" aria-label="აგებული მარშრუტი და პირდაპირი მანძილი" viewBox={`0 0 ${planeSize({xmin:-1,xmax:spec.east+1,ymin:-1,ymax:spec.north+1,cell:20}).w+18} ${planeSize({xmin:-1,xmax:spec.east+1,ymin:-1,ymax:spec.north+1,cell:20}).h+6}`}><DrawItems items={planeItems({xmin:-1,xmax:spec.east+1,ymin:-1,ymax:spec.north+1,cell:20,segments,dashed:[[source,pts[1]!]],points:[{x:0,y:0,label:'O'},...pts.map(([x,y],i)=>({x,y,label:i?'B':'A'}))]})}/></svg><p>მარშრუტი: O → ({points[0]}) → ({points[1]}).</p><label>პირდაპირი მანძილი: <input type="text" inputMode="decimal" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label><button type="button" disabled={done} onClick={()=>setPoints([])}>თავიდან დაწყება</button><CheckButton ready={!!value.trim()} done={done} onClick={()=>onSubmit(`${points.join('|')}|${value}`)}/></>}{done&&<p>სწორი მანძილია {answer.split('|')[2]}.</p>}</div>;
}
export function RectanglePerimeter({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'rectangle-perimeter'}>}) {
 const [length,setLength]=useState(1),[width,setWidth]=useState(1),[value,setValue]=useState('');const scale=180/spec.max;
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 220 220" role="img" aria-label={`ბადეზე მართკუთხედი ${length} × ${width}`}>
 {Array.from({length:spec.max+1},(_,i)=><g key={i}><line x1={20+i*scale} y1="20" x2={20+i*scale} y2="200" stroke="#ea580c"/><line x1="20" y1={200-i*scale} x2="200" y2={200-i*scale} stroke="#ea580c"/></g>)}<rect x="20" y={200-width*scale} width={length*scale} height={width*scale} fill="#ea580c" fillOpacity=".5" stroke="#9a3412" strokeWidth="3"/></svg>
 <label>სიგრძე: <input type="range" min="1" max={spec.max} value={length} disabled={done} onChange={e=>setLength(Number(e.target.value))}/><output>{length}</output></label><label>სიგანე: <input type="range" min="1" max={spec.max} value={width} disabled={done} onChange={e=>setWidth(Number(e.target.value))}/><output>{width}</output></label><label>პერიმეტრი: <input type="text" inputMode="decimal" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label>{done&&<p>სწორი სიგრძე, სიგანე და პერიმეტრი: {answer.split('|').join('; ')}.</p>}<CheckButton ready={!!value.trim()} done={done} onClick={()=>onSubmit(`${length}|${width}|${value}`)}/></div>;
}
/** An isometric projection with each edge proportional to its entered dimension. */
export function PrismBuilder({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'prism-builder'}>}) {
 const [length,setLength]=useState(1),[width,setWidth]=useState(1),[height,setHeight]=useState(1),[value,setValue]=useState('');const u=120/(spec.max*2),x=45,y=170,L=length*u,W=width*u,H=height*u;
 const p=(a:number,b:number,c:number)=>`${x+a-b*.6},${y-b*.35-c}`;const front=[p(0,0,0),p(L,0,0),p(L,0,H),p(0,0,H)].join(' '),side=[p(L,0,0),p(L,W,0),p(L,W,H),p(L,0,H)].join(' '),top=[p(0,0,H),p(L,0,H),p(L,W,H),p(0,W,H)].join(' ');
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="-25 0 240 200" role="img" aria-label={`მართკუთხა პრიზმა ${length} × ${width} × ${height}`}><polygon points={front} fill="#ea580c" stroke="#4a2c1c" strokeWidth="2"/><polygon points={side} fill="#ea580c" stroke="#4a2c1c" strokeWidth="2"/><polygon points={top} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="2"/></svg>
 {[['სიგრძე',length,setLength],['სიგანე',width,setWidth],['სიმაღლე',height,setHeight]].map(([label,val,set])=><label key={String(label)}>{String(label)}: <input type="range" min="1" max={spec.max} value={val as number} disabled={done} onChange={e=>(set as (n:number)=>void)(Number(e.target.value))}/><output>{val as number}</output></label>)}<label>მოცულობა: <input type="text" inputMode="decimal" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label>{done&&<p>სწორი ზომები და მოცულობა: {answer.split('|').join('; ')}.</p>}<CheckButton ready={!!value.trim()} done={done} onClick={()=>onSubmit(`${length}|${width}|${height}|${value}`)}/></div>;
}
export function UnitConverter({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'unit-converter'}>}) {
 const [unit,setUnit]=useState(''),[value,setValue]=useState('');return <div className="ix-widget"><p>საწყისი სიგრძე: {spec.amount} მ.</p><label>საბოლოო ერთეული: <select value={unit} disabled={done} onChange={e=>setUnit(e.target.value)}><option value="">აირჩიე</option><option value="cm">სანტიმეტრი</option><option value="mm">მილიმეტრი</option><option value="km">კილომეტრი</option></select></label><label>შედეგი: <input type="text" inputMode="decimal" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label>{done&&<p>სწორი პასუხია {answer.split('|')[1]} სმ.</p>}<CheckButton ready={!!unit&&!!value.trim()} done={done} onClick={()=>onSubmit(`${unit}|${value}`)}/></div>;
}
