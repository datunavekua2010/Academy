import {describe,it,expect} from 'vitest';
import {G8_U14_TEMPLATES} from '../src/practice/templates/g8-u14-transformations';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {advance,startSession,submitAnswer} from '../src/practice/session';
import {refillAvoid} from '../src/practice/refill';
import {shownKey} from '../src/practice/identity';
const ref=(s:number)=>({grade:8 as const,topicId:'g8-similarity-transformations',subtopicId:`u14-${String(s).padStart(2,'0')}`});
describe.each([5,6,7,8])('U14.%s transformations',s=>{
 it('validates each template, all mathematical coordinates, options and fields across 100 seeds',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(ref(s))).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U14_TEMPLATES.find(tpl=>tpl.id===`G8_U14_0${s}_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),b=Number(q.vars.b),submit=(v:string)=>submitAnswer(startSession(ref(s),[q]),v)!.result.correct;expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(q.questionType).toBe(t);expect(q.unit).toBe('U14');expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 const x=1+a%4,y=1+b%5,dx=1+a%5,dy=1+b%3;
 if(s===5&&t===1)expect(q.answer).toBe(`${x+dx},${y-dy}`);
 if(s===5&&t===3)expect(q.answer).toBe(`${dx},${dy}|${dx+2},${dy}|${dx+1},${dy+2}`);
 if(s===5&&t===4){expect(q.answer).toBe(`${dx}|${dy}`);expect(submit(`${dx+1}|${dy}`)).toBe(false);expect(submit(`${dx}|${dy+1}`)).toBe(false);}
 if(s===5&&t===5)expect(q.answer).toBe(`${-2-a%3-(1+a%4)},${3+b%4-(1+b%4)}`);
 if(s===6&&t===1)expect(q.answer).toBe(`${1+a%8},${1+b%8}`);
 if(s===6&&t===2)expect(q.answer).toBe(`${1+a%8},${1+b%8}`);
 if(s===6&&t===4){const u=1+a%5,w=1+b%4;expect(q.answer).toBe(`${-u},${w}|${-u-2},${w}|${-u-1},${w+3}`);}
 if(s===7&&t===1)expect(q.answer).toBe(`${-1-b%7},${1+a%7}`);
 if(s===7&&t===2)expect(q.answer).toBe(`${1+a%7},${-1-b%7}`);
 if(s===7&&t===3)expect(q.answer).toBe(`(${-1-b%5}, ${-1-a%5})`);
 if(s===7&&t===4){const u=1+a%4,h=2+b%4;expect(q.answer).toBe(`${-u},0|${-u-1},0|${-u},${-h}`);}
 if(s===8&&t===1)expect(q.answer).toBe(`${2*(1+a%4)},${2*(1+b%4)}`);
 if(s===8&&t===2)expect(q.answer).toBe(`${1+a%5},${1+b%5}`);
 if(s===8&&t===3)expect(q.answer).toBe(`(${3*(1+a%3)}, ${6*(1+b%2)})`);
 if(s===8&&t===4)expect(q.answer).toBe(String(2+a%3));
 if(s===8&&t===5){const u=1+a%2,h=2+b%3;expect(q.answer).toBe(`${2*u},2|${2*(u+2)},2|${2*u},${2*h}`);}
 if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(4);expect(q.options.filter(o=>o===q.answer)).toHaveLength(1);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 if(q.interaction?.kind==='label-plane'){expect(q.interaction.source).toHaveLength(3);const parts=q.answer.split('|');for(let i=0;i<3;i++){const bad=parts.slice();const [px,py]=bad[i]!.split(',').map(Number);bad[i]=`${px!+1},${py}`;expect(submit(bad.join('|'))).toBe(false);}}
 if(q.interaction?.kind==='plane'){const [px,py]=q.answer.split(',').map(Number);expect(submit(`${px!+1},${py}`)).toBe(false);}
 }});
 it('completes a no-repeat full session',()=>{const r=ref(s);let state=startSession(r,generateBatch(r,8,{seed:s}));const seen=new Set<string>();for(let i=0;i<35;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(r,4,{avoid:refillAvoid(state),seed:16000+s*100+i}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35);});
});
