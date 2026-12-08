import {useState} from 'react';
import type {InteractionProps} from './InteractionView';
import type {InteractionSpec} from './types';
import {CheckButton} from './shared';

type Spec=Extract<InteractionSpec,{kind:'geometry-angle'}>;
/** A real graduated semicircle and a movable ray. The native slider and
 * degree field are keyboard/touch alternatives to pointing at the scale. */
export function GeometryAngle({spec,answer,done,onSubmit}:InteractionProps & {spec:Spec}) {
 const [value,setValue]=useState('0');
 const number=Number(value.replace(',','.'));
 const valid=/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(value)&&number>=0&&number<=180;
 const angle=valid?number:0;
 const at=(degrees:number,r:number):[number,number]=>[150+r*Math.cos(degrees*Math.PI/180),150-r*Math.sin(degrees*Math.PI/180)];
 const ray=(deg:number,color:string,dash=false)=>{const [x,y]=at(deg,120);return <line x1="150" y1="150" x2={x} y2={y} stroke={color} strokeWidth="3" strokeDasharray={dash?'5 4':undefined}/>;};
 const fixed=spec.fixed??0;
 const selected=spec.mode==='pair'?fixed+angle:angle;
 return <div className="ix-widget ix-geometry-angle">
  <svg viewBox="0 0 300 165" role="img" aria-label={spec.mode==='measure'?'ტრანსპორტირი და გაზომვისთვის მოცემული კუთხე':spec.mode==='pair'?`პირველი კუთხე ${fixed} გრადუსია; მეორე ${angle} გრადუსი`:`შენი აგებული კუთხე ${angle} გრადუსია`}>
   <path d="M 20 150 A 130 130 0 0 1 280 150" fill="#fffbf6" stroke="#ea580c" strokeWidth="2"/>
   {Array.from({length:37},(_,i)=>i*5).map(d=>{const [x1,y1]=at(d,130),[x2,y2]=at(d,d%10===0?119:124),[tx,ty]=at(d,108);return <g key={d}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#4a2c1c"/>{d%10===0&&<text x={tx} y={ty+3} textAnchor="middle" fontSize="9">{d}</text>}</g>;})}
   {ray(0,'#4e3324')}
   {spec.mode==='measure'&&ray(spec.target,'#d83c45')}
   {spec.mode==='pair'&&ray(fixed,'#d83c45')}
   {ray(selected,'#9a3412',spec.mode==='measure')}
   <circle cx="150" cy="150" r="4" fill="#4e3324"/>
  </svg>
  <p>{spec.mode==='measure'?'გადაადგილე ლურჯი მაჩვენებელი წითელ სხივამდე და წაიკითხე გრადუსები.':spec.mode==='pair'?`პირველი კუთხეა ${fixed}°. დააყენე მეორე კუთხე.`:'დააყენე მოძრავი სხივი მოთხოვნილი კუთხისთვის.'}</p>
  <label>კუთხე: <input type="range" min="0" max="180" step="1" value={angle} disabled={done} onChange={e=>setValue(e.target.value)}/></label>
  <label>გრადუსები: <input type="text" inputMode="decimal" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label>
  {done&&<p>სწორი პასუხი: {answer}°</p>}
  <CheckButton ready={valid} done={done} onClick={()=>onSubmit(String(number))}/>
 </div>;
}

export function AngleCross({spec,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'angle-cross'}>}) {
 const [selected,setSelected]=useState('');const [values,setValues]=useState(['','','']);
 const angle=spec.top*Math.PI/360;
 const dx=95*Math.sin(angle),dy=95*Math.cos(angle);
 return <div className="ix-widget ix-geometry-angle">
  <svg viewBox="0 0 240 240" role="img" aria-label={`ორი გადამკვეთი წრფე; ზედა კუთხე ${spec.top} გრადუსია`}>
   <line x1={120-dx} y1={120-dy} x2={120+dx} y2={120+dy} stroke="#4e3324" strokeWidth="3"/>
   <line x1={120+dx} y1={120-dy} x2={120-dx} y2={120+dy} stroke="#4e3324" strokeWidth="3"/>
   <text x="120" y="74" textAnchor="middle">{spec.top}°</text><text x="120" y="180" textAnchor="middle">ქვედა</text><text x="43" y="125" textAnchor="middle">მარცხენა</text><text x="197" y="125" textAnchor="middle">მარჯვენა</text>
  </svg>
  {spec.mode==='select-opposite'?<fieldset disabled={done}><legend>რომელი კუთხეა ზედას ვერტიკალური?</legend>{[['bottom','ქვედა'],['left','მარცხენა'],['right','მარჯვენა']].map(([id,label])=><label key={id}><input type="radio" name="angle-position" value={id} checked={selected===id} onChange={e=>setSelected(e.target.value)}/>{label}</label>)}</fieldset>:<div className="ix-set-fields">{['ქვედა','მარცხენა','მარჯვენა'].map((label,i)=><label key={label}>{label}: <input type="text" inputMode="decimal" value={values[i]} disabled={done} onChange={e=>setValues(old=>old.map((v,j)=>i===j?e.target.value:v))}/></label>)}</div>}
  {done&&<p>ქვედა: {spec.top}°, მარცხენა და მარჯვენა: {180-spec.top}°.</p>}
  <CheckButton ready={spec.mode==='select-opposite'?!!selected:values.every(v=>!!v.trim())} done={done} onClick={()=>onSubmit(spec.mode==='select-opposite'?selected:values.join('|'))}/>
 </div>;
}

export function RegularPolygon({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'regular-polygon'}>}) {
 const [vertex,setVertex]=useState(0),[value,setValue]=useState(''),[total,setTotal]=useState('');
 const pts=Array.from({length:spec.sides},(_,i)=>{const a=2*Math.PI*i/spec.sides-Math.PI/2;return [130+90*Math.cos(a),130+90*Math.sin(a)] as const;});
 return <div className="ix-widget ix-geometry-angle">
  <svg viewBox="0 0 260 260" role="group" aria-label={`წესიერი ${spec.sides}-კუთხედი; აირჩიე წვერო`}>
   <polygon points={pts.map(p=>p.join(',')).join(' ')} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/>
   {pts.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="8" fill={i===vertex?'#d83c45':'#9a3412'} role="button" tabIndex={done?-1:0} aria-label={`წვერო ${i+1}`} aria-pressed={i===vertex} onClick={()=>!done&&setVertex(i)} onKeyDown={e=>{if(!done&&(e.key==='Enter'||e.key===' ')){e.preventDefault();setVertex(i);}}}/>)}
   <text x="130" y="135" textAnchor="middle">{spec.sides} გვერდი</text>
  </svg>
  <p>{spec.mode==='exterior'?'იპოვე არჩეულ წვეროსთან გარე კუთხე.':'იპოვე არჩეულ წვეროსთან შიდა კუთხე.'} წესიერ მრავალკუთხედში ყველა შესაბამისი კუთხე ტოლია.</p>
  {spec.mode==='sum-and-interior'&&<label>შიდა კუთხეების ჯამი: <input type="text" inputMode="decimal" value={total} disabled={done} onChange={e=>setTotal(e.target.value)}/></label>}
  <label>კუთხე გრადუსებში: <input type="text" inputMode="decimal" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label>
  {done&&<p>{spec.mode==='sum-and-interior'?`შიდა კუთხეების ჯამი: ${answer.split('|')[0]}°; თითოეული კუთხე: ${answer.split('|')[1]}°.`:`სწორი პასუხი: ${answer}°`}</p>}
  <CheckButton ready={!!value.trim()&&(spec.mode!=='sum-and-interior'||!!total.trim())} done={done} onClick={()=>onSubmit(spec.mode==='sum-and-interior'?`${total}|${value}`:value)}/>
 </div>;
}

