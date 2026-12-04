import {useId,useState} from 'react';
import type {InteractionProps} from './InteractionView';
import type {InteractionSpec} from './types';
import {CheckButton} from './shared';
import {PlaneWidget} from './widgetsExtra';
import {clipLine} from '../graph-lines';
import {DrawItems} from '../pictures/Diagram';
import {planeItems,planeSize} from '../pictures/draw';

type Table=Extract<InteractionSpec,{kind:'function-table'}>;
/** Input cells use ordinary accessible controls on touch and keyboard. */
export function FunctionTable({spec,answer,done,onSubmit}:InteractionProps & {spec:Table}){
 const [values,setValues]=useState<string[]>(()=>spec.blanks.map(()=>''));
 return <div className="ix-widget ix-function-table"><table><tbody>{spec.rows.map((row,r)=><tr key={r}>{row.map((cell,c)=>{
  const index=spec.blanks.findIndex(p=>p.row===r&&p.col===c);
  return <td key={c}>{index<0?cell:<input type="text" inputMode="decimal" aria-label={`ცხრილი: რიგი ${r+1}, სვეტი ${c+1}`} value={values[index]} disabled={done} onChange={e=>setValues(old=>old.map((v,i)=>i===index?e.target.value:v))}/>}</td>;
 })}</tr>)}</tbody></table>{done&&<p className="ix-readout">სწორი მნიშვნელობები: {answer.split('|').join(', ')}</p>}<CheckButton ready={values.every(v=>v.trim()!=='')} done={done} onClick={()=>onSubmit(values.join('|'))}/></div>;
}
type Slider=Extract<InteractionSpec,{kind:'linear-slider'}>;
/** Native range inputs support drag, touch and arrow-key operation. */
export function LinearSlider({spec,done,onSubmit}:InteractionProps & {spec:Slider}){
 const start=Math.min(spec.max,Math.max(spec.min,0));
 const [m,setM]=useState(spec.fixedSlope?spec.targetSlope:start),[b,setB]=useState(spec.fixedIntercept?spec.targetIntercept:start);
 const [bText,setBText]=useState(String(spec.fixedIntercept?spec.targetIntercept:start));
 const bEntryValid=/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?$/.test(bText.trim())&&Number.isFinite(Number(bText.trim().replace(',', '.')));
 const clipId=useId();
 const sx=(x:number)=>100+x*15, sy=(y:number)=>100-y*15;
 return <div className="ix-widget ix-linear-slider">
  <svg viewBox="0 0 200 200" role="img" aria-label={`შენი წრფე y = ${m}x + ${b}${spec.referenceLine?`; მოცემული წრფე y = ${spec.referenceLine.slope}x + ${spec.referenceLine.intercept}`:''}`} style={{width:'min(100%, 320px)'}}>
   <defs><clipPath id={clipId}><rect x="5" y="5" width="190" height="190"/></clipPath></defs>
   <rect x="5" y="5" width="190" height="190" fill="#fff" stroke="#b7c6d9"/>
   {Array.from({length:11},(_,i)=>i-5).map(k=><g key={k}><line x1={sx(k)} y1="5" x2={sx(k)} y2="195" stroke="#e5ebf1"/><line x1="5" y1={sy(k)} x2="195" y2={sy(k)} stroke="#e5ebf1"/></g>)}
   <line x1="5" y1="100" x2="195" y2="100" stroke="#304461"/><line x1="100" y1="5" x2="100" y2="195" stroke="#304461"/>
   {spec.referenceLine&&<line x1={sx(-7)} y1={sy(-7*spec.referenceLine.slope+spec.referenceLine.intercept)} x2={sx(7)} y2={sy(7*spec.referenceLine.slope+spec.referenceLine.intercept)} stroke="#d34a48" strokeWidth="3" strokeDasharray="6 4" clipPath={`url(#${clipId})`}/>}
   <line x1={sx(-7)} y1={sy(-7*m+b)} x2={sx(7)} y2={sy(7*m+b)} stroke="#4267f5" strokeWidth="3" clipPath={`url(#${clipId})`}/>
  </svg>
  {spec.referenceLine&&<p>წითელი წყვეტილი — მოცემული y = {spec.referenceLine.slope}x + ({spec.referenceLine.intercept}); ლურჯი — შენი წრფე.</p>}
  {!spec.fixedSlope&&<label>დახრილობა m: <output>{m}</output><input aria-label="დახრილობა m" type="range" min={spec.min} max={spec.max} step="1" value={m} disabled={done} onChange={e=>setM(Number(e.target.value))}/></label>}
  {!spec.fixedIntercept&&<label>გადაკვეთა b: <output>{b}</output><input aria-label="გადაკვეთა b" type="range" min={spec.interceptNotEqual!==undefined?Math.min(spec.min,b):spec.min} max={spec.interceptNotEqual!==undefined?Math.max(spec.max,b):spec.max} step={spec.interceptNotEqual!==undefined?'any':'1'} value={b} disabled={done} onChange={e=>{setB(Number(e.target.value));setBText(e.target.value);}}/></label>}
  {spec.interceptNotEqual!==undefined&&<label>ან შეიყვანე b-ის ნებისმიერი მნიშვნელობა: <input aria-label="b-ის ზუსტი მნიშვნელობა" type="text" inputMode="decimal" value={bText} disabled={done} onChange={e=>{const value=e.target.value;setBText(value);if(/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?$/.test(value.trim())&&Number.isFinite(Number(value.trim().replace(',', '.'))))setB(Number(value.trim().replace(',', '.')));}}/></label>}
  <p aria-live="polite">y = {m}x {b<0?'−':'+'} {Math.abs(b)}</p>
  {done&&<p className="ix-readout">{spec.interceptNotEqual!==undefined?`m = ${spec.targetSlope}; b ≠ ${spec.interceptNotEqual}`:`m = ${spec.targetSlope}; b = ${spec.targetIntercept}`}</p>}
  <CheckButton ready={spec.interceptNotEqual===undefined||bEntryValid} done={done} onClick={()=>onSubmit(`${m},${b}`)}/>
 </div>;
}


