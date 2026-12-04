import {describe,it,expect} from 'vitest';
import {G8_U15_TEMPLATES} from '../src/practice/templates/g8-u15-measurement';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {advance,startSession,submitAnswer} from '../src/practice/session';
import {refillAvoid} from '../src/practice/refill';
import {shownKey} from '../src/practice/identity';
const ref=(s:number)=>({grade:8 as const,topicId:'g8-pythagorean-measurement',subtopicId:`u15-${String(s).padStart(2,'0')}`});
const bases=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[9,40,41],[12,35,37]];
describe.each([5,6,7,8,9,10])('U15.%s measurement',s=>{
 it('uses correct formulas and validates all configured dimensions across 100 seeds',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(ref(s))).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U15_TEMPLATES.find(tpl=>tpl.id===`G8_U15_${String(s).padStart(2,'0')}_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),x=Number(q.vars.a),y=Number(q.vars.b),k=1+y%4,[a,b,c]=bases[x%6]!.map(v=>v*k),submit=(v:string)=>submitAnswer(startSession(ref(s),[q]),v)!.result.correct;
 expect(q.unit).toBe('U15');expect(q.questionType).toBe(t);expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(q.hint).toBeTruthy();expect(q.validationRule).toBeTruthy();expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 if(s===5&&[1,2,3,5].includes(t))expect(q.answer).toBe(String(t===1||t===5?a:c));if(s===5&&t===4){const z=1+x%3;expect(q.answer).toBe(`${5*z},0|${5*z},${12*z}|${13*z}`);}
 if(s===6&&t===1)expect(q.answer).toBe(String(2+x%20+(x+2*y)%17));if(s===6&&(t===2||t===3))expect(q.answer).toBe(String(5*(1+x%15)));if(s===6&&t===4){const z=1+x%3;expect(q.answer).toBe(`0,0;${3*z},${4*z}|${5*z}`);}if(s===6&&t===5)expect(q.answer).toBe(String(2+x%20+y%15));
 if(s===7&&t===1)expect(q.answer).toBe(String((4+x%20)*(2+y%12)));if(s===7&&t===2)expect(q.answer).toBe(String((5+x%8+x%7)*(1+y%10)));if(s===7&&t===3)expect(q.answer).toBe(String((6+x%10)*(6+y%10)-(1+x%5)*(1+y%5)));if(s===7&&t===4)expect(q.answer).toBe(`${4+x%8}|${2+y%6}|${2*(6+x%8+y%6)}`);if(s===7&&t===5)expect(q.answer).toBe(String(1+y%15));
 if(s===8&&t===1)expect(q.answer).toBe(`${2*(1+x%12)}pi`);if(s===8&&t===2)expect(q.answer).toBe(`${(3+x%10)**2}π სმ²`);if(s===8&&t===3)expect(q.answer).toBe(String(1+x%20));if(s===8&&t===4)expect(q.answer).toBe(`${1+x%12}|${(1+x%12)**2}π`);
 if(s===9&&t===1)expect(q.answer).toBe(String((2+x%10)*(2+y%8)*(2+x%6)));if(s===9&&t===2)expect(q.answer).toBe(String((2+x%12)**3));if(s===9&&t===3)expect(q.answer).toBe(String(6*(2+x%15)**2));if(s===9&&t===4)expect(q.answer).toBe(`${2+x%8}|${2+y%6}|${1+x%5}|${(2+x%8)*(2+y%6)*(1+x%5)}`);if(s===9&&t===5)expect(q.answer).toBe(String(1+x%7));
 if(s===10&&[1,3].includes(t))expect(q.answer).toBe(String(100*(1+x)));if(s===10&&t===2)expect(q.answer).toBe(String(5000*(1+x)));if(s===10&&t===4)expect(q.answer).toBe(`cm|${1+(x+3*y)%99}`);if(s===10&&t===5)expect(q.answer).toBe(String(2*(6+x%15+y%10)));
 if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(4-(q.options.length===2?2:0));q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 if(s===8&&t===1){expect(submit(q.answer.replace('pi','π'))).toBe(true);expect(submit(q.answer.replace('pi','p'))).toBe(false);expect(submit(`${2*(1+x%12)+1}π`)).toBe(false);}
 if(q.interaction?.kind==='circle-measure'){const [radius,symbol]=q.answer.split('|');expect(submit(`${radius}|${symbol!.replace('π','pi')}`)).toBe(true);expect(submit(`${Number(radius)+1}|${symbol}`)).toBe(false);}
 if(q.interaction?.kind==='route-distance'){const [turn,end,distance]=q.answer.split('|');expect(submit(`0,0|${end}|${distance}`)).toBe(false);expect(submit(`${turn}|0,0|${distance}`)).toBe(false);expect(submit(`${turn}|${end}|${Number(distance)+1}`)).toBe(false);}
 if(q.interaction?.kind==='rectangle-perimeter'||q.interaction?.kind==='prism-builder'){const parts=q.answer.split('|');for(let i=0;i<parts.length;i++){const bad=parts.slice();bad[i]=String(Number(bad[i])+1);expect(submit(bad.join('|'))).toBe(false);}}
 if(q.interaction?.kind==='unit-converter'){expect(submit(`mm|${1+(x+3*y)%99}`)).toBe(false);expect(submit(`cm|${2+(x+3*y)%99}`)).toBe(false);}
 if(q.interaction?.kind==='plot-distance'){const [points,distance]=q.answer.split('|');expect(submit(`0,0;1,1|${distance}`)).toBe(false);expect(submit(`${points}|${Number(distance)+1}`)).toBe(false);}
 }});
 it('finishes perfect and five-mistake sessions with no repeats',()=>{for(const mistakes of [0,5]){const r=ref(s);let state=startSession(r,generateBatch(r,8,{seed:s+mistakes}));const seen=new Set<string>();for(let i=0;i<35+mistakes;i++){const q=state.questions[state.queue[0]];expect(q,`${s}/${i}`).toBeTruthy();const key=shownKey(q);expect(seen.has(key),`${s}/${i}`).toBe(false);seen.add(key);const result=submitAnswer(state,i<mistakes?'invalid':q.answer)!;expect(result.result.correct).toBe(i>=mistakes);state=result.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(r,4,{avoid:refillAvoid(state),seed:35000+s*1000+i+mistakes}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35+mistakes);}});
});