/** Orthogonal grid construction: dimensions determine all four vertices. */
export function RectangleBuilder({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'rectangle-builder'}>}) {
 const [length,setLength]=useState(1),[width,setWidth]=useState(1);const scale=200/spec.max;
 return <div className="ix-widget ix-geometry-angle">
  <svg viewBox="0 0 240 240" role="img" aria-label={`მართკუთხედი: სიგრძე ${length}, სიგანე ${width}`}>
   {Array.from({length:spec.max+1},(_,i)=><g key={i}><line x1={20+i*scale} y1="20" x2={20+i*scale} y2="220" stroke="#ea580c"/><line x1="20" y1={220-i*scale} x2="220" y2={220-i*scale} stroke="#ea580c"/></g>)}
   <rect x="20" y={220-width*scale} width={length*scale} height={width*scale} fill="#ea580c" fillOpacity=".5" stroke="#9a3412" strokeWidth="3"/>
   <path d={`M 20 ${220-scale/3} h ${scale/3} v ${scale/3}`} fill="none" stroke="#4a2c1c" strokeWidth="2"/>
  </svg>
  <label>სიგრძე: <input type="range" min="1" max={spec.max} value={length} disabled={done} onChange={e=>setLength(Number(e.target.value))}/><output>{length}</output></label>
  <label>სიგანე: <input type="range" min="1" max={spec.max} value={width} disabled={done} onChange={e=>setWidth(Number(e.target.value))}/><output>{width}</output></label>
  <p>ბადის წვეროებით აგებულ ოთხკუთხედს ოთხივე კუთხე მართი აქვს.</p>
  {done&&<p>სწორი ზომები: {answer.split('|').join(' × ')}.</p>}
  <CheckButton ready done={done} onClick={()=>onSubmit(`${length}|${width}`)}/>
 </div>;
}