type Machine=Extract<InteractionSpec,{kind:'function-machine'}>;
export function FunctionMachine({spec,answer,done,onSubmit}:InteractionProps & {spec:Machine}){
 const [output,setOutput]=useState('');
 const transform=spec.power===2?'კვადრატში აყვანა':`${spec.multiplier}–ზე გამრავლება`;
 return <div className="ix-widget ix-function-machine">
  <div className="ix-machine-path" aria-label="ფუნქციის მანქანა"><span>შესასვლელი: {spec.input}</span><span aria-hidden="true">→</span><span>{transform}, შემდეგ {spec.addend < 0 ? `${Math.abs(spec.addend)}-ის გამოკლება` : `${spec.addend}-ის დამატება`}</span><span aria-hidden="true">→</span><label>გამოსავალი <input type="text" inputMode="decimal" value={output} disabled={done} onChange={e=>setOutput(e.target.value)}/></label></div>
  {done&&<p className="ix-readout">სწორი პასუხი: {answer}</p>}
  <CheckButton ready={!!output.trim()} done={done} onClick={()=>onSubmit(output)}/>
 </div>;
}

export function SetFields({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'set-fields'}>}){
 const [values,setValues]=useState<string[]>(()=>spec.labels.map(()=>''));
 return <div className="ix-widget ix-set-fields"><p>ჩაწერე ელემენტები მძიმეებით; მიმდევრობას მნიშვნელობა არ აქვს.</p>{spec.labels.map((label,i)=><label key={i}>{label}: <input type="text" value={values[i]} disabled={done} onChange={e=>setValues(v=>v.map((x,j)=>i===j?e.target.value:x))}/></label>)}
 {done&&<p>სწორი პასუხი: {answer.split('|').join(' / ')}</p>}<CheckButton ready={values.every(v=>!!v.trim())} done={done} onClick={()=>onSubmit(values.join('|'))}/></div>;
}
export function JudgmentNumber({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'judgment-number'}>}){
 const [judgment,setJudgment]=useState(''),[value,setValue]=useState('');
 return <div className="ix-widget ix-set-fields"><label>{spec.question} <select value={judgment} disabled={done} onChange={e=>setJudgment(e.target.value)}><option value="">აირჩიე</option><option value="yes">კი</option><option value="no">არა</option></select></label><label>სწორი მნიშვნელობა: <input type="text" inputMode="decimal" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label>
 {done&&<p>სწორი პასუხი: {answer.startsWith('yes|')?'კი':'არა'}; {answer.split('|')[1]}</p>}<CheckButton ready={!!judgment&&!!value.trim()} done={done} onClick={()=>onSubmit(`${judgment}|${value}`)}/></div>;
}

