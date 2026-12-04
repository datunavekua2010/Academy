import {describe,it,expect} from 'vitest';
import {G8_U14_TEMPLATES} from '../src/practice/templates/g8-u14-transformations';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {advance,startSession,submitAnswer} from '../src/practice/session';
import {refillAvoid} from '../src/practice/refill';
import {shownKey} from '../src/practice/identity';
const ref=(s:number)=>({grade:8 as const,topicId:'g8-similarity-transformations',subtopicId:`u14-${String(s).padStart(2,'0')}`});
describe.each([1,2,3,4])('U14.%s similarity',s=>{
 it('checks mathematical ratios, area, scale, and all fields over 100 seeds',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(ref(s))).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U14_TEMPLATES.find(tpl=>tpl.id===`G8_U14_0${s}_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),b=Number(q.vars.b),submit=(v:string)=>submitAnswer(startSession(ref(s),[q]),v)!.result.correct;expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(q.questionType).toBe(t);expect(q.unit).toBe('U14');expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 if(s===1&&t===1)expect(q.answer).toBe(`${2+b%3}|${2+b%3}|yes`);if(s===1&&t===4)expect(q.answer).toBe(String((3+b%8)*(2+a%3)));if(s===1&&t===5){const m=1+a%4;expect(q.answer).toBe(`2|${6*m}|${8*m}|${10*m}`);}
 if(s===2&&t===1)expect(q.answer).toBe(String(2+b%3));if(s===2&&t===2)expect(q.answer).toBe(String((2+a%10)*(1+b%3)));if(s===2&&t===3)expect(q.answer).toBe('1/4');if(s===2&&t===4)expect(q.answer).toBe(String(2+a%3));if(s===2&&t===5)expect(q.answer).toBe(String(2*(1+a%10)));
 if(s===3&&t===1){expect(q.answer).toBe(`2.5|${5*(1+b%8)}`);expect(submit(`5/2|${5*(1+b%8)}`)).toBe(true);}if(s===3&&t===2)expect(q.answer).toBe(String(4*(1+b%6)));if(s===3&&t===5){expect(q.answer).toBe('1.5|1.5|1.5|yes');expect(submit('3/2|1.5|1.5|yes')).toBe(true);}
 if(s===4&&t===1)expect(q.answer).toBe(String((5+a%20)*(2+b%3)));if(s===4&&t===2)expect(q.answer).toBe(String((3+a%20)*(2+b%3)**2));if(s===4&&t===3)expect(q.answer).toBe(String((2+a%5)**2));if(s===4&&t===4)expect(q.answer).toBe('3|9');if(s===4&&t===5)expect(q.answer).toBe(`2|${60*(1+a%4)**2}`);
 if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(4);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 if(q.interaction?.kind==='shape-scale'){const spec=q.interaction,p=q.answer.split('|');expect(Number(p[0])).toBe(spec.target);for(let i=0;i<p.length;i++){const wrong=p.slice();wrong[i]=String(Number(wrong[i])+1);expect(submit(wrong.join('|'))).toBe(false);}if(spec.shape==='triangle'){const [base,height,hypotenuse]=spec.dimensions;expect(base!**2+height!**2).toBe(hypotenuse!**2);}}
 if(q.interaction?.kind==='math-fields'){const p=q.answer.split('|');for(let i=0;i<p.length;i++){const wrong=p.slice();wrong[i]=i===p.length-1&&p[i]==='yes'?'no':String(Number(p[i])+1);expect(submit(wrong.join('|'))).toBe(false);}}
 }});
 it('completes a no-repeat full session',()=>{const r=ref(s);let state=startSession(r,generateBatch(r,8,{seed:s+50}));const seen=new Set<string>();for(let i=0;i<35;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(r,4,{avoid:refillAvoid(state),seed:16500+s*100+i}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35);});
});
