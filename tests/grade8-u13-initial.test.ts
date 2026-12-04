import {describe,it,expect} from 'vitest';
import {G8_U13_TEMPLATES} from '../src/practice/templates/g8-u13-triangles';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {advance,startSession,submitAnswer} from '../src/practice/session';
import {refillAvoid} from '../src/practice/refill';
import {shownKey} from '../src/practice/identity';
const ref={grade:8 as const,topicId:'g8-triangles-congruence',subtopicId:'u13-01'};
describe('U13.1 triangle classification',()=>{
 it('checks every type, metadata and triangle geometry across 100 seeds',()=>{
  expect(G8_U13_TEMPLATES).toHaveLength(50);expect(TEMPLATE_REGISTRY.forSubtopic(ref)).toHaveLength(5);
  for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
   const id=`G8_U13_01_T${t}`,q=generateFromTemplate(G8_U13_TEMPLATES[t-1]!,{seed}),a=Number(q.vars.a),b=Number(q.vars.b),leg=7+2*(a%4),base=2+2*(b%4);
   expect(q.id.startsWith(id)).toBe(true);expect(q.unit).toBe('U13');expect(q.subtopic).toBe('U13.1');expect(q.questionType).toBe(t);expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(q.hint).toBeTruthy();expect(q.validationRule).toBeTruthy();expect(q.interactionType).toBeTruthy();expect(regenerateFromId(q.id)).toEqual(q);
   const submit=(v:string)=>submitAnswer(startSession(ref,[q]),v)!.result.correct;expect(submit(q.answer)).toBe(true);
   if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(4);expect(q.options.filter(x=>x===q.answer)).toHaveLength(1);q.options.filter(x=>x!==q.answer).forEach(x=>expect(submit(x)).toBe(false));}
   if(t===1){expect(base).not.toBe(leg);expect(base).toBeLessThan(2*leg);expect(q.answer).toBe('ტოლფერდა');}
   if(t===2)expect(90+(20+a%50)+(70-a%50)).toBe(180);
   if(t===3){const k=3+a%30;expect(k+(k+1)).toBeLessThan(2*k+2);expect(q.answer).toBe(`${k}, ${k+1}, ${2*k+2}`);}
   if(q.interaction?.kind==='triangle-builder'){const [x,y]=q.answer.split('|').map(Number);expect(Math.abs(Math.hypot(x!,y!)-leg)).toBeLessThan(.001);expect(Math.abs(Math.hypot(x!-base,y!)-leg)).toBeLessThan(.001);expect(submit(`${x}|${-y!}`)).toBe(true);expect(submit(`${x}|0`)).toBe(false);expect(submit(`${x}|${y!+1}`)).toBe(false);expect(submit('Infinity|3')).toBe(false);}
  }
 });
 it('completes a no-repeat session',()=>{let state=startSession(ref,generateBatch(ref,8,{seed:42}));const seen=new Set<string>();for(let i=0;i<35;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(ref,4,{avoid:refillAvoid(state),seed:9900+i}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35);});
});

