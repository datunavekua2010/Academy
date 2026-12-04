import {describe,it,expect} from 'vitest';
import {G8_U02_TEMPLATES} from '../src/practice/templates/g8-u02-exponents';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {equivalentMonomials} from '../src/practice/symbolic';
import {startSession,submitAnswer,advance} from '../src/practice/session';
import {refillAvoid} from '../src/practice/refill';
import type {Vars} from '../src/practice/templates/types';
const ref=(n:number)=>({grade:8 as const,topicId:'g8-exponents',subtopicId:`u02-${String(n).padStart(2,'0')}`});
const val=(v:Vars,k:string)=>Number(v[k]);
const answer=(n:number,q:ReturnType<typeof generateFromTemplate>,value:string)=>submitAnswer(startSession(ref(n),[q]),value)!.result.correct;
const symbolic=(a:string,b:string,nonzero:string[]=[])=>equivalentMonomials(a,b,nonzero);
// Independent numeric/algebraic oracle indexed by subtopic and type.
const expected=(u:number,t:number,v:Vars):string=>{
 const b=val(v,'b'),m=val(v,'m'),n=val(v,'n'),d=val(v,'d'),k=val(v,'k'),a=val(v,'a'),x=String(v.v);
 switch(u){
 case 1:return [String(b**n),`ფუძე ${b}; მაჩვენებელი ${n}`,`${b}^${n}`,String(b**n),String(n)][t-1];
 case 2:return [`${b}^${m+n}`,String(n),String(b**(m+n)),`${b}^${m+n}`,'ჭეშმარიტია'][t-1];
 case 3:return [`${b}^${d}`,String(k),String(b**d),`x^${d}`,'ჭეშმარიტია'][t-1];
 case 4:return [`${b}^${m*n}`,String(m*n),String(b**(m*n)),`x^${m*n}`,'>'][t-1];
 case 5:return [`${a}^${n}*${b}^${n}`,String((a*b)**n),`${v.a}^${n}*${v.b}^${n}`,`${b**n}*x^${n}`,String(n)][t-1];
 case 6:return [`${b*k}^${n}/${b}^${n}`,String(k**n),`a^${n}/b^${n}`,`${a**n}*x^${n}/${b**n}`,String(n)][t-1];
 case 7:return ['1',String(b**n),'1','1','ჭეშმარიტია'][t-1];
 case 8:return [`1/${b**n}`,`1/${b**n}`,`1/${b**d}`,`1/x^${n}`,'<'][t-1];
 case 9:return [`${x}^${m+n}`,`a^${d}`,`x^${m*n+1}`,`a^${m*k}*b^${n*k}`,String(m+n-k)][t-1];
 case 10:return [String(b**(m+n-k)),`a^${m*n-d}`,`${b**n}*x^${m*n}`,'არასწორია',String(val(v,'initial')*2**val(v,'h'))][t-1];
 default:throw Error('subtopic');
 }
};
describe('Grade 8 U02',()=>{
 it('contains five templates in each of ten subtopics',()=>{expect(G8_U02_TEMPLATES).toHaveLength(50);for(let u=1;u<=10;u++)expect(TEMPLATE_REGISTRY.forSubtopic(ref(u))).toHaveLength(5);});
 it('validates generated keys independently over 100 seeds per type and randomizes choice positions',()=>{
  for(let u=1;u<=10;u++)for(let t=1;t<=5;t++){
   const tpl=G8_U02_TEMPLATES.find(q=>q.id===`g8-u02-${String(u).padStart(2,'0')}-q${t}`)!;const positions=new Set<number>(),prompts=new Set<string>();
   for(let seed=1;seed<=100;seed++){
    const q=generateFromTemplate(tpl,{seed}),want=expected(u,t,q.vars);prompts.add(q.prompt);
    expect(q.grade).toBe(8);expect(q.explanation.length,tpl.id).toBeGreaterThan(5);expect(q.prompt).not.toMatch(/\{\w+\}/);expect(regenerateFromId(q.id)).toEqual(q);
    if(q.answerMode==='symbolic'){expect(symbolic(q.answer,want,q.symbolicNonzero),`${tpl.id}: ${q.answer} vs ${want}`).toBe(true);}
    else if(q.answerMode==='number')expect(Number(q.answer),`${tpl.id}`).toBe(Number(want));
    else if(q.answerMode==='choice'){
     const exact=['ჭეშმარიტია','არასწორია','<','>'].includes(want)||u===1&&t===2;
     expect(exact?q.answer===want:symbolic(q.answer,want,['a','b','x']),`${tpl.id}: ${q.answer} vs ${want}`).toBe(true);
     expect(new Set(q.options).size).toBe(q.options.length);expect(q.options).toContain(q.answer);positions.add(q.options.indexOf(q.answer));
     if(!exact) for(const option of q.options.filter(o=>o!==q.answer))expect(symbolic(option,want,['a','b','x']),`${tpl.id}: ambiguous option ${option}`).toBe(false);
    } else throw Error(`unexpected ${q.answerMode}`);
    expect(answer(u,q,q.answer),`${tpl.id} / ${q.prompt}`).toBe(true);
   }
   expect(prompts.size,`${tpl.id} must vary`).toBeGreaterThan(1);if(tpl.options)expect(positions.size,`${tpl.id} shuffle`).toBeGreaterThan(1);
  }
 });
 it('can fill a session without duplicate displayed questions',()=>{for(let n=1;n<=10;n++){const questions=generateBatch(ref(n),35,{seed:2026});expect(questions,`subtopic ${n}`).toHaveLength(35);expect(new Set(questions.map(q=>q.prompt)).size).toBe(35);}});
 it('keeps all questions distinct through an entire perfect practice run',()=>{
  for(let n=1;n<=10;n++){
   const r=ref(n);let state=startSession(r,generateBatch(r,8,{seed:n}));const seen=new Set<string>();
   for(let i=0;i<35;i++){
    const q=state.questions[state.queue[0]];expect(q).toBeTruthy();expect(seen.has(q.prompt),`${r.subtopicId}: ${q.prompt}`).toBe(false);seen.add(q.prompt);
    state=submitAnswer(state,q.answer)!.state;if(state.completed)break;
    const refill=state.queue.length<=3?generateBatch(r,4,{avoid:refillAvoid(state),seed:n*1000+i}):[];
    state=advance(state,refill);
   }
   expect(state.completed,r.subtopicId).toBe(true);expect(seen.size).toBe(35);
  }
 });
 it('can generate the numerical examples supplied for mixed exponent rules',()=>{
  const check=(id:string,vars:Vars,expectedAnswer:string)=>{const tpl=G8_U02_TEMPLATES.find(t=>t.id===id)!;for(const [k,v] of Object.entries(vars)){const spec=tpl.variables[k];if(spec?.kind==='int')expect(Number(v),`${id}/${k}`).toBeGreaterThanOrEqual(Number(spec.min));if(spec?.kind==='int')expect(Number(v),`${id}/${k}`).toBeLessThanOrEqual(Number(spec.max));}const a=String(tpl.answer(vars,{}));expect(equivalentMonomials(a,expectedAnswer,tpl.symbolicNonzero)).toBe(true);};
  check('g8-u02-01-q1',{b:2,n:5},'32');check('g8-u02-06-q1',{b:2,k:3,n:3},'6^3/2^3');check('g8-u02-09-q5',{m:4,n:2,k:3},'3');check('g8-u02-10-q1',{b:2,m:3,n:2,k:4},'2');check('g8-u02-10-q2',{m:2,n:3,d:4},'a^2');check('g8-u02-10-q5',{initial:5,h:4},'80');
 });
 it('compares equivalent monomials exactly without allowing extra undefined points',()=>{
  for(const [a,b,domains] of [['x^3*x^5','x⁸',[]],['(x^2)^3*x','x⁷',[]],['a^3/b^3','(a/b)³',['b']],['x^(-4)','1/x⁴',['x']],['1/8','0.125',[]],['1/4','0,25',[]],['6^3/2^3','27',[]]] as Array<[string,string,string[]]>)expect(symbolic(a,b,domains),a).toBe(true);
  for(const [a,b] of [['x^3*x^4','x^12'],['x/x','1'],['0^0','1'],['1/0','1'],['x^2+1','x^2'],['x^2','x^3'],['process.exit()','1']])expect(symbolic(a,b)).toBe(false);
  expect(symbolic('x/x','1',['x'])).toBe(true);expect(symbolic('(a/b)^3','a^3/b^3',[])).toBe(false);
  expect(equivalentMonomials('2^-3','1/8',[],true)).toBe(false);expect(equivalentMonomials('1/2^3','1/8',[],true)).toBe(true);
 });
 it('rejects negative powers when explicitly asked for a positive-exponent answer',()=>{const q=generateFromTemplate(G8_U02_TEMPLATES.find(t=>t.id==='g8-u02-08-q1')!,{seed:33});expect(q.symbolicPositiveOnly).toBe(true);expect(answer(8,q,`${q.vars.b}^-${q.vars.n}`)).toBe(false);expect(answer(8,q,`1/${q.vars.b}^${q.vars.n}`)).toBe(true);});
});
