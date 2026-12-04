import {describe,it,expect} from 'vitest';
import {G8_U10_TEMPLATES} from '../src/practice/templates/g8-u10-coordinate';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {shownKey} from '../src/practice/identity';
import {startSession,submitAnswer} from '../src/practice/session';
import {equivalentEquations} from '../src/practice/polynomial';
const ref=(s:number)=>({grade:8 as const,topicId:'g8-linear-coordinate-geometry',subtopicId:`u10-${String(s).padStart(2,'0')}`});
describe('Grade 8 U10 coordinate geometry',()=>{
 it('validates 50 templates and every sampled variant against separate oracles',()=>{
  expect(G8_U10_TEMPLATES).toHaveLength(50);
  for(let s=1;s<=10;s++){expect(TEMPLATE_REGISTRY.forSubtopic(ref(s))).toHaveLength(5);
   for(let t=1;t<=5;t++){const id=`G8_U10_${String(s).padStart(2,'0')}_T${t}`,tpl=G8_U10_TEMPLATES.find(q=>q.id===id)!;expect(tpl,id).toBeTruthy();
    for(let seed=1;seed<=100;seed++){const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),bb=Number(q.vars.b),mm=Number(q.vars.m),x=Number(q.vars.x),b=bb%5+1,k=a%4+1,m=mm%3+1;
     const answers:Record<number,Array<string|number>>={
      1:['II',`${k},-${b}`,`(0, -${b})`,`${k},${b}|-${k},${b}|-${k},-${b}|${k},-${b}`,`-${k},${b}`],
      2:[`-${k},${b}`,`${k},-${b}`,`${k},${b}`,`${k},${b}`,`-${k},-${b};0,${b};${k},${b}`],
      3:[k,b,5*k,`0,${b};3,${b+4}|5`,5],
      4:[k,`${k-1},${b+2}`,2*k+2,'match',`-3,${b};5,${b+4}|1,${b+2}`],
      5:[m,m,`2,${b}|${2*m}|2|${m}`,-2,'A'],
      6:[mm,`0,${b}`,`y=${mm}x-${bb}`,`-1,${b}`,`y=${m}x+${b}`],
      7:[`y=${mm}x+${bb}`,`y=${m}x+${b}`,`y=${m}x+${b}`,'match',`0,${b};1,${b+2}`],
      8:[`y = ${mm}x − ${bb}`,`-1/${mm}`,'პარალელური',`y=-${mm}x+${b+1}`,`y=-x/2+${b}`],
      9:[bb+mm*x,`C=${mm}x+${bb}`,[0,1,2,3].map(t=>bb+mm*t).join('|'),[0,1,2,3].map(t=>`${t},${bb+mm*t}`).join(';'),x],
      10:[`${k-1},${b+2}`,`${k},${2*k+b}`,5,`y=2x+${b}`,`0,${b};2,${b+2*m};4,${b+4*m}|yes`],
     };const want=answers[s]![t-1]!;if(want!=='match')expect(q.answer,id).toBe(String(want));
     expect(q.unit).toBe('U10');expect(q.validationRule).toBeTruthy();expect(q.hint).toBeTruthy();expect(regenerateFromId(q.id)).toEqual(q);
     const submit=(value:string)=>submitAnswer(startSession(ref(s),[q]),value)!.result.correct;
     expect(submit(q.answer),id).toBe(true);
     if(q.answerMode==='choice'){expect(q.options).toHaveLength(4);expect(new Set(q.options).size).toBe(4);expect(q.options.filter(o=>o===q.answer)).toHaveLength(1);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
     if(q.interaction?.kind==='plane'){const parts=q.answer.split(';');for(const p of parts){const [xx,yy]=p.split(',').map(Number);expect(xx,`${id} x bounds`).toBeGreaterThanOrEqual(q.interaction.xmin);expect(xx).toBeLessThanOrEqual(q.interaction.xmax);expect(yy).toBeGreaterThanOrEqual(q.interaction.ymin);expect(yy).toBeLessThanOrEqual(q.interaction.ymax);}}
     if(q.interaction?.kind==='plot-distance'){const [points,distance]=q.answer.split('|');expect(submit(`${points}|${Number(distance)+1}`)).toBe(false);expect(submit(`0,0;1,1|${distance}`)).toBe(false);}
     if(q.interaction?.kind==='plot-then-point'){const [points,mid]=q.answer.split('|');expect(submit(`${points}|0,0`)).toBe(false);expect(submit(`0,0;1,1|${mid}`)).toBe(false);}
     if(q.interaction?.kind==='bins'){const p=q.interaction;expect(new Set(p.bins).size,id).toBe(p.bins.length);expect(q.answer.split(',').map(Number).sort()).toEqual(Array.from({length:p.bins.length},(_,i)=>i));}
     if(q.interaction?.kind==='math-fields'){expect(equivalentEquations(q.answer,q.answer)).toBe(true);const [left,right]=q.answer.split('=');expect(submit(`${right}=${left}`)).toBe(true);expect(submit(`${left}=${right}+1`)).toBe(false);}
    }
   }
  }
 });
 it.each([1,2,3,4,5,6,7,8,9,10])('generates a distinct 35-question U10.%s session',s=>{const qs=generateBatch(ref(s),35,{seed:123});expect(qs).toHaveLength(35);expect(new Set(qs.map(shownKey)).size).toBe(35);});
 it('equations accept rearrangement and scaling but reject inequivalent equations',()=>{expect(equivalentEquations('2y=4x+6','y=2x+3')).toBe(true);expect(equivalentEquations('2x-y=-3','y=2x+3')).toBe(true);expect(equivalentEquations('y=2x+4','y=2x+3')).toBe(false);expect(equivalentEquations('0=0','y=2x+3')).toBe(false);});
});
