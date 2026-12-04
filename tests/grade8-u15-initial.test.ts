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
describe.each([1,2,3,4])('U15.%s Pythagorean theorem',s=>{
 it('checks metadata, numerical results, options and constructed geometry across 100 seeds',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(ref(s))).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U15_TEMPLATES.find(tpl=>tpl.id===`G8_U15_0${s}_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),x=Number(q.vars.a),y=Number(q.vars.b),k=1+y%4,[a,b,c]=bases[x%6]!.map(v=>v*k),submit=(v:string)=>submitAnswer(startSession(ref(s),[q]),v)!.result.correct;
 expect(a!**2+b!**2).toBe(c!**2);expect(q.grade).toBe(8);expect(q.unit).toBe('U15');expect(q.questionType).toBe(t);expect(q.correctAnswer).toBe(q.answer);expect(q.parameters).toEqual(q.vars);expect(q.hint).toBeTruthy();expect(q.explanation).toBeTruthy();expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 if(s===1&&t<=3)expect(q.answer).toBe(String(c));if(s===2&&t<=3)expect(q.answer).toBe(String(b));if(s===3&&t===3)expect(q.answer).toBe(String(c));
 if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(q.options.length);expect(q.options.filter(o=>o===q.answer)).toHaveLength(1);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 if(q.interaction?.kind==='right-triangle-tool'){const spec=q.interaction;if(spec.mode==='legs'){const [x,y,z]=q.answer.split('|');expect(submit(`${y}|${x}|${z}`)).toBe(true);}expect(spec.leg**2+spec.other**2).toBe(spec.hypotenuse**2);const parts=q.answer.split('|');for(let i=0;i<3;i++){const bad=parts.slice();bad[i]=String(Number(bad[i])+1);expect(submit(bad.join('|'))).toBe(false);}}
 if(q.interaction?.kind==='pythagorean-checker'){const spec=q.interaction;expect(spec.sides).toEqual([a,b,c]);expect(submit(`${c}|${a}|${b}|right`)).toBe(true);for(let i=0;i<4;i++){const p=q.answer.split('|');p[i]=i===3?'not-right':String(Number(p[i])+1);expect(submit(p.join('|'))).toBe(false);}}
 }});
 it('completes perfect and five-mistake no-repeat sessions',()=>{for(const mistakes of [0,5]){const r=ref(s);let state=startSession(r,generateBatch(r,8,{seed:s+mistakes}));const seen=new Set<string>();for(let i=0;i<35+mistakes;i++){const q=state.questions[state.queue[0]];expect(q,`${s}/${i}`).toBeTruthy();const key=shownKey(q);expect(seen.has(key),`${s}/${i}`).toBe(false);seen.add(key);const result=submitAnswer(state,i<mistakes?'invalid':q.answer)!;expect(result.result.correct).toBe(i>=mistakes);state=result.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(r,4,{avoid:refillAvoid(state),seed:25000+s*1000+i+mistakes}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35+mistakes);}});
});