export function MathFields({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'math-fields'}>}) {
 const [values,setValues]=useState<string[]>(()=>spec.fields.map(()=>''));
 return <div className="ix-widget ix-set-fields">{spec.fields.map((field,i)=><label key={i}>{field.label}: {field.type==='choice'?<select value={values[i]} disabled={done} onChange={e=>setValues(old=>old.map((v,j)=>j===i?e.target.value:v))}><option value="">აირჩიე</option>{field.options?.map(o=><option value={o.value} key={o.value}>{o.label}</option>)}</select>:<input type="text" inputMode={field.type==='number'?'decimal':'text'} value={values[i]} disabled={done} onChange={e=>setValues(old=>old.map((v,j)=>j===i?e.target.value:v))}/>}</label>)}
 {done&&<p>სწორი პასუხი: {spec.fields.map((f,i)=>`${f.label}: ${f.type==='choice'?f.options?.find(o=>o.value===answer.split('|')[i])?.label:answer.split('|')[i]}`).join('; ')}</p>}<CheckButton ready={values.every(v=>!!v.trim())} done={done} onClick={()=>onSubmit(values.join('|'))}/></div>;
}

export function SlopeTriangle({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'slope-triangle'}>}){
 const [corner,setCorner]=useState<string|null>(null);
 const [values,setValues]=useState(['','','']);
 const [cx,cy]=(corner??answer.split('|')[0]!).split(',').map(Number);
 const plane:Extract<InteractionSpec,{kind:'plane'}>={kind:'plane',xmin:spec.min,xmax:spec.max,ymin:spec.min,ymax:spec.max,cell:25,points:[{x:spec.x1,y:spec.y1,label:'A'},{x:spec.x2,y:spec.y2,label:'B'}],segments:[[[spec.x1,spec.y1],[spec.x2,spec.y2]],...(corner||done?[[[spec.x1,spec.y1],[cx!,cy!]],[[cx!,cy!],[spec.x2,spec.y2]]] as Array<[[number,number],[number,number]]>:[])]};
 return <div className="ix-widget"><p>ჯერ აირჩიე მართი კუთხის წვერო: A-დან ჰორიზონტალურად, შემდეგ B-მდე ვერტიკალურად.</p>
  {!done&&corner===null?<PlaneWidget spec={plane} answer={answer.split('|')[0]!} chosen={null} done={false} onSubmit={setCorner}/>:<svg viewBox="0 0 240 240" role="img" aria-label={`სამკუთხედი: A (${spec.x1}; ${spec.y1}), წვერო (${cx}; ${cy}), B (${spec.x2}; ${spec.y2})`} style={{width:'min(100%, 340px)'}}>
   <rect width="240" height="240" fill="#fff" stroke="#b7c6d9"/><polyline points={`${(spec.x1-spec.min)*240/(spec.max-spec.min)},${(spec.max-spec.y1)*240/(spec.max-spec.min)} ${(cx!-spec.min)*240/(spec.max-spec.min)},${(spec.max-cy!)*240/(spec.max-spec.min)} ${(spec.x2-spec.min)*240/(spec.max-spec.min)},${(spec.max-spec.y2)*240/(spec.max-spec.min)} ${(spec.x1-spec.min)*240/(spec.max-spec.min)},${(spec.max-spec.y1)*240/(spec.max-spec.min)}`} fill="none" stroke="#4267f5" strokeWidth="3"/>
  </svg>}
  {!done&&corner!==null&&<button type="button" onClick={()=>setCorner(null)}>წვეროს შეცვლა</button>}
  {(corner!==null||done)&&<div className="ix-set-fields">{['აწევა','გარბენი','დახრილობა'].map((label,i)=><label key={label}>{label}: <input type="text" inputMode="decimal" value={values[i]} disabled={done} onChange={e=>setValues(old=>old.map((v,j)=>j===i?e.target.value:v))}/></label>)}
   {done&&<p>სწორი წვერო: ({answer.split('|')[0]?.replace(',', '; ')}); აწევა, გარბენი, დახრილობა: {answer.split('|').slice(1).join(' ; ')}</p>}<CheckButton ready={values.every(v=>!!v.trim())} done={done} onClick={()=>onSubmit(`${corner}|${values.join('|')}`)}/></div>}
 </div>;
}
export function GraphMatch({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'graph-match'}>}){
 const [values,setValues]=useState<string[]>(()=>spec.lines.map(()=>''));
 return <div className="ix-widget ix-graph-match">{spec.lines.map(({m,b},i)=><div className="ix-graph-card" key={i}>
  <svg viewBox="0 0 120 120" role="img" aria-label={`გრაფიკი ${i+1}, გადის წერტილებზე (0; ${b}) და (1; ${m+b})`}>
   <rect x="0" y="0" width="120" height="120" fill="white" stroke="#bdcadb"/>{Array.from({length:11},(_,i)=>i-5).map(n=><g key={n}><line x1={60+n*10} y1="0" x2={60+n*10} y2="120" stroke="#e5ebf1"/><line x1="0" y1={60+n*10} x2="120" y2={60+n*10} stroke="#e5ebf1"/>{n!==0&&n%2===0&&<><text x={60+n*10} y="69" fontSize="6" textAnchor="middle">{n}</text><text x="56" y={62-n*10} fontSize="6" textAnchor="end">{n}</text></>}</g>)}<line x1="0" y1="60" x2="120" y2="60" stroke="#304461"/><line x1="60" y1="0" x2="60" y2="120" stroke="#304461"/>
   <line x1="0" y1={60-10*(-6*m+b)} x2="120" y2={60-10*(6*m+b)} stroke="#4267f5" strokeWidth="2"/><circle cx="60" cy={60-10*b} r="3"/><circle cx="70" cy={60-10*(m+b)} r="3"/>
  </svg><label>გრაფიკი {i+1}: <select value={values[i]} disabled={done} onChange={e=>setValues(old=>old.map((v,j)=>j===i?e.target.value:v))}><option value="">აირჩიე განტოლება</option>{spec.equations.map((eq,j)=><option key={j} value={String(j)}>{eq}</option>)}</select></label>
 </div>)}{done&&<p>სწორი განტოლებები: {answer.split(',').map(i=>spec.equations[Number(i)]).join('; ')}</p>}<CheckButton ready={values.every(v=>v!=='')} done={done} onClick={()=>onSubmit(values.join(','))}/></div>;
}