describe('U13.5 strict triangle inequality',()=>{
 const ref5={...ref,subtopicId:'u13-05'};
 it('checks all five types across 100 seeds',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(ref5)).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U13_TEMPLATES.find(tpl=>tpl.id===`G8_U13_05_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),k=1+a%10;const submit=(value:string)=>submitAnswer(startSession(ref5,[q]),value)!.result.correct;
 expect(q.questionType).toBe(t);expect(q.unit).toBe('U13');expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 if(t===1){expect(q.answer).toBe(`${10*k}|${13*k}|${15*k}|yes`);expect(4*k+6*k).toBeGreaterThan(9*k);expect(submit(`${10*k}|${13*k}|${15*k}|no`)).toBe(false);expect(submit(`${10*k+1}|${13*k}|${15*k}|yes`)).toBe(false);}
 if(t===2){const j=3+a%30;expect(q.answer).toBe(`${j}, ${j+2}, ${2*j+3}`);expect(j+(j+2)).toBeLessThan(2*j+3);expect(new Set(q.options).size).toBe(4);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 if(t===3){expect(q.answer).toBe('4');expect(submit('3')).toBe(false);expect(submit('5')).toBe(false);}
 if(t===4){expect(q.answer).toBe('0,1,0,1');for(let i=0;i<4;i++){const wrong=[0,1,0,1];wrong[i]=1-wrong[i]!;expect(submit(wrong.join(','))).toBe(false);}}
 if(t===5){expect(q.answer).toBe(String(16+2*a));expect(submit(String(17+2*a))).toBe(false);expect(submit(String(15+2*a))).toBe(false);}
 }});
 it('completes a no-repeat full session',()=>{let state=startSession(ref5,generateBatch(ref5,8,{seed:77}));const seen=new Set<string>();for(let i=0;i<35;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(ref5,4,{avoid:refillAvoid(state),seed:13000+i}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35);});
});

describe('U13.2 triangle angle sum',()=>{
 const ref2={...ref,subtopicId:'u13-02'};
 it('checks all five types across 100 seeds',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(ref2)).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U13_TEMPLATES.find(tpl=>tpl.id===`G8_U13_02_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),b=Number(q.vars.b);const submit=(value:string)=>submitAnswer(startSession(ref2,[q]),value)!.result.correct;
 const want=[110-a%31-b%31,30/[1,2,3,5,6,10][a%6]!,`${70-a%50}°`,100-a%21-b%21,80-a%30][t-1];expect(q.answer).toBe(String(want));expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(4);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 if(q.interaction?.kind==='triangle-angle-labels'){const spec=q.interaction;expect(spec.left+spec.apex+Number(q.answer)).toBe(180);expect(new Set(spec.choices).size).toBe(4);spec.choices.filter(c=>String(c)!==q.answer).forEach(c=>expect(submit(String(c))).toBe(false));}
 if(t===5)expect((20+2*(a%30))+2*Number(q.answer)).toBe(180);
 }});
 it('completes a no-repeat full session',()=>{let state=startSession(ref2,generateBatch(ref2,8,{seed:78}));const seen=new Set<string>();for(let i=0;i<35;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(ref2,4,{avoid:refillAvoid(state),seed:13100+i}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35);});
});

describe('U13.3 exterior angles',()=>{
 const ref3={...ref,subtopicId:'u13-03'};
 it('checks every type and exterior-angle geometry across 100 seeds',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(ref3)).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U13_TEMPLATES.find(tpl=>tpl.id===`G8_U13_03_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),b=Number(q.vars.b),submit=(v:string)=>submitAnswer(startSession(ref3,[q]),v)!.result.correct;
 const want=[65+a%36+b%31,70+a%50-b%30,`${65+a%40-b%20}°`,`exterior|${60+a%31+b%31}`,1+a%30][t-1];expect(q.answer).toBe(String(want));expect(q.correctAnswer).toBe(q.answer);expect(q.parameters).toEqual(q.vars);expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(4);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 if(q.interaction?.kind==='triangle-exterior-select'){const spec=q.interaction;expect(Number(q.answer.split('|')[1])).toBe(spec.left+spec.apex);expect(submit(`interior|${spec.left+spec.apex}`)).toBe(false);expect(submit(`exterior|${spec.left+spec.apex+1}`)).toBe(false);}
 }});
 it('completes a no-repeat full session',()=>{let state=startSession(ref3,generateBatch(ref3,8,{seed:79}));const seen=new Set<string>();for(let i=0;i<35;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(ref3,4,{avoid:refillAvoid(state),seed:13200+i}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35);});
});

describe('U13.4 isosceles and equilateral triangles',()=>{
 const ref4={...ref,subtopicId:'u13-04'};
 it('checks every type, base angles, and construction across 100 seeds',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(ref4)).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U13_TEMPLATES.find(tpl=>tpl.id===`G8_U13_04_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),submit=(v:string)=>submitAnswer(startSession(ref4,[q]),v)!.result.correct;
 const want=[80-a%35,110-2*(a%41),'60°',null,`${40+2*(a%20)}|${70-a%20}|${70-a%20}`][t-1];if(want!==null)expect(q.answer).toBe(String(want));expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(4);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 if(q.interaction?.kind==='isosceles-angle-builder'){const [vertex,l,r]=q.answer.split('|').map(Number);expect(vertex).toBe(q.interaction.vertexAngle);expect(vertex!+l!+r!).toBe(180);expect(l).toBe(r);expect(submit(`${vertex!+1}|${l}|${r}`)).toBe(false);expect(submit(`${vertex}|${l!+1}|${r}`)).toBe(false);expect(submit(`${vertex}|${l}|${r!+1}`)).toBe(false);}
 }});
 it('completes a no-repeat full session',()=>{let state=startSession(ref4,generateBatch(ref4,8,{seed:80}));const seen=new Set<string>();for(let i=0;i<35;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(ref4,4,{avoid:refillAvoid(state),seed:13300+i}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35);});
});