/** A schematic with measurements as data; numbers, not pixel lengths, are authoritative. */
export function GeometryMeasure({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'geometry-measure'}>}) {
 const [value,setValue]=useState('');const [base=1,height=1]=spec.dimensions;
 return <div className="ix-widget ix-geometry-angle">
  <svg viewBox="0 0 270 200" role="img" aria-label={`${spec.label}: ${spec.dimensions.join(', ')}; სქემა მასშტაბში არ არის`}>
   {spec.shape==='pentagon'?<><polygon points="135,20 235,85 195,170 75,170 35,85" fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/>{spec.dimensions.map((n,i)=>{const at=[[205,48],[235,134],[135,188],[35,134],[65,48]][i]!;return <text key={i} x={at[0]} y={at[1]} textAnchor="middle">{n}</text>;})}</>:<>
    {spec.shape==='rectangle'&&<><rect x="40" y="35" width="180" height="120" fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/>{Array.from({length:base-1},(_,i)=><line key={'v'+i} x1={40+180*(i+1)/base} y1="35" x2={40+180*(i+1)/base} y2="155" stroke="#ea580c"/>)}{Array.from({length:height-1},(_,i)=><line key={'h'+i} x1="40" y1={35+120*(i+1)/height} x2="220" y2={35+120*(i+1)/height} stroke="#ea580c"/>)}</>}
    {spec.shape==='triangle'&&<polygon points="40,155 220,155 105,35" fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/>}
    {spec.shape==='parallelogram'&&<polygon points="40,155 190,155 230,35 80,35" fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/>}
    {(spec.shape==='triangle'||spec.shape==='parallelogram')&&<line x1={spec.shape==='triangle'?105:80} y1="35" x2={spec.shape==='triangle'?105:80} y2="155" stroke="#d83c45" strokeDasharray="5 3" strokeWidth="2"/>}
    <text x="130" y="181" textAnchor="middle">{base} სმ</text><text x="24" y="100" textAnchor="middle">{height} სმ</text>
   </>}
  </svg>
  <p>ნახაზი სქემატურია; გამოიყენე მითითებული ზომები.</p>
  <label>{spec.label} ({spec.unit}): <input type="text" inputMode="decimal" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label>
  {done&&<p>სწორი პასუხი: {answer} {spec.unit}.</p>}
  <CheckButton ready={!!value.trim()} done={done} onClick={()=>onSubmit(value)}/>
 </div>;
}