export function OrderCards({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'order-cards'}>}){
 const [order,setOrder]=useState<number[]>([]);const [x,setX]=useState(''),[y,setY]=useState('');
 return <div className="ix-widget"><p>შეეხე ბარათებს სწორი მიმდევრობით; არჩეულზე ხელახლა შეხებით წაშლი.</p><div className="ix-items">{spec.items.map((item,i)=><button type="button" className="ix-item" key={i} disabled={done} aria-pressed={order.includes(i)} onClick={()=>setOrder(old=>old.includes(i)?old.filter(n=>n!==i):[...old,i])}>{item}{order.includes(i)?` (${order.indexOf(i)+1})`:''}</button>)}</div><p aria-live="polite">{order.map(i=>spec.items[i]).join(' → ')}</p>{spec.finalPair&&<div className="ix-set-fields"><label>x: <input value={x} disabled={done} onChange={e=>setX(e.target.value)}/></label><label>y: <input value={y} disabled={done} onChange={e=>setY(e.target.value)}/></label></div>}{done&&<p>სწორი მიმდევრობა: {answer.split('|')[0]!.split(',').map(i=>spec.items[Number(i)]).join(' → ')} {spec.finalPair?`; x = ${answer.split('|')[1]}, y = ${answer.split('|')[2]}`:''}</p>}<CheckButton ready={order.length===spec.items.length&&(!spec.finalPair||!!x.trim()&&!!y.trim())} done={done} onClick={()=>onSubmit(order.join(',')+(spec.finalPair?`|${x}|${y}`:''))}/></div>;
}