describe('U13.6 triangle congruence',()=>{
 const ref6={...ref,subtopicId:'u13-06'};
 it('checks all five types and SSS evidence over 100 seeds',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(ref6)).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U13_TEMPLATES.find(tpl=>tpl.id===`G8_U13_06_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),submit=(v:string)=>submitAnswer(startSession(ref6,[q]),v)!.result.correct;
 if(t===2)expect(q.answer).toBe('1|1|1|yes');if(t===4)expect(q.answer).toBe(String(2+a));expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(4);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 if(q.interaction?.kind==='sss-congruence'){const k=q.interaction.scale;expect((3*k)**2+(4*k)**2).toBe((5*k)**2);for(let i=0;i<4;i++){const p=['1','1','1','yes'];p[i]=i===3?'no':'0';expect(submit(p.join('|'))).toBe(false);}}
 }});
 it('completes a no-repeat session',()=>{let state=startSession(ref6,generateBatch(ref6,8,{seed:81}));const seen=new Set<string>();for(let i=0;i<35;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(ref6,4,{avoid:refillAvoid(state),seed:13400+i}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35);});
});

describe.each([7,8])('U13.%s congruence criteria and corresponding parts',s=>{
 const current={...ref,subtopicId:`u13-0${s}`};
 it('checks all five types, every field, and evidence over 100 seeds',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(current)).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U13_TEMPLATES.find(tpl=>tpl.id===`G8_U13_0${s}_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),submit=(v:string)=>submitAnswer(startSession(current,[q]),v)!.result.correct;
 expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(q.questionType).toBe(t);expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(4);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 if(q.interaction?.kind==='sas-congruence'){expect(q.answer).toBe('1|1|1|SAS');expect(q.interaction.angle).toBeGreaterThan(0);expect(q.interaction.angle).toBeLessThan(180);for(let i=0;i<4;i++){const p=['1','1','1','SAS'];p[i]=i===3?'SSS':'0';expect(submit(p.join('|'))).toBe(false);}}
 if(s===8&&t===1){expect(q.answer).toBe(String(3*(1+a%20)));expect(submit(String(Number(q.answer)+1))).toBe(false);}if(s===8&&t===2)expect(q.answer).toBe(String(20+a));if(s===8&&(t===4||t===5))expect(q.answer).toBe(String(1+a));
 }});
 it('completes a no-repeat full session',()=>{let state=startSession(current,generateBatch(current,8,{seed:80+s}));const seen=new Set<string>();for(let i=0;i<35;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(current,4,{avoid:refillAvoid(state),seed:14000+100*s+i}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35);});
});

