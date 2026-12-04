import {describe,expect,it} from 'vitest';
import {G8_U09_FUNCTIONS} from '../src/practice/templates/g8-u09-functions';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {shownKey} from '../src/practice/identity';
import {startSession,submitAnswer} from '../src/practice/session';
import type {Question} from '../src/practice/types';
const ref=(s:number)=>({grade:8 as const,topicId:'g8-functions',subtopicId:`u09-0${s}`});
const submit=(q:Question,value:string)=>submitAnswer(startSession(ref(Number(q.subtopicId.slice(-1))),[q]),value)!.result.correct;
// Independent check: parse the ordered pairs from the supplied options.
function isFunction(text:string){const pairs=[...text.matchAll(/\((-?\d+),\s*(-?\d+)\)/g)].map(m=>[Number(m[1]),Number(m[2])]);const map=new Map<number,number>();for(const [x,y] of pairs){if(map.has(x!)&&map.get(x!)!==y)return false;map.set(x!,y!);}return pairs.length>0;}
describe('Grade 8 function introduction and notation',()=>{
 it('registers uniquely identified templates with required metadata',()=>{
  expect(G8_U09_FUNCTIONS).toHaveLength(50);
  for(let s=1;s<=5;s++){
   expect(TEMPLATE_REGISTRY.forSubtopic(ref(s))).toHaveLength(5);
   for(let t=1;t<=5;t++){
    const tpl=G8_U09_FUNCTIONS.find(q=>q.id===`G8_U09_0${s}_T${t}`)!;expect(tpl).toBeDefined();
    const seen=new Set<string>();
    for(let seed=1;seed<=100;seed++){
     const q=generateFromTemplate(tpl,{seed}),v=q.vars; const a=Number(v.a),b=Number(v.b),m=Number(v.m),x=Number(v.x);
     expect(q.unit).toBe('U09');expect(q.questionType).toBe(t);expect(q.validationRule).toBeTruthy();expect(q.parameters).toEqual(v);expect(q.correctAnswer).toBe(q.answer);expect(q.hint).toBeTruthy();
     expect(regenerateFromId(q.id)).toEqual(q);seen.add(shownKey(q));
     expect(submit(q,q.answer)).toBe(true);
     if(q.answerMode==='choice'){
      expect(q.options).toHaveLength(4);expect(new Set(q.options).size).toBe(4);expect(q.options.filter(o=>o===q.answer)).toHaveLength(1);
      for(const option of q.options.filter(o=>o!==q.answer))expect(submit(q,option)).toBe(false);
     }
     if(s===1&&t===1)expect(q.options.filter(isFunction)).toEqual([q.answer]);
     if(s===1&&t===2)expect(Number(q.answer)).toBe(m*x+b);
     if(s===1&&t===3){
      const spec=q.interaction!;if(spec.kind!=='bins')throw Error('expected bins');
      q.answer.split(',').map(Number).forEach((bin,i)=>expect(Number(spec.bins[bin])).toBe(m*[0,1,2,4][i]!+b));
      expect(submit(q,'0,0,0,0')).toBe(false);
     }
     if(s===1&&t===4){const correct=q.options.filter(option=>{const p=option.match(/= (\d+)x \+ (\d+)/)!;return [1,2,3].every(n=>Number(p[1])*n+Number(p[2])===m*n+b);});expect(correct).toEqual([q.answer]);}
     if(s===1&&t===5)expect(q.prompt).toContain(`(${a}, ${b})`);
     if(s===2&&t===1)expect(Number(q.answer)).toBe(m*x-b);
     if(s===2&&t===2)expect(Number(q.answer)).toBe(2*m+b);
     if(s===2&&t===3)expect(Number(q.answer)).toBe(x*x+b);
     if(s===2&&t===4){expect(submit(q,`${m}*a-${b}`)).toBe(true);expect(submit(q,`${m}*a+${b}`)).toBe(false);}
     if(s===2&&t===5)expect(Number(q.answer)).toBe(x*x-b);
     if(s===3&&t===1){const p=q.interaction!;if(p.kind!=='plane')throw Error('plane');const expected=p.points!.filter(z=>z.x===a%4+1).map(z=>`${z.x},${z.y}`).sort();expect(q.answer.split(';').sort()).toEqual(expected);}
     if(s===3&&t===2)expect(q.answer).toBe([a,a+2,a+3,a+5].join(','));
     if(s===3&&t===3)expect(q.answer).toBe([b,b+3,b+7].join(','));
     if(s===3&&t===4){const p=q.interaction!;if(p.kind!=='bins')throw Error('bins');const defs=['შეყვანების სიმრავლე','გამოსავლების სიმრავლე','შეყვანა–გამოსავლის წყვილი','ყოველ შეყვანას ზუსტად ერთი გამოსავალი აქვს'];q.answer.split(',').map(Number).forEach((bin,i)=>expect(p.bins[bin]).toBe(defs[i]));}
     if(s===3&&t===5){expect(q.answer).toBe(`-2,0,3,5|${b},${b+3},${b+6}`);expect(submit(q,`5,3,0,-2|${b+6},${b},${b+3}`)).toBe(true);expect(submit(q,`5,3,0,-2|${b+6},${b}`)).toBe(false);}
     if(s===4&&t===1)expect(Number(q.answer)).toBe(3*m+b);
     if(s===4&&t===2){const valid=q.options.filter(option=>{const p=option.match(/= (\d+)x \+ (\d+)/)!;return [1,2,3].every(n=>Number(p[1])*n+Number(p[2])===m*n+b);});expect(valid).toEqual([q.answer]);}
     if(s===4&&t===3)expect(Number(q.answer)).toBe(x);
     if(s===4&&t===4){expect(q.answer).toBe(`no|${m*x+b}`);expect(submit(q,`yes|${m*x+b}`)).toBe(false);expect(submit(q,`no|${m*x+b+1}`)).toBe(false);}
     if(s===4&&t===5){const spec=q.interaction!;if(spec.kind!=='bins')throw Error('bins');q.answer.split(',').map(Number).forEach((bin,i)=>expect(Number(spec.bins[bin])).toBe(b+[7,6,3,5][i]!));}
     if(s===5&&t===1){expect(q.answer).toBe(`y = ${m}x + ${b}`);}
     if(s===5&&t===2){expect(q.answer).toBe(`${m},${b%7-3}`);expect(submit(q,`${m},${(b%7-3)+1}`)).toBe(false);}
     if(s===5&&t===3)expect(Number(q.answer)).toBe(-m*x+b);
     if(s===5&&t===4){const slope=m%2+1,intercept=b%5-2,k=a%4;expect(q.answer).toBe([-2,-1,0,1].map(n=>n+k).map(z=>`${z},${slope*z+intercept}`).join(';'));const p=q.interaction!;if(p.kind!=='plane')throw Error('plane');for(const pt of q.answer.split(';')){const [xx,yy]=pt.split(',').map(Number);expect(xx).toBeGreaterThanOrEqual(p.xmin);expect(xx).toBeLessThanOrEqual(p.xmax);expect(yy).toBeGreaterThanOrEqual(p.ymin);expect(yy).toBeLessThanOrEqual(p.ymax);}}
     if(s===5&&t===5){const p=q.interaction!;if(p.kind!=='bins')throw Error('bins');q.answer.split(',').map(Number).forEach((bin,i)=>expect(Number(p.bins[bin])).toBe([b,b+2,-b,0][i]));}


    }
    expect(seen.size,tpl.id).toBeGreaterThan(10);
   }
  }
 });
 it.each([1,2,3,4,5])('generates a full non-repeating session for subtopic %s',s=>{
  const qs=generateBatch(ref(s),35,{seed:2026});expect(qs).toHaveLength(35);expect(new Set(qs.map(shownKey)).size).toBe(35);
 });
 it('audits the supplied inconsistent keys independently',()=>{
  expect([1,2,3].map(x=>2*x+3)).toEqual([5,7,9]); // U09.1.4 D
  const adult=(47-7*5)/(12-7),child=5-adult;
  expect(adult).toBe(12/5);expect(child).toBe(13/5);expect(12*4+7).toBe(55);
  expect(6/2+5).toBe(8);expect(6-5).toBe(1); // U11.9.3 B, not C
 });
});