export function LabelPlane({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'label-plane'}>}){
 const [points,setPoints]=useState<string[]>([]);const index=points.length;
 const plane:Extract<InteractionSpec,{kind:'plane'}>={kind:'plane',xmin:spec.xmin,xmax:spec.xmax,ymin:spec.ymin,ymax:spec.ymax,cell:25,points:[...(spec.source??[]),...points.map((p,i)=>{const [x,y]=p.split(',').map(Number);return {x:x!,y:y!,label:spec.labels[i],color:'#2864d7'};})],dashed:spec.source&&spec.source.length>1?spec.source.map((p,i)=>[[p.x,p.y],[spec.source![(i+1)%spec.source!.length]!.x,spec.source![(i+1)%spec.source!.length]!.y]] as [[number,number],[number,number]]):[],segments:spec.source&&spec.source.length>1&&points.length>1?points.slice(0,points.length===spec.labels.length?points.length:points.length-1).map((p,i)=>[p.split(',').map(Number) as [number,number],points[(i+1)%points.length]!.split(',').map(Number) as [number,number]]):[]};
 return <div className="ix-widget"><p>{done?'მონიშვნები შემოწმებულია.':`მონიშნე ${spec.labels[index]}-ის მდებარეობა (${index+1}/${spec.labels.length}).`}</p>
  {!done&&<PlaneWidget key={index} spec={plane} answer="" chosen={null} done={false} onSubmit={p=>{const next=[...points,p];setPoints(next);if(next.length===spec.labels.length)onSubmit(next.join('|'));}}/>}
  {done&&<p>სწორი მდებარეობები: {answer.split('|').map((p,i)=>`${spec.labels[i]}: (${p.replace(',', '; ')})`).join('; ')}</p>}
  {!done&&points.length>0&&<button type="button" onClick={()=>setPoints([])}>თავიდან დაწყება</button>}
 </div>;
}

export function PlotJudgment({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'plot-judgment'}>}){
 const [points,setPoints]=useState<string|null>(null),[judgment,setJudgment]=useState('');
 return <div className="ix-widget">{!points&&!done&&<PlaneWidget spec={{...spec,kind:'plane',count:spec.count}} answer={answer.split('|')[0]!} chosen={null} done={false} onSubmit={setPoints}/>}
 {(points||done)&&<><p>არჩეული წერტილები: {(points??'').split(';').map(p=>`(${p.replace(',', '; ')})`).join(' ')}</p><label>წერტილები ერთ წრფეზეა? <select value={judgment} disabled={done} onChange={e=>setJudgment(e.target.value)}><option value="">აირჩიე</option><option value="yes">კი</option><option value="no">არა</option></select></label>{!done&&<button type="button" onClick={()=>setPoints(null)}>წერტილების შეცვლა</button>}{done&&<p>სწორი პასუხი: {answer.split('|')[0]?.split(';').map(p=>`(${p.replace(',', '; ')})`).join(', ')}; {answer.split('|')[1]==='yes'?'კი':'არა'}</p>}<CheckButton ready={!!judgment&&!!points} done={done} onClick={()=>onSubmit(`${points}|${judgment}`)}/></>}
 </div>;
}

