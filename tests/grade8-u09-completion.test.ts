import {describe,it,expect} from 'vitest';
import {G8_U09_FUNCTIONS} from '../src/practice/templates/g8-u09-functions';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {shownKey} from '../src/practice/identity';
import {startSession,submitAnswer} from '../src/practice/session';
import type {Question} from '../src/practice/types';
const ref=(s:number)=>({grade:8 as const,topicId:'g8-functions',subtopicId:`u09-${String(s).padStart(2,'0')}`});
const check=(q:Question,choice:string)=>submitAnswer(startSession(ref(Number(q.subtopicId.slice(-2))),[q]),choice)!.result.correct;
describe('Grade 8 functions completion',()=>{
 it('validates all remaining templates against independent formulas',()=>{
  for(let s=6;s<=10;s++)for(let t=1;t<=5;t++){
   const id=`G8_U09_${String(s).padStart(2,'0')}_T${t}`,tpl=G8_U09_FUNCTIONS.find(x=>x.id===id)!;expect(tpl,id).toBeTruthy();
   for(let seed=1;seed<=100;seed++){
    const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),b=Number(q.vars.b),m=Number(q.vars.m),x=Number(q.vars.x);
    expect(q.unit).toBe('U09');expect(q.hint).toBeTruthy();expect(q.validationRule).toBeTruthy();expect(regenerateFromId(q.id)).toEqual(q);expect(check(q,q.answer),id).toBe(true);
    if(q.answerMode==='choice'){expect(q.options).toHaveLength(4);expect(new Set(q.options).size).toBe(4);expect(q.options.filter(v=>v===q.answer)).toHaveLength(1);q.options.filter(v=>v!==q.answer).forEach(v=>expect(check(q,v)).toBe(false));}
    if(s===6){const wants=[m%3+1,m%4+1,`2,${b%3}|${2*(m%3+1)}|2|${m%3+1}`,m,m];expect(String(q.answer),id).toBe(String(wants[t-1]));}
    if(s===7&&t===1){const slope=m%2+1,intercept=b%3-1;expect(check(q,`-1,${intercept-slope};2,${intercept+2*slope}`)).toBe(true);expect(check(q,`0,${intercept};0,${intercept}`)).toBe(false);expect(check(q,`0,${intercept};1,${intercept+slope+1}`)).toBe(false);}
    if(s===7&&t===2)expect(q.answer).toBe(`${a%5+1},0`);
    if(s===7&&t===3)expect(q.answer).toBe(`0,${b%5+1}`);
    if(s===7&&t===4){const p=q.interaction!;if(p.kind!=='graph-match')throw Error();const b0=b%5-2;const want=[`y = x + (${b0})`,`y = 2x + (${b0})`,`y = −x + (${b0})`,`y = 2x + (${b0-2})`];q.answer.split(',').map(Number).forEach((ix,i)=>expect(p.equations[ix]).toBe(want[i]));expect(check(q,'0,0,0,0')).toBe(false);}
    if(s===7&&t===5)expect(q.answer).toBe(`${-(m%3+1)},${b%5+1}`);
    if(s===8&&t===2)expect(Number(q.answer)).toBe(m);
    if(s===8&&t===3)expect(q.answer).toBe([m,2*m,4*m].join('|'));
    if(s===8&&t===4)expect(q.answer).toBe(`${m},0`);
    if(s===8&&t===5)expect(Number(q.answer)).toBe(m*(x+4));
    if(s===9&&t===1)expect(q.answer).toBe('B');
    if(s===9&&t===2)expect(Number(q.answer)).toBe(a%8+2);
    if(s===9&&t===3){const k=a%3+1,c=b%3-1;expect(q.answer).toBe(`0,${c};1,${c+2}|0,${3*k+c};1,${3*k+c-1}|${k},${2*k+c}`);}
    if(s===10&&t===3)expect(q.answer).toBe(`${a%3+1},${2*(a%3+1)+(b%3-1)}`);
    if(s===9&&t===4){const p=q.interaction!;if(p.kind!=='order-cards')throw Error();expect(q.answer.split(',').map(i=>p.items[Number(i)].charAt(0)).join('')).toBe('fgh');}
    if(s===9&&t===5)expect(q.answer).toBe('A');
    if(s===10&&t===1)expect(Number(q.answer)).toBe(x*x-2*x);
    if(s===10&&t===2)expect(Number(q.answer)).toBe(x);
    if(s===10&&t===4){expect(q.answer).toBe(`no|${2*x+b}`);expect(check(q,`yes|${2*x+b}`)).toBe(false);}
    if(s===10&&t===5){const p=q.interaction!;if(p.kind!=='bins')throw Error();q.answer.split(',').map(Number).forEach((ix,i)=>expect(Number(p.bins[ix])).toBe(b+[5,4,7,3][i]!));}
   }
  }
 });
 it.each([6,7,8,9,10])('fills a distinct 35-question session for U09.%s',s=>{const batch=generateBatch(ref(s),35,{seed:123});expect(batch).toHaveLength(35);expect(new Set(batch.map(shownKey)).size).toBe(35);});
});
