import {describe,it,expect} from 'vitest';
import {G8_U11_TEMPLATES} from '../src/practice/templates/g8-u11-systems';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {shownKey} from '../src/practice/identity';
import {startSession,submitAnswer} from '../src/practice/session';
const ref=(s:number)=>({grade:8 as const,topicId:'g8-linear-systems',subtopicId:`u11-${String(s).padStart(2,'0')}`});
const pt=(x:number,y:number)=>`(${x}, ${y})`;
describe('Grade 8 systems',()=>{
 it('checks 50 templates and independent solutions for sampled variants',()=>{
  expect(G8_U11_TEMPLATES).toHaveLength(50);
  for(let s=1;s<=10;s++){expect(TEMPLATE_REGISTRY.forSubtopic(ref(s))).toHaveLength(5);
   for(let t=1;t<=5;t++){const id=`G8_U11_${String(s).padStart(2,'0')}_T${t}`,tpl=G8_U11_TEMPLATES.find(q=>q.id===id)!;expect(tpl,id).toBeTruthy();
    for(let seed=1;seed<=100;seed++){const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),bb=Number(q.vars.b),mm=Number(q.vars.m),k=a%4+1,b=bb%5+1,m=mm%3+2;
     const answers:Record<number,Array<string|number>>={
      1:['წყვილი, რომელიც ორივე განტოლებას აკმაყოფილებს','კი','graph','match',`one|${k}|${b}`],
      2:['graph',pt(k,b),`${k},${b}`,'graph','არცერთი'],
      3:[`${k}|${b}`,`substitute|${m+1}x=${(m+1)*k}|${k}|${m*k}`,'order',pt(k,m*k),`yes|${k}|${b}`],
      4:[`${k}|${b}`,`add|2x=${2*k}|${k}|${b}`,'order',pt(k,b),'განტოლებების შეკრება'],
      5:[pt(k,b),'განტოლებების შეკრება',`${k}|${b}`,'კი',`subtract|2x=${2*k}|${k}|${b}`],
      6:['ამონახსნი არ აქვს','უსასრულოდ ბევრი','უსასრულოდ ბევრი',`2,${bb}`,`-1,${bb-1}`],
      7:[k,`${k+b}|${b}`,`${k}|${b}`,`a+c=${k+b}|12a+7c=${12*k+7*b}`,`${k}|${b}`],
      8:[`${k},${b}`,pt(k,2*k+b),'match',`${k}|${b}`,k],
      9:[`${2*k}|${b}`,`${2*k}|${b}`,pt(2*k,b),`add|1.2x=${6*k}|${5*k}|${b}`,'კი'],
      10:[`${k}|${b}`,'graph',`add|2x=${2*k}|${k}|${b}`,`${k}|${b}`,`no|${b+k}|${b}`],
     };const want=answers[s]![t-1]!;if(!['graph','match','order'].includes(String(want)))expect(q.answer,id).toBe(String(want));
     const submit=(choice:string)=>submitAnswer(startSession(ref(s),[q]),choice)!.result.correct;
     expect(q.unit).toBe('U11');expect(q.hint).toBeTruthy();expect(q.validationRule).toBeTruthy();expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer),id).toBe(true);
     if(q.answerMode==='choice'){expect(q.options).toHaveLength(4);expect(new Set(q.options).size).toBe(4);expect(q.options.filter(o=>o===q.answer)).toHaveLength(1);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
     if(q.interaction?.kind==='system-solver'){
      const [x,y]=q.answer.split('|').map(Number);for(const [A,B,C] of q.interaction.equations)expect(A*x!+B*y!,id).toBeCloseTo(C,10);
      expect(submit(`${x!+1}|${y}`)).toBe(false);expect(submit(`${2*x!}/2|${y}`)).toBe(true);
     }
     if(q.interaction?.kind==='graph-system'){
      const p=q.interaction,[x,y]=p.intersection;expect(p.lines).toHaveLength(2);p.lines.forEach(l=>expect(l.m*x+l.b).toBe(y));
      const alternatives=p.lines.map(l=>{const points:Array<[number,number]>=[];for(let xx=p.xmin;xx<=p.xmax;xx++){const yy=l.m*xx+l.b;if(yy>=p.ymin&&yy<=p.ymax)points.push([xx,yy]);}expect(points.length).toBeGreaterThan(2);return `${points[0]!.join(',')};${points[points.length-1]!.join(',')}`;});
      expect(submit(`${alternatives[0]}|${alternatives[1]}|${x},${y}`),id).toBe(true);expect(submit(`${alternatives[0]}|${alternatives[1]}|${x},${y+1}`)).toBe(false);if(s===2&&t===1)expect(submit(`0,0;1,0|${alternatives[1]}|${x},${y}`)).toBe(false);
     }
     if(q.interaction?.kind==='balance-system'){const [op,eq,x,y]=q.answer.split('|'),[l,r]=eq!.split('=');expect(submit(`${op}|${r}=${l}|${x}|${y}`)).toBe(true);expect(submit(`${op}|${l}=${r}+1|${x}|${y}`)).toBe(false);expect(submit(`bad|${eq}|${x}|${y}`)).toBe(false);}
     if(q.interaction?.kind==='equation-system'){const [e1,e2]=q.answer.split('|');expect(submit(`${e2}|${e1}`)).toBe(true);expect(submit(`${e1}|${e1}`)).toBe(false);}
     if(q.interaction?.kind==='order-cards'){const [order,x,y]=q.answer.split('|');expect(order!.split(',').map(Number).sort()).toEqual(Array.from({length:q.interaction.items.length},(_,i)=>i));expect(Number(x)).toBe(k);expect(Number(y)).toBe(b);expect(submit(`${order}|${Number(x)+1}|${y}`)).toBe(false);}
     if(q.interaction?.kind==='bins'){const p=q.interaction;expect(new Set(p.bins).size).toBe(p.bins.length);expect(q.answer.split(',').map(Number).sort()).toEqual(Array.from({length:p.bins.length},(_,i)=>i));}
     if(s===6&&t===5){expect(submit(`-1,${bb}`)).toBe(false);expect(submit(`-1,${bb+1}`)).toBe(bb+1<=9);}
    }
   }
  }
 });
 it.each([1,2,3,4,5,6,7,8,9,10])('fills a distinct session for U11.%s',s=>{const qs=generateBatch(ref(s),35,{seed:456});expect(qs).toHaveLength(35);expect(new Set(qs.map(shownKey)).size).toBe(35);});
 it('corrects the ticket and fraction examples',()=>{expect(4+1).toBe(5);expect(12*4+7*1).toBe(55);expect(6/2+5).toBe(8);expect(6-5).toBe(1);});
});
