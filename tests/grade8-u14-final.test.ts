import {describe,it,expect} from 'vitest';
import {G8_U14_TEMPLATES} from '../src/practice/templates/g8-u14-transformations';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {advance,startSession,submitAnswer} from '../src/practice/session';
import {refillAvoid} from '../src/practice/refill';
import {shownKey} from '../src/practice/identity';
const ref=(s:number)=>({grade:8 as const,topicId:'g8-similarity-transformations',subtopicId:`u14-${String(s).padStart(2,'0')}`});
describe.each([9,10])('U14.%s symmetry and sequences',s=>{
 it('checks every template, mathematical axes and ordered steps across 100 seeds',()=>{const r=ref(s);expect(TEMPLATE_REGISTRY.forSubtopic(r)).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U14_TEMPLATES.find(tpl=>tpl.id===`G8_U14_${String(s).padStart(2,'0')}_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),b=Number(q.vars.b),submit=(v:string)=>submitAnswer(startSession(r,[q]),v)!.result.correct;expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(q.questionType).toBe(t);expect(q.unit).toBe('U14');expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 if(s===9&&t===1){['horizontal','vertical','diagonal1','diagonal2'].forEach(v=>expect(submit(v)).toBe(true));expect(submit('horizontal,vertical')).toBe(false);expect(submit('invalid')).toBe(false);}
 if(s===9&&t===3){expect(submit('vertical,horizontal')).toBe(true);expect(submit('horizontal')).toBe(false);expect(submit('horizontal,diagonal1')).toBe(false);expect(submit('horizontal,vertical,diagonal1')).toBe(false);expect(submit('horizontal,horizontal')).toBe(false);}
 if(s===9&&t===5){expect(q.answer).toBe('6');expect(submit('5')).toBe(false);}
 const x=1+a%4,y=1+b%5,dx=1+a%5,dy=1+b%3;
 if(s===10&&t===1)expect(q.answer).toBe(`${x+dx},${y-dy}|${-x-dx},${y-dy}`);
 if(s===10&&t===2)expect(q.answer).toBe(String(12*(1+a%8)*(2+b%3)));
 if(s===10&&t===3)expect(q.answer).toBe(`${-y},${x}|${-y+1+a%3},${x+1+b%3}`);
 if(s===10&&t===4){expect(q.answer).toBe(`3|${108*(1+a%8)}`);expect(submit(`2|${108*(1+a%8)}`)).toBe(false);expect(submit(`3|${108*(1+a%8)+1}`)).toBe(false);}
 if(s===10&&t===5)expect(q.answer).toBe(`${x},${y}|${-y},${x}`);
 if(q.interaction?.kind==='label-plane'){expect(q.interaction.labels).toEqual(['P′','P″']);const parts=q.answer.split('|');for(let i=0;i<2;i++){const wrong=parts.slice();const [px,py]=wrong[i]!.split(',').map(Number);wrong[i]=`${px!+1},${py}`;expect(submit(wrong.join('|'))).toBe(false);}expect(submit(parts.reverse().join('|'))).toBe(false);}
 if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(4);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 }});
 it('completes perfect and mistake-recovery no-repeat sessions',()=>{for(const mistakes of [0,5]){const r=ref(s);let state=startSession(r,generateBatch(r,8,{seed:s+99+mistakes}));const seen=new Set<string>();for(let i=0;i<80;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,i<mistakes?'wrong':q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(r,4,{avoid:refillAvoid(state),seed:18000+s*100+i+mistakes*1000}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBeGreaterThanOrEqual(35);}});
});
