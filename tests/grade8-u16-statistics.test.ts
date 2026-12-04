import {describe,it,expect} from 'vitest';
import {G8_U16_TEMPLATES} from '../src/practice/templates/g8-u16-statistics';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {advance,startSession,submitAnswer} from '../src/practice/session';
import {refillAvoid} from '../src/practice/refill';
import {shownKey} from '../src/practice/identity';
import {equivalentMonomials} from '../src/practice/symbolic';
const ref=(s:number)=>({grade:8 as const,topicId:'g8-statistics-probability-review',subtopicId:`u16-${String(s).padStart(2,'0')}`});
describe.each([1,2,3,4,5,6,7,8,9,10])('U16.%s',s=>{
 it('checks 100 generated variants, answers, options and interactive work',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(ref(s))).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const q=generateFromTemplate(G8_U16_TEMPLATES.find(x=>x.id===`G8_U16_${String(s).padStart(2,'0')}_T${t}`)!,{seed}),a=Number(q.vars.a),b=Number(q.vars.b);const submit=(v:string)=>submitAnswer(startSession(ref(s),[q]),v)!.result.correct;
 expect(q.unit).toBe('U16');expect(q.questionType).toBe(t);expect(q.correctAnswer).toBe(q.answer);expect(q.parameters).toEqual(q.vars);expect(q.hint).toBeTruthy();expect(q.explanation).toBeTruthy();expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer),q.id).toBe(true);expect(submit('incorrect!')).toBe(false);
 if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(q.options.length);expect(q.options.filter(o=>o===q.answer)).toHaveLength(1);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 if(s===1&&[1,2,3,5].includes(t))expect(Number(q.answer)).toBe(({1:8,2:9,3:5,5:11}[t]!)+a%40);
 if(s===2&&t===1)expect(q.answer).toBe('3');if(s===2&&t===2)expect(Number(q.answer)).toBe(2*((1+a%20)+(2+b%20)));if(s===2&&t===3)expect(Number(q.answer)).toBe(1+a%12);if(s===2&&t===5)expect(Number(q.answer)).toBe(10+a%20+b%20+a%10);
 if(s===3&&t===1)expect(Number(q.answer)).toBe(12+a%40);if(s===3&&t===2)expect(q.answer).toBe('მესამე');if(s===3&&t===3)expect(Number(q.answer)).toBe(1+b%20);
 if(s===5&&t===1)expect(Number(q.answer)).toBe(4+2*(a%10));if(s===5&&t===3)expect(Number(q.answer)).toBe(2**(2+a%4));if(s===5&&t===5)expect(Number(q.answer)).toBe((2+a%19)*(2+b%19));
 if(s===6&&t===1)expect(equivalentMonomials(q.answer,`1/${4+2*(a%10)}`)).toBe(true);if(s===6&&t===2){const red=1+a%12,blue=1+b%12;expect(equivalentMonomials(q.answer,`${red}/${red+blue}`)).toBe(true);q.options.filter(o=>o!==q.answer).forEach(o=>expect(equivalentMonomials(o,q.answer)).toBe(false));}if(s===6&&t===3)expect(equivalentMonomials(q.answer,'1/2')).toBe(true);if(s===6&&t===5)expect(equivalentMonomials(q.answer,`${9-a%9}/10`)).toBe(true);
 if(s===7&&[1,2].includes(t))expect(equivalentMonomials(q.answer,t===1?'3/5':'3/10')).toBe(true);if(s===8&&[1,3].includes(t))expect(equivalentMonomials(q.answer,'1/4')).toBe(true);if(s===8&&t===2)expect(equivalentMonomials(q.answer,`1/${(4+2*(a%10))**2}`)).toBe(true);if(s===8&&t===5)expect(equivalentMonomials(q.answer,`1/${(2+a%15)*(2+b%15)}`)).toBe(true);if(s===10&&t===1)expect(equivalentMonomials(q.answer,`2/${6+2*(a%10)}`)).toBe(true);
 if(s===7&&t===3)expect(Number(q.answer)).toBe(1+a%40);if(s===7&&t===5)expect(q.answer).toBe('მეტია');if(s===9&&[1,3].includes(t))expect(q.answer).toBe('B');if(s===9&&t===5)expect(Number(q.answer)).toBe(1+b%30);if(s===10&&t===2)expect(Number(q.answer)).toBe(6+a%40);if(s===10&&t===3)expect(Number(q.answer)).toBe((2+a%12)*(2+b%12)*(2+a%8));if(s===10&&t===5){expect(Number(q.answer)).toBe(5*(1+a%19));expect(submit(`${q.answer}%`)).toBe(true);expect(submit(`${Number(q.answer)+1}%`)).toBe(false);}
 const spec=q.interaction;if(spec?.kind==='statistics-data'){const parts=q.answer.split('|');for(let i=0;i<parts.length;i++){const bad=parts.slice();bad[i]=i===parts.length-1?(spec.mode==='range'?'99':'A'):'0,0';expect(submit(bad.join('|'))).toBe(false);}const reversed=parts.slice();spec.datasets.forEach((data,i)=>reversed[i]=[...data].reverse().join(','));expect(submit(reversed.join('|'))).toBe(true);}
 if(spec?.kind==='frequency-builder'){const p=q.answer.split('|');for(let i=0;i<p.length;i++){const bad=p.slice();bad[i]=String(Number(bad[i])+1);expect(submit(bad.join('|'))).toBe(false);}}
 if(spec?.kind==='statistics-plot'){const [pts,ans]=q.answer.split('|');expect(submit(`0,0;1,1;2,2;3,3|${ans}`)).toBe(false);expect(submit(`${pts}|incorrect`)).toBe(false);expect(submit(`${pts!.split(';').reverse().join(';')}|${ans}`)).toBe(true);}
 if(spec?.kind==='sample-builder'){expect(submit(`spin|წითელი|4`)).toBe(false);expect(submit(`spin|${spec.labels.join(',')}|3`)).toBe(false);}
 if(spec?.kind==='probability-bag'){const p=q.answer.split('|');expect(submit(`0|${p[1]}|${p[2]}|${p[3]}`)).toBe(false);expect(submit(`${p[0]}|${p[1]}|${p[2]}|999`)).toBe(false);}
 if(spec?.kind==='dice-experiment'){expect(spec.rolls).toHaveLength(100);expect(spec.rolls.every(n=>n>=1&&n<=6)).toBe(true);expect(q.answer).toBe(`run|${spec.rolls.filter(n=>n===6).length}/100`);expect(submit('run|999')).toBe(false);expect(submit(`notrun|${q.answer.split('|')[1]}`)).toBe(false);}
 if(spec?.kind==='probability-tree'){expect(submit('HH,TH|1/2')).toBe(false);expect(submit('HT,TH|1/4')).toBe(false);expect(submit('TH,HT|0.5')).toBe(true);}
 if(s===6&&t===3){expect(submit('0.5')).toBe(true);expect(submit('2/4')).toBe(true);expect(submit('0.6')).toBe(false);}
 }});
 it('completes perfect and mistake-recovery sessions without displayed repeats',()=>{for(const mistakes of [0,5]){const r=ref(s);let state=startSession(r,generateBatch(r,8,{seed:s+mistakes}));const seen=new Set<string>();for(let i=0;i<35+mistakes;i++){const q=state.questions[state.queue[0]];expect(q,`${s}/${i}`).toBeTruthy();const key=shownKey(q);expect(seen.has(key),`${s}/${i}`).toBe(false);seen.add(key);const result=submitAnswer(state,i<mistakes?'invalid':q.answer)!;expect(result.result.correct,`${s}/${i}/${q.id}`).toBe(i>=mistakes);state=result.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(r,4,{avoid:refillAvoid(state),seed:65000+s*1000+i+mistakes}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35+mistakes);}});
});
