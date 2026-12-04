import { useState } from 'react';

type Solid = 'cube' | 'cuboid' | 'sphere' | 'cylinder' | 'cone';
const SHAPES: Record<Solid,{name:string;fact:string}> = {
  cube:{name:'კუბი',fact:'კუბს ექვსი ბრტყელი წახნაგი აქვს.'},
  cuboid:{name:'მართკუთხა პარალელეპიპედი',fact:'მას ექვსი ბრტყელი მართკუთხა წახნაგი აქვს.'},
  sphere:{name:'სფერო',fact:'სფეროს მრუდე ზედაპირი აქვს; წახნაგი და წვერო არ აქვს.'},
  cylinder:{name:'ცილინდრი',fact:'ცილინდრს ორი ბრტყელი წრიული ძირი და მრუდე ზედაპირი აქვს.'},
  cone:{name:'კონუსი',fact:'კონუსს ერთი ბრტყელი წრიული ძირი და ერთი წვერო აქვს.'},
};
type Point = [number,number,number];
/** Orthographic view of a model rotated about its vertical axis. */
function project([x,y,z]:Point, angle:number):string {
 const a=angle*Math.PI/180; const rx=x*Math.cos(a)+z*Math.sin(a), rz=-x*Math.sin(a)+z*Math.cos(a);
 return `${(100+rx*48).toFixed(1)},${(100-y*48+rz*21).toFixed(1)}`;
}
const ring=(y:number):Point[]=>Array.from({length:24},(_,i)=>{const a=i*Math.PI/12;return [Math.cos(a),y,Math.sin(a)];});
const vertices:Point[]=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
export function FoundationSolidShapes() {
 const [shape,setShape]=useState<Solid>('cube');const [angle,setAngle]=useState(0);
 const points=(arr:Point[])=>arr.map(p=>project(p,angle)).join(' ');
 const top=ring(.8), bottom=ring(-.8);
 const corners = shape==='cuboid' ? vertices.map(([x,y,z])=>[x*.95,y*.65,z*.55] as Point) : vertices;
 return <div className="lab" role="group" aria-label="მოცულობითი ფორმების გამოკვლევა">
   <div className="xt-modes" role="group" aria-label="აირჩიე ფორმა">{(Object.keys(SHAPES) as Solid[]).map(k=><button type="button" className="xt-mode" key={k} aria-pressed={shape===k} onClick={()=>setShape(k)}>{SHAPES[k].name}</button>)}</div>
   <svg viewBox="0 0 200 200" role="img" aria-label={`${SHAPES[shape].name}, მობრუნება ${angle} გრადუსით`} style={{display:'block',width:'min(100%, 200px)',margin:'1rem auto'}}>
    {shape==='sphere' ? <circle cx="100" cy="100" r="49" fill="#cfe0ff" stroke="#1e3a8a" strokeWidth="3"/> : <g fill="none" stroke="#1e3a8a" strokeWidth="2.5" strokeLinejoin="round">
      {(shape==='cube'||shape==='cuboid') && edges.map(([a,b])=><line key={`${a}-${b}`} x1={project(corners[a],angle).split(',')[0]} y1={project(corners[a],angle).split(',')[1]} x2={project(corners[b],angle).split(',')[0]} y2={project(corners[b],angle).split(',')[1]}/>)}
      {(shape==='cylinder'||shape==='cone') && <polygon points={points(bottom)} fill="#cfe0ff"/>}
      {shape==='cylinder' && <><polygon points={points(top)} fill="#cfe0ff"/>{[0,6,12,18].map(i=><line key={i} x1={project(top[i],angle).split(',')[0]} y1={project(top[i],angle).split(',')[1]} x2={project(bottom[i],angle).split(',')[0]} y2={project(bottom[i],angle).split(',')[1]}/>)}</>}
      {shape==='cone' && [0,6,12,18].map(i=><line key={i} x1="100" y1="52" x2={project(bottom[i],angle).split(',')[0]} y2={project(bottom[i],angle).split(',')[1]}/>)}
    </g>}
   </svg>
   <button type="button" className="btn btn-ghost" onClick={()=>setAngle(a=>(a+30)%360)}>მოაბრუნე ფორმა</button>
   <p role="status" aria-live="polite">{SHAPES[shape].fact}</p>
 </div>;
}
const SORT_ITEMS = [
 {name:'წრე',solid:false}, {name:'კუბი',solid:true}, {name:'სამკუთხედი',solid:false}, {name:'სფერო',solid:true},
];
export function FoundationShapeSort() {
 const [answers,setAnswers]=useState<Record<string,boolean>>({});
 return <div role="group" aria-label="ფორმების დახარისხება">{SORT_ITEMS.map(item=><div key={item.name} className="lab-note">
  <strong>{item.name}</strong> <span role="group" aria-label={`${item.name}: აირჩიე ჯგუფი`}>
   {[false,true].map(solid=><button key={String(solid)} type="button" className="btn btn-ghost btn-small" aria-pressed={answers[item.name]===solid} onClick={()=>setAnswers(prev=>({...prev,[item.name]:solid}))}>{solid?'მოცულობითი':'ბრტყელი'}</button>)}
  </span>
  {item.name in answers && <p role="status">{answers[item.name]===item.solid?'სწორია!':'სცადე კიდევ: დაფიქრდი, იკავებს თუ არა ფორმა სივრცეს.'}</p>}
 </div>)}</div>;
}