export function CircleMeasure({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'circle-measure'}>}) {
 const [radius,setRadius]=useState(spec.adjustable?1:spec.radius),[value,setValue]=useState('');const r=15+radius*7;
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 240 240" role="img" aria-label={`წრე, რადიუსი ${radius} სმ`}><circle cx="120" cy="120" r={r} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><line x1="120" y1="120" x2={120+r} y2="120" stroke="#d83c45" strokeWidth="3"/><circle cx="120" cy="120" r="3"/><text x="120" y="108" textAnchor="middle">r = {radius} სმ</text></svg>
 {spec.adjustable&&<label>რადიუსი: <input type="range" min="1" max="12" value={radius} disabled={done} onChange={e=>setRadius(Number(e.target.value))}/><output>{radius}</output></label>}
 <label>{spec.mode==='area'?'ფართობი (სმ²)':'წრეწირის სიგრძე (სმ)'}: <input type="text" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label><p>გამოიყენე π ან pi, მაგალითად 4π.</p>{done&&<p>სწორი პასუხი: {answer.split('|')[1]} {spec.mode==='area'?'სმ²':'სმ'}.</p>}
 <CheckButton ready={!!value.trim()} done={done} onClick={()=>onSubmit(`${radius}|${value}`)}/></div>;
}
export function AreaBuilder({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'area-builder'}>}) {
 const [base,setBase]=useState(1),[height,setHeight]=useState(1),[area,setArea]=useState('');const b=base*12,h=height*12;
 const points=spec.shape==='triangle'?`30,190 ${30+b},190 ${30+b/2},${190-h}`:`30,190 ${30+b},190 ${45+b},${190-h} 45,${190-h}`;
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 240 210" role="img" aria-label={`${spec.shape==='triangle'?'სამკუთხედი':'პარალელოგრამი'}: ფუძე ${base}, სიმაღლე ${height}`}><polygon points={points} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><line x1={spec.shape==='triangle'?30+b/2:45} y1={190-h} x2={spec.shape==='triangle'?30+b/2:45} y2="190" stroke="#d83c45" strokeDasharray="4 3"/><text x="30" y="205">ფუძე {base} სმ</text><text x="180" y="20">h={height} სმ</text></svg>
 <label>ფუძე: <input type="range" min="1" max="16" value={base} disabled={done} onChange={e=>setBase(Number(e.target.value))}/><output>{base}</output></label><label>სიმაღლე: <input type="range" min="1" max="12" value={height} disabled={done} onChange={e=>setHeight(Number(e.target.value))}/><output>{height}</output></label>
 <label>ფართობი (სმ²): <input type="text" inputMode="decimal" value={area} disabled={done} onChange={e=>setArea(e.target.value)}/></label>{done&&<p>სწორი ფუძე, სიმაღლე და ფართობი: {answer.split('|').join('; ')}.</p>}<CheckButton ready={!!area.trim()} done={done} onClick={()=>onSubmit(`${base}|${height}|${area}`)}/></div>;
}
export function TriangleExterior({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'triangle-exterior'}>}) {
 const [angle,setAngle]=useState(0);const alpha=spec.left*Math.PI/180,beta=spec.apex*Math.PI/180,gamma=Math.PI-alpha-beta;const distance=130*Math.sin(gamma)/Math.sin(beta),cx=35+distance*Math.cos(alpha),cy=175-distance*Math.sin(alpha);
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="-20 -100 370 320" role="img" aria-label={`სამკუთხედის ორი დაშორებული შიდა კუთხე ${spec.left}° და ${spec.apex}°`}><polygon points={`35,175 165,175 ${cx},${cy}`} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><line x1="165" y1="175" x2="225" y2="175" stroke="#d83c45" strokeWidth="3"/><text x="47" y="163">{spec.left}°</text><text x={cx} y={cy-8} textAnchor="middle">{spec.apex}°</text><line x1="165" y1="175" x2={165+65*Math.cos(angle*Math.PI/180)} y2={175-65*Math.sin(angle*Math.PI/180)} stroke="#9a3412" strokeWidth="2" strokeDasharray="4 3"/><text x="190" y="160">?</text></svg>
 <label>გარე კუთხე (°): <input type="range" min="0" max="180" value={angle} disabled={done} onChange={e=>setAngle(Number(e.target.value))}/><output>{angle}°</output></label>{done&&<p>სწორი პასუხი: {answer}°.</p>}<CheckButton ready done={done} onClick={()=>onSubmit(String(angle))}/></div>;
}