export function GraphSystem({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'graph-system'}>}){
 const [responses,setResponses]=useState<string[]>([]);const stage=responses.length;
 const segments=responses.slice(0,2).map(value=>{const points=value.split(';').map(p=>p.split(',').map(Number) as [number,number]);return points.length===2?clipLine(points[0]!,points[1]!,spec):null;});
 const line=spec.lines[stage];const plane:Extract<InteractionSpec,{kind:'plane'}>={kind:'plane',xmin:spec.xmin,xmax:spec.xmax,ymin:spec.ymin,ymax:spec.ymax,cell:24,segments:segments[0]?[segments[0]]:[],dashed:segments[1]?[segments[1]]:[],...(stage<2&&line?{count:2,lineAnswer:{slope:line.m,intercept:line.b}}:{})};
 return <div className="ix-widget"><p>{done?'პასუხი შემოწმებულია.':stage<2?`წრფე ${stage+1}: y = ${line?.m}x + (${line?.b}). აირჩიე ორი განსხვავებული წერტილი.`:'ახლა მონიშნე წრფეების გადაკვეთის წერტილი.'}</p>
 {!done&&<PlaneWidget key={stage} spec={plane} answer="" chosen={null} done={false} onSubmit={p=>{const next=[...responses,p];setResponses(next);if(next.length===3)onSubmit(next.join('|'));}}/>}
 {!done&&stage>0&&<button type="button" onClick={()=>setResponses([])}>თავიდან დაწყება</button>}
 {done&&<><svg role="img" aria-label="შენ მიერ აგებული ორი წრფე" viewBox={`0 0 ${planeSize({...spec,cell:24}).w+18} ${planeSize({...spec,cell:24}).h+6}`} style={{width:'min(100%, 480px)'}}><DrawItems items={planeItems({...spec,cell:24,segments:segments[0]?[segments[0]]:[],dashed:segments[1]?[segments[1]]:[]})}/></svg><p>სწორი გადაკვეთა: ({spec.intersection.join('; ')}). წრფეების მაგალითი: {answer.split('|').slice(0,2).join(' / ')}.</p></>}
 </div>;
}
export function BalanceSystem({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'balance-system'}>}){
 const [op,setOp]=useState(''),[eq,setEq]=useState(''),[x,setX]=useState(''),[y,setY]=useState('');
 return <div className="ix-widget ix-set-fields"><div className="ix-equation-balance" aria-label="განტოლებათა სასწორი">{spec.equations.map((e,i)=><div className="ix-balance-row" key={i}><span>{e.split('=')[0]}</span><b>=</b><span>{e.split('=')[1]}</span></div>)}</div>
 <label>მოქმედება: <select value={op} disabled={done} onChange={e=>setOp(e.target.value)}><option value="">აირჩიე</option>{spec.operations.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label>
 <label>შუალედური განტოლება: <input value={eq} disabled={done} onChange={e=>setEq(e.target.value)}/></label><label>x: <input value={x} disabled={done} onChange={e=>setX(e.target.value)}/></label><label>y: <input value={y} disabled={done} onChange={e=>setY(e.target.value)}/></label>
 {done&&<p>სწორი მოქმედება: {spec.operations.find(o=>o.value===answer.split('|')[0])?.label}; სწორი პასუხი: {answer.split('|').slice(1).join(' ; ')}</p>}<CheckButton ready={!!op&&!!eq.trim()&&!!x.trim()&&!!y.trim()} done={done} onClick={()=>onSubmit([op,eq,x,y].join('|'))}/></div>;
}
export function EquationSystem({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'equation-system'}>}){
 const [values,setValues]=useState(['','']);return <div className="ix-widget ix-set-fields">{spec.labels.map((label,i)=><label key={i}>{label}: <input value={values[i]} disabled={done} onChange={e=>setValues(old=>old.map((x,j)=>i===j?e.target.value:x))}/></label>)}{done&&<p>სწორი სისტემა: {answer.split('|').join(' ; ')}</p>}<CheckButton ready={values.every(v=>!!v.trim())} done={done} onClick={()=>onSubmit(values.join('|'))}/></div>;
}