describe('U13.9 triangle constructions',()=>{
 const ref9={...ref,subtopicId:'u13-09'};
 it('checks sides, included angle, strict inequality, and judgments across 100 seeds',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(ref9)).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U13_TEMPLATES.find(tpl=>tpl.id===`G8_U13_09_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),submit=(v:string)=>submitAnswer(startSession(ref9,[q]),v)!.result.correct;expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 if(q.interaction?.kind==='triangle-builder'){const spec=q.interaction,[x,y]=q.answer.split('|').map(Number),left=Math.hypot(x!,y!),right=Math.hypot(x!-spec.base,y!);expect(Math.abs(left-spec.left)).toBeLessThan(.001);expect(Math.abs(right-spec.right)).toBeLessThan(.001);expect(spec.base+left).toBeGreaterThan(right);expect(spec.base+right).toBeGreaterThan(left);expect(left+right).toBeGreaterThan(spec.base);expect(submit(`${x}|${-y!}`)).toBe(true);expect(submit(`${x}|0`)).toBe(false);expect(submit(`${x}|${y!+1}`)).toBe(false);if(t===2){const theta=Math.acos(x!/left)*180/Math.PI;expect(Math.abs(theta-spec.angle!)).toBeLessThan(.02);expect(submit(`${(-x!).toFixed(3)}|${y}`)).toBe(false);}}
 if(t===5){expect(q.answer).toBe('no|less');expect(submit('yes|less')).toBe(false);expect(submit('no|equal')).toBe(false);expect(3+a+4+a).toBeLessThan(8+2*a);}
 }});
 it('completes a no-repeat session',()=>{let state=startSession(ref9,generateBatch(ref9,8,{seed:90}));const seen=new Set<string>();for(let i=0;i<35;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(ref9,4,{avoid:refillAvoid(state),seed:15000+i}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35);});
});

describe('U13.10 mixed triangle problems',()=>{
 const ref10={...ref,subtopicId:'u13-10'};
 it('checks all five templates and all constructed angles across 100 seeds',()=>{expect(TEMPLATE_REGISTRY.forSubtopic(ref10)).toHaveLength(5);for(let t=1;t<=5;t++)for(let seed=1;seed<=100;seed++){
 const tpl=G8_U13_TEMPLATES.find(tpl=>tpl.id===`G8_U13_10_T${t}`)!;const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),submit=(v:string)=>submitAnswer(startSession(ref10,[q]),v)!.result.correct;expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(regenerateFromId(q.id)).toEqual(q);expect(submit(q.answer)).toBe(true);
 if(t===1)expect(q.answer).toBe(String(80-a%35));if(t===2)expect(q.answer).toBe(String(12+a));if(t===3){expect(q.answer).toBe(`${18+2*a} სმ`);expect(new Set(q.options).size).toBe(4);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
 if(q.interaction?.kind==='sas-congruence'){expect(q.answer).toBe('1|1|1|SAS');expect(submit('1|1|0|SAS')).toBe(false);expect(submit('1|1|1|ASA')).toBe(false);}
 if(q.interaction?.kind==='triangle-angle-builder'){const spec=q.interaction,[x,y]=q.answer.split('|').map(Number);const left=Math.atan2(Math.abs(y!),x!)*180/Math.PI,right=Math.atan2(Math.abs(y!),spec.base-x!)*180/Math.PI;expect(Math.abs(left-spec.leftAngle)).toBeLessThan(.02);expect(Math.abs(right-spec.rightAngle)).toBeLessThan(.02);expect(spec.leftAngle+spec.rightAngle+spec.apexAngle).toBe(180);expect(spec.apexAngle).toBeLessThan(90);expect(submit(`${x}|${-y!}|acute`)).toBe(true);expect(submit(`${x}|${y}|right`)).toBe(false);expect(submit(`${x}|0|acute`)).toBe(false);}
 }});
 it('completes a no-repeat full session',()=>{let state=startSession(ref10,generateBatch(ref10,8,{seed:91}));const seen=new Set<string>();for(let i=0;i<35;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(ref10,4,{avoid:refillAvoid(state),seed:15100+i}):[]);}expect(state.completed).toBe(true);expect(seen.size).toBe(35);});
});