/** Move the third vertex freely, by pointer or by numeric coordinate inputs. */
export function TriangleBuilder({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'triangle-builder'|'triangle-angle-builder'}>}) {
 const [x,setX]=useState('1'),[y,setY]=useState('1'),[classification,setClassification]=useState('');const X=Number(x),Y=Number(y),valid=x.trim()!==''&&y.trim()!==''&&Number.isFinite(X)&&Number.isFinite(Y)&&Math.abs(X)<=20&&Math.abs(Y)<=20;
 function move(e:React.PointerEvent<SVGSVGElement>) {if(done||!e.currentTarget.hasPointerCapture(e.pointerId))return;const svg=e.currentTarget,ctm=svg.getScreenCTM();if(!ctm)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const local=p.matrixTransform(ctm.inverse());setX(String(Math.max(-2,Math.min(14,Math.round((local.x-35)/14*10)/10))));setY(String(Math.max(-14,Math.min(14,Math.round((200-local.y)/14*10)/10))));}
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 260 400" role="img" aria-label={`სამკუთხედის ფუძე ${spec.base}; მოძრავი წვერო (${x}, ${y})`} onPointerMove={move} onPointerUp={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}}><line x1="0" y1="200" x2="260" y2="200" stroke="#ea580c"/><polygon points={`35,200 ${35+14*spec.base},200 ${35+14*(valid?X:0)},${200-14*(valid?Y:0)}`} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><circle cx="35" cy="200" r="4"/><circle cx={35+14*spec.base} cy="200" r="4"/><circle cx={35+14*(valid?X:0)} cy={200-14*(valid?Y:0)} r="10" fill="#d83c45" style={{touchAction:'none',cursor:'grab'}} onPointerDown={e=>{if(!done)e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId)}}/><text x="35" y="218">A</text><text x={35+14*spec.base} y="218">B</text><text x={35+14*(valid?X:0)} y={190-14*(valid?Y:0)}>C</text></svg>
 <p>გადაადგილე C ან მიუთითე მისი კოორდინატები. A = (0, 0), B = ({spec.base}, 0).</p>{valid&&<p aria-live="polite">AB = {spec.base}; AC ≈ {Math.hypot(X,Y).toFixed(2)}; BC ≈ {Math.hypot(X-spec.base,Y).toFixed(2)}; ∠A ≈ {(Math.atan2(Math.abs(Y),X)*180/Math.PI).toFixed(1)}°; ∠B ≈ {(Math.atan2(Math.abs(Y),spec.base-X)*180/Math.PI).toFixed(1)}°.</p>}<label>C-ის x: <input type="number" step="0.01" min="-20" max="20" value={x} disabled={done} onChange={e=>setX(e.target.value)}/></label><label>C-ის y: <input type="number" step="0.01" min="-20" max="20" value={y} disabled={done} onChange={e=>setY(e.target.value)}/></label>{spec.kind==='triangle-angle-builder'&&<label>კუთხეების მიხედვით: <select value={classification} disabled={done} onChange={e=>setClassification(e.target.value)}><option value="">აირჩიე</option><option value="acute">მახვილკუთხა</option><option value="right">მართკუთხა</option><option value="obtuse">ბლაგვკუთხა</option></select></label>}{done&&<p>მაგალითი: C = ({answer.split('|').slice(0,2).join('; ')}); სარკული მდებარეობაც სწორია.</p>}<CheckButton ready={valid&&(spec.kind!=='triangle-angle-builder'||!!classification)} done={done} onClick={()=>onSubmit(spec.kind==='triangle-angle-builder'?`${x}|${y}|${classification}`:`${x}|${y}`)}/></div>;
}