export function SystemSolver({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'system-solver'}>}){
 const [values,setValues]=useState(['','']);return <div className="ix-widget ix-set-fields">{spec.labels.map((label,i)=><label key={i}>{label}: <input type="text" inputMode="decimal" value={values[i]} disabled={done} onChange={e=>setValues(old=>old.map((x,j)=>i===j?e.target.value:x))}/></label>)}{done&&<p>სწორი პასუხი: {spec.labels[0]} = {answer.split('|')[0]}; {spec.labels[1]} = {answer.split('|')[1]}</p>}<CheckButton ready={values.every(v=>!!v.trim())} done={done} onClick={()=>onSubmit(values.join('|'))}/></div>;
}

export function PlotDistance({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'plot-distance'}>}){
 const [points,setPoints]=useState<string|null>(null),[distance,setDistance]=useState('');
 const box={xmin:spec.xmin,xmax:spec.xmax,ymin:spec.ymin,ymax:spec.ymax,cell:24};const size=planeSize(box);
 const chosen=points?.split(';').map(p=>p.split(',').map(Number) as [number,number]);
 return <div className="ix-widget"><p>ჯერ მონიშნე ორივე ბოლო, შემდეგ გამოთვალე მონაკვეთის სიგრძე.</p>
 {!points&&!done&&<PlaneWidget spec={{kind:'plane',...box,count:2,points:spec.points}} answer={answer.split('|')[0]!} chosen={null} done={false} onSubmit={setPoints}/>}
 {points&&<svg role="img" aria-label={`არჩეული მონაკვეთი: ${points}`} viewBox={`0 0 ${size.w+18} ${size.h+6}`} style={{width:'min(100%, 480px)'}}><DrawItems items={planeItems({...box,points:spec.points,segments:chosen?.length===2?[[chosen[0]!,chosen[1]!]]:[]})}/></svg>}
 {(points||done)&&<div className="ix-set-fields"><label>მანძილი: <input type="text" inputMode="decimal" value={distance} disabled={done} onChange={e=>setDistance(e.target.value)}/></label>{!done&&<button type="button" onClick={()=>setPoints(null)}>წერტილების შეცვლა</button>}{done&&<p>სწორი მანძილი: {answer.split('|')[1]}</p>}<CheckButton ready={!!points&&!!distance.trim()} done={done} onClick={()=>onSubmit(`${points}|${distance}`)}/></div>}
 </div>;
}
export function PlotThenPoint({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'plot-then-point'}>}){
 const [endpoints,setEndpoints]=useState<string|null>(null);
 const pts=endpoints?.split(';').map(p=>p.split(',').map(Number) as [number,number]);
 const plane:Extract<InteractionSpec,{kind:'plane'}>={kind:'plane',xmin:spec.xmin,xmax:spec.xmax,ymin:spec.ymin,ymax:spec.ymax,cell:24,...(endpoints?{segments:pts?.length===2?[[pts[0]!,pts[1]!]]:[],points:pts?.map(([x,y])=>({x,y}))}:{count:2})};
 return <div className="ix-widget"><p>{!endpoints?'მონიშნე მონაკვეთის ორივე ბოლო.':'ახლა მონიშნე შუაწერტილი.'}</p>{!done&&<PlaneWidget key={endpoints??'endpoints'} spec={plane} answer="" chosen={null} done={false} onSubmit={value=>{if(!endpoints)setEndpoints(value);else onSubmit(`${endpoints}|${value}`);}}/>}
 {!done&&endpoints&&<button type="button" onClick={()=>setEndpoints(null)}>თავიდან დაწყება</button>}{done&&<p>სწორი შუაწერტილი: ({answer.split('|')[1]?.replace(',', '; ')}).</p>}</div>;
}