export function TriangleAngleLabels({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'triangle-angle-labels'}>}) {
 const [selected,setSelected]=useState<number|null>(null),alpha=spec.left*Math.PI/180,beta=spec.apex*Math.PI/180,gamma=Math.PI-alpha-beta;
 const d=130*Math.sin(gamma)/Math.sin(beta),cx=35+d*Math.cos(alpha),cy=175-d*Math.sin(alpha);
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="-20 -100 370 320" role="img" aria-label={`სამკუთხედი: ${spec.left}°, ${spec.apex}°, მესამე კუთხე უცნობია`}><polygon points={`35,175 165,175 ${cx},${cy}`} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><text x="48" y="162">{spec.left}°</text><text x={cx} y={cy-8} textAnchor="middle">{spec.apex}°</text><text x="145" y="163">{selected===null?'?':`${selected}°`}</text></svg>
 <div role="group" aria-label="კუთხის აღნიშვნები">{spec.choices.map(deg=><button key={deg} type="button" draggable={!done} disabled={done} aria-pressed={selected===deg} onClick={()=>setSelected(deg)} onDragStart={e=>e.dataTransfer.setData('text/plain',String(deg))}>{deg}°</button>)}</div>
 <div onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const v=Number(e.dataTransfer.getData('text/plain'));if(!done&&spec.choices.includes(v))setSelected(v);}} aria-label="მესამე კუთხის ადგილი">მესამე კუთხე: {selected===null?'აირჩიე ან გადმოიტანე აღნიშვნა':`${selected}°`}</div>
 {done&&<p>სწორი პასუხი: {answer}°.</p>}<CheckButton ready={selected!==null} done={done} onClick={()=>onSubmit(String(selected))}/></div>;
}
export function TriangleExteriorSelect({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'triangle-exterior-select'}>}) {
 const [position,setPosition]=useState(''),[value,setValue]=useState('');const alpha=spec.left*Math.PI/180,beta=spec.apex*Math.PI/180,gamma=Math.PI-alpha-beta,d=130*Math.sin(gamma)/Math.sin(beta),cx=35+d*Math.cos(alpha),cy=175-d*Math.sin(alpha);
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="-20 -100 370 320" role="img" aria-label={`სამკუთხედის დაშორებული შიდა კუთხეები ${spec.left}° და ${spec.apex}°, მონიშნულია შიდა და გარე მხარეები`}><polygon points={`35,175 165,175 ${cx},${cy}`} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><line x1="165" y1="175" x2="235" y2="175" stroke="#d83c45" strokeWidth="3"/><text x="48" y="162">{spec.left}°</text><text x={cx} y={cy-8} textAnchor="middle">{spec.apex}°</text><text x="132" y="160">შიდა</text><text x="185" y="158">გარე</text></svg>
 <fieldset disabled={done}><legend>აირჩიე კუთხის მდებარეობა</legend><label><input type="radio" name="triangle-angle-position" value="interior" checked={position==='interior'} onChange={e=>setPosition(e.target.value)}/>მესამე წვეროს შიდა კუთხე</label><label><input type="radio" name="triangle-angle-position" value="exterior" checked={position==='exterior'} onChange={e=>setPosition(e.target.value)}/>მესამე წვეროს გარე კუთხე</label></fieldset>
 <label>კუთხის ზომა (°): <input type="text" inputMode="decimal" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label>{done&&<p>გარე კუთხე: {answer.split('|')[1]}°.</p>}<CheckButton ready={!!position&&!!value.trim()} done={done} onClick={()=>onSubmit(`${position}|${value}`)}/></div>;
}
export function IsoscelesAngleBuilder({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'isosceles-angle-builder'}>}) {
 const [angle,setAngle]=useState(90),[left,setLeft]=useState(''),[right,setRight]=useState('');const height=4/Math.tan(angle*Math.PI/360),y=235-height*12;
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 180 260" role="img" aria-label={`ტოლფერდა სამკუთხედი, წვეროს კუთხე ${angle}°`}><polygon points={`30,235 126,235 78,${y}`} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><text x="78" y={y-6} textAnchor="middle">{angle}°</text><text x="35" y="225">?</text><text x="110" y="225">?</text></svg>
 <label>წვეროს კუთხე: <input type="range" min="30" max="120" value={angle} disabled={done} onChange={e=>setAngle(Number(e.target.value))}/><output>{angle}°</output></label><p>მოთხოვნილი წვეროს კუთხეა {spec.vertexAngle}°. სლაიდერი ინარჩუნებს ორ ტოლ გვერდს.</p>
 <label>მარცხენა ფუძის კუთხე (°): <input type="text" inputMode="decimal" value={left} disabled={done} onChange={e=>setLeft(e.target.value)}/></label><label>მარჯვენა ფუძის კუთხე (°): <input type="text" inputMode="decimal" value={right} disabled={done} onChange={e=>setRight(e.target.value)}/></label>{done&&<p>სწორი კუთხეები: {answer.split('|').join('°, ')}°.</p>}<CheckButton ready={!!left.trim()&&!!right.trim()} done={done} onClick={()=>onSubmit(`${angle}|${left}|${right}`)}/></div>;
}
export function SSSCongruence({spec,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'sss-congruence'}>}) {
 const [pairs,setPairs]=useState([false,false,false]),[judgment,setJudgment]=useState('');const k=spec.scale;
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 280 200" role="img" aria-label={`სამკუთხედები ABC და DEF, შესაბამისი გვერდები ${3*k}, ${4*k}, ${5*k} სმ`}><polygon points="18,170 108,170 18,50" fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><polygon points="165,170 255,170 165,50" fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><text x="8" y="188">A</text><text x="108" y="188">B</text><text x="8" y="45">C</text><text x="155" y="188">D</text><text x="255" y="188">E</text><text x="155" y="45">F</text><text x="54" y="188">{3*k}</text><text x="201" y="188">{3*k}</text><text x="3" y="110">{4*k}</text><text x="150" y="110">{4*k}</text><text x="72" y="100">{5*k}</text><text x="219" y="100">{5*k}</text></svg>
 <fieldset disabled={done}><legend>მონიშნე შესაბამისი ტოლი გვერდები</legend>{[`AB = DE = ${3*k}`,`AC = DF = ${4*k}`,`BC = EF = ${5*k}`].map((label,i)=><label key={label}><input type="checkbox" checked={pairs[i]} onChange={e=>setPairs(old=>old.map((p,j)=>j===i?e.target.checked:p))}/>{label}</label>)}</fieldset>
 <fieldset disabled={done}><legend>ტოლია SSS ნიშნით?</legend><label><input type="radio" name="sss-judgment" checked={judgment==='yes'} value="yes" onChange={e=>setJudgment(e.target.value)}/>კი</label><label><input type="radio" name="sss-judgment" checked={judgment==='no'} value="no" onChange={e=>setJudgment(e.target.value)}/>არა</label></fieldset>{done&&<p>სამივე გვერდი ტოლია, ამიტომ SSS ნიშნით სამკუთხედები ტოლია.</p>}<CheckButton ready={!!judgment} done={done} onClick={()=>onSubmit(`${pairs.map(p=>p?'1':'0').join('|')}|${judgment}`)}/></div>;
}
export function SASCongruence({spec,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'sas-congruence'}>}) {
 const [evidence,setEvidence]=useState([false,false,false]),[criterion,setCriterion]=useState('');const b=95*spec.first/spec.second,a=spec.angle*Math.PI/180,cx=20+b*Math.cos(a),cy=165-b*Math.sin(a);
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 280 200" role="img" aria-label={`ორი ტოლი სამკუთხედი: გვერდები ${spec.first} და ${spec.second}; მათ შორის კუთხე ${spec.angle}°`}><polygon points={`20,165 115,165 ${cx},${cy}`} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><polygon points={`155,165 250,165 ${cx+135},${cy}`} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><text x="45" y="185">{spec.second}</text><text x="180" y="185">{spec.second}</text><text x={cx} y={cy-8}>{spec.first}</text><text x={cx+135} y={cy-8}>{spec.first}</text><text x="25" y="152">{spec.angle}°</text><text x="160" y="152">{spec.angle}°</text></svg>
 <fieldset disabled={done}><legend>მონიშნე ტოლი მონაცემები</legend>{[`პირველი გვერდი: ${spec.first} სმ`,`მეორე გვერდი: ${spec.second} სმ`,`მათ შორის მოქცეული კუთხე: ${spec.angle}°`].map((label,i)=><label key={label}><input type="checkbox" checked={evidence[i]} onChange={e=>setEvidence(old=>old.map((p,j)=>j===i?e.target.checked:p))}/>{label}</label>)}</fieldset>
 <fieldset disabled={done}><legend>ტოლობის ნიშანი</legend>{['SSS','SAS','ASA','AAA'].map(value=><label key={value}><input type="radio" name="sas-criterion" value={value} checked={criterion===value} onChange={e=>setCriterion(e.target.value)}/>{value}</label>)}</fieldset>{done&&<p>სწორი ნიშანია SAS.</p>}<CheckButton ready={!!criterion} done={done} onClick={()=>onSubmit(`${evidence.map(p=>p?'1':'0').join('|')}|${criterion}`)}/></div>;
}
export function CorrespondingSide({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'corresponding-side'}>}) {
 const [value,setValue]=useState(''),k=spec.scale;
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 280 200" role="img" aria-label={`ტოლი სამკუთხედები ABC და DEF; AB ${3*k} სმ, DE უცნობია`}><polygon points="18,170 108,170 18,50" fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><polygon points="165,170 255,170 165,50" fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><text x="8" y="188">A</text><text x="108" y="188">B</text><text x="8" y="45">C</text><text x="155" y="188">D</text><text x="255" y="188">E</text><text x="155" y="45">F</text><text x="55" y="188">{3*k}</text><text x="200" y="188">?</text></svg><label>DE (სმ): <input type="text" inputMode="decimal" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label>{done&&<p>DE = {answer} სმ.</p>}<CheckButton ready={!!value.trim()} done={done} onClick={()=>onSubmit(value)}/></div>;
}
export function ShapeScale({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'shape-scale'}>}) {
 const [factor,setFactor]=useState(1),[values,setValues]=useState<string[]>(()=>Array(spec.require==='sides'?3:spec.require==='none'?0:1).fill(''));
 const [w=1,h=1]=spec.dimensions,unit=130/(4*Math.max(w,h)),path=(k:number)=>spec.shape==='triangle'?`40,165 ${40+w*unit*k},165 40,${165-h*unit*k}`:`40,165 ${40+w*unit*k},165 ${40+w*unit*k},${165-h*unit*k} 40,${165-h*unit*k}`;
 const labels=spec.require==='sides'?['პირველი გვერდი (სმ)','მეორე გვერდი (სმ)','მესამე გვერდი (სმ)']:spec.require==='area'?['ახალი ფართობი (სმ²)']:spec.require==='ratio'?['ფართობების ფარდობა']:[];
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 250 190" role="img" aria-label={`საწყისი ფიგურა და მისი ${factor}-ჯერადი მსგავსი გამოსახულება`}>
 {spec.shape==='segment'?<><line x1="40" y1="145" x2={40+w*unit} y2="145" stroke="#d83c45" strokeWidth="4"/><line x1="40" y1="120" x2={40+w*unit*factor} y2="120" stroke="#9a3412" strokeWidth="4"/></>:<><polygon points={path(1)} fill="#f6ced0" fillOpacity=".5" stroke="#d83c45" strokeWidth="2"/><polygon points={path(factor)} fill="#ea580c" fillOpacity=".5" stroke="#9a3412" strokeWidth="2"/></>}</svg>
 <p>წითელი — საწყისი ფიგურა; ლურჯი — ერთგვაროვნად შეცვლილი. საწყისი ზომები: {spec.dimensions.join(', ')}.</p><label>მასშტაბი: <input type="range" min="0.5" max="4" step="0.5" value={factor} disabled={done} onChange={e=>setFactor(Number(e.target.value))}/><output>{factor}</output></label>
 {labels.map((label,i)=><label key={label}>{label}: <input type="text" inputMode="decimal" value={values[i]} disabled={done} onChange={e=>setValues(old=>old.map((x,j)=>j===i?e.target.value:x))}/></label>)}{done&&<p>სწორი მონაცემები: {answer.split('|').join('; ')}.</p>}<CheckButton ready={values.every(v=>!!v.trim())} done={done} onClick={()=>onSubmit([String(factor),...values].join('|'))}/></div>;
}
export function SymmetryLines({spec,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'symmetry-lines'}>}) {
 const [chosen,setChosen]=useState<string[]>([]),scale=150/Math.max(spec.width,spec.height),w=spec.width*scale,h=spec.height*scale,x=125-w/2,y=105-h/2;
 const lines=[{id:'horizontal',label:'ჰორიზონტალური',coords:[x,y+h/2,x+w,y+h/2]},{id:'vertical',label:'ვერტიკალური',coords:[x+w/2,y,x+w/2,y+h]},{id:'diagonal1',label:'პირველი დიაგონალი',coords:[x,y,x+w,y+h]},{id:'diagonal2',label:'მეორე დიაგონალი',coords:[x+w,y,x,y+h]}];
 const toggle=(id:string)=>setChosen(old=>spec.mode==='one'?(old.includes(id)?[]:[id]):old.includes(id)?old.filter(i=>i!==id):[...old,id]);
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 250 210" role="group" aria-label={`${spec.shape==='square'?'კვადრატი':'მართკუთხედი'}: აირჩიე სიმეტრიის ღერძები`}><rect x={x} y={y} width={w} height={h} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/>{lines.map(({id,label,coords})=><line key={id} x1={coords[0]} y1={coords[1]} x2={coords[2]} y2={coords[3]} stroke={chosen.includes(id)?'#d83c45':'#ea580c'} strokeWidth={chosen.includes(id)?4:2} strokeDasharray="5 4" role="button" aria-label={label} aria-pressed={chosen.includes(id)} tabIndex={done?-1:0} onClick={()=>!done&&toggle(id)} onKeyDown={e=>{if(!done&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggle(id);}}}/>)}</svg>
 <p>{spec.mode==='one'?'აირჩიე ერთი ღერძი.':'მონიშნე ყველა ღერძი; ხელახლა შეხებით წაშლი.'}</p><div role="group" aria-label="ღერძების არჩევა">{lines.map(({id,label})=><button key={id} type="button" disabled={done} aria-pressed={chosen.includes(id)} onClick={()=>toggle(id)}>{label}</button>)}</div>{done&&<p>{spec.mode==='one'?'კვადრატის ოთხივე ნაჩვენები წრფე სიმეტრიის ღერძია.':'მართკუთხედის ორი ღერძია ჰორიზონტალური და ვერტიკალური.'}</p>}<CheckButton ready={chosen.length>0} done={done} onClick={()=>onSubmit(chosen.join(','))}/></div>;
}
export function HexagonSymmetry({spec,answer,done,onSubmit}:InteractionProps & {spec:Extract<InteractionSpec,{kind:'hexagon-symmetry'}>}) {
 const [value,setValue]=useState('');const pts=Array.from({length:6},(_,i)=>`${120+85*Math.cos(i*Math.PI/3)},${110+85*Math.sin(i*Math.PI/3)}`).join(' ');
 return <div className="ix-widget ix-geometry-angle"><svg viewBox="0 0 240 220" role="img" aria-label={`წესიერი ექვსკუთხედი, გვერდი ${spec.side} სმ`}><polygon points={pts} fill="#fff3e6" stroke="#4a2c1c" strokeWidth="3"/><text x="120" y="115" textAnchor="middle">გვერდი {spec.side} სმ</text></svg><label>ღერძების რაოდენობა: <input type="text" inputMode="numeric" value={value} disabled={done} onChange={e=>setValue(e.target.value)}/></label>{done&&<p>სწორი პასუხი: {answer}.</p>}<CheckButton ready={!!value.trim()} done={done} onClick={()=>onSubmit(value)}/></div>;
}
