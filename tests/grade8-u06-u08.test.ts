import {describe,it,expect} from 'vitest';
import {G8_U06_TEMPLATES} from '../src/practice/templates/g8-u06-linear-equations';
import {G8_U07_TEMPLATES} from '../src/practice/templates/g8-u07-inequalities';
import {G8_U08_TEMPLATES} from '../src/practice/templates/g8-u08-ratios';
import {equivalentRatio,equivalentSolutionSet} from '../src/practice/solution-sets';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {shownKey} from '../src/practice/identity';
import {startSession,submitAnswer,advance} from '../src/practice/session';
import {refillAvoid} from '../src/practice/refill';
import type {Vars} from '../src/practice/templates/types';
const ref=(u:6|7|8,s:number)=>({grade:8 as const,topicId:['g8-linear-equations','g8-inequalities','g8-ratios-proportions-percentages'][u-6],subtopicId:`u0${u}-${String(s).padStart(2,'0')}`});
const val=(v:Vars,k:string)=>Number(v[k]);
const bool=(v:boolean)=>v?'ჭეშმარიტია':'მცდარია';
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const reduced=(a:number,b:number)=>{const g=gcd(a,b);return `${a/g}:${b/g}`;};
const check=(u:6|7|8,q:ReturnType<typeof generateFromTemplate>,value:string)=>submitAnswer(startSession(ref(u,Number(q.subtopicId.slice(-2))),[q]),value)!.result.correct;
// Independent formula tables are separate from the question-bank definitions.
function oracle(u:6|7|8,s:number,t:number,v:Vars):string {
 const a=val(v,'a'),b=val(v,'b'),c=val(v,'c'),d=val(v,'d');
 let out:(string|number)[]=[];
 if(u===6)switch(s){
  case 1:out=[a,bool(d%2===0),a,`${c}x − ${b} = ${b+c}`,a];break;
  case 2:out=[a,a+b,a+b,a+b,a];break;
  case 3:out=[a,a*c,-a,a,a];break;
  case 4:out=[a,a,a,-a,bool(d%2===0)];break;
  case 5:out=[a,a+b,a,-a-b,a];break;
  case 6:out=[a,a,a,a,a];break;
  case 7:out=[a*c,c*(a+b)-b,a*c,(a+b)*c,4*a];break;
  case 8:out=[a/10,a/10,a,a/10,a/10];break;
  case 9:out=[a,a,a+b,a,a];break;
  case 10:out=[a,a,a,bool(false),a];break;
 }
 if(u===7)switch(s){
  case 1:out=['<','<',bool(true),a+1,a-1];break;
  case 2:out=[`x>${a}`,`x<=${a+b}`,`x ≥ ${a+b}`,a,a+b+1];break;
  case 3:out=[`x>${a}`,`x<=${a*c}`,`x<-${a}`,`x ≥ ${-a}`,bool(true)];break;
  case 4:out=[`x>${a}`,`x ≤ ${a}`,a,`x<-${a}`,a-1];break;
  case 5:out=[`x>${a}`,`x ≤ ${a+b}`,a,`x<=${-a-b}`,bool(true)];break;
  case 6:out=[`x>${a}`,`x ≤ ${a}`,a,`x>${a}`,a+1];break;
  case 7:out=[bool(true),`x ≤ ${a}`,'>',-a-1,`[${a},inf)`];break;
  case 8:out=[`${a}<x<${a+b}`,a,-a+1,`(${a},${a+b}]`,bool(true)];break;
  case 9:out=[a,`a>=${a}`,`${b} + ${c}x ≤ ${b+c*a}`,10*a,a];break;
  case 10:out=[`x<=${a}`,`x > ${-a}`,a,bool(false),`${a}<=x<=${a+b}`];break;
 }
 if(u===8)switch(s){
  case 1:out=[`${a}:${b}`,reduced(a,b),`${2*a}:${2*b}`,a*c,reduced(a,a+b)];break;
  case 2:out=[b*c,`${a*c}:${b*c}`,a*c,bool(d%2===0),b*c];break;
  case 3:out=[a,a,a,`3 კგ ${3*a} ლარად`,a];break;
  case 4:out=[a*c,b*c,b*c,bool(true),a*b];break;
  case 5:out=[a*b,a*b,a,a*c,bool(true)];break;
  case 6:out=[a,a,a,bool(true),a];break;
  case 7:out=[a/100,2*a,reduced((a-1)%[2,4,5,10][b%4]+1,[2,4,5,10][b%4]).replace(':','/'),100,`${2*a}%`];break;
  case 8:out=[a*c/2,a*c/2,a*c/2,a*b/2,a];break;
  case 9:out=[25*a,a*(100-b),9*a,12*a,30*a];break;
  case 10:out=[a*c,a*(b%19+1),a*b,10*c,3*a/2];break;
 }
 if(out.length!==5)throw Error(`missing oracle ${u}/${s}`);return String(out[t-1]);
}
describe('Grade 8 U06–U08',()=>{
 it('registers 50 independently verified templates per unit with randomized unique choices',()=>{
  for(const u of [6,7,8] as const){const bank=({6:G8_U06_TEMPLATES,7:G8_U07_TEMPLATES,8:G8_U08_TEMPLATES})[u];expect(bank).toHaveLength(50);
   for(let s=1;s<=10;s++){expect(TEMPLATE_REGISTRY.forSubtopic(ref(u,s))).toHaveLength(5);
    for(let t=1;t<=5;t++){
     const tpl=bank.find(q=>q.id===`g8-u0${u}-${String(s).padStart(2,'0')}-q${t}`)!;const seen=new Set<string>(),positions=new Set<number>();
     for(let seed=1;seed<=100;seed++){
      const q=generateFromTemplate(tpl,{seed}),want=oracle(u,s,t,q.vars);seen.add(shownKey(q));
      expect(q.explanation.length,tpl.id).toBeGreaterThan(5);expect(regenerateFromId(q.id)).toEqual(q);
      if(q.answerMode==='inequality')expect(equivalentSolutionSet(q.answer,want,q.inequalityVariable),`${tpl.id}: ${q.answer} vs ${want}`).toBe(true);
      else if(q.answerMode==='ratio')expect(equivalentRatio(q.answer,want,q.ratioSimplified),`${tpl.id}: ${q.answer} vs ${want}`).toBe(true);
      else expect(q.answer,`${tpl.id} seed ${seed}`).toBe(want);
      expect(check(u,q,q.answer),`${tpl.id} seed ${seed} ${q.answer}`).toBe(true);
      if(q.answerMode==='choice'){expect(new Set(q.options).size,tpl.id).toBe(q.options.length);expect(q.options).toContain(q.answer);positions.add(q.options.indexOf(q.answer));}
     }
     expect(seen.size,tpl.id).toBeGreaterThan(1);if(tpl.options)expect(positions.size,tpl.id).toBeGreaterThan(1);
    }
   }
  }
 });
 it('compares inequalities and intervals with exact endpoints and correct open/closed bounds',()=>{
  for(const [a,b] of [['x>3','3<x'],['x≥4','[4,∞)'],['-2<x<=5','5>=x>-2'],['2<x<7','(2,7)'],['x<=0.5','x<=1/2']])expect(equivalentSolutionSet(a,b),a).toBe(true);
  for(const [a,b] of [['x>3','x>=3'],['x≤4','x<4'],['[4,∞]','x>=4'],['x>4','a>4'],['x/0>4','x>4'],['(2,7]','2<x<7'],['2<x<2','2<x<7']])expect(equivalentSolutionSet(a,b),a).toBe(false);
  expect(equivalentSolutionSet('x>=4','[4,inf)','x',true)).toBe(false);
  expect(equivalentSolutionSet('[4,inf)','x>=4','x',true)).toBe(true);
  expect(equivalentSolutionSet('12<=a','a>=12','a')).toBe(true);
 });
 it('accepts exact fractional solutions where a problem permits them',()=>{
  const q=generateFromTemplate(G8_U06_TEMPLATES.find(t=>t.id==='g8-u06-08-q1')!,{seed:27});
  expect(check(6,q,`${q.vars.a}/10`)).toBe(true);expect(check(6,q,'1/0')).toBe(false);
  const pct=generateFromTemplate(G8_U08_TEMPLATES.find(t=>t.id==='g8-u08-07-q1')!,{seed:27});
  expect(check(8,pct,`${pct.vars.a}/100`)).toBe(false);
 });
 it('checks proportional ratios exactly and enforces simplest form when requested',()=>{
  expect(equivalentRatio('6:4','3:2')).toBe(true);expect(equivalentRatio('3/2','6:4',true)).toBe(true);
  expect(equivalentRatio('6:4','3:2',true)).toBe(false);expect(equivalentRatio('3:0','3:2')).toBe(false);expect(equivalentRatio('3:4','3:2')).toBe(false);
 });
 it('can reproduce representative supplied examples',()=>{
  const cases: Array<[6|7|8,number,number,Vars,string]> = [
   [6,1,1,{a:5,b:4},'5'],[6,5,3,{a:6,b:1,c:4},'6'],[6,7,3,{a:4,c:5},'20'],[6,8,1,{a:45,b:25},'4.5'],[6,9,4,{a:5,b:3},'5'],[6,10,1,{a:6,b:2,c:4,d:3},'6'],
   [7,3,3,{a:4,c:2},'x < -4'],[7,5,4,{a:3,b:4,c:2},'x ≤ -7'],[7,7,5,{a:4},'[4,∞)'],[7,8,4,{a:1,b:5},'(1,6]'],[7,10,3,{a:7,b:4,c:2},'7'],
   [8,1,2,{a:2,b:3,c:6},'2:3'],[8,1,4,{a:3,c:5},'15'],[8,6,1,{a:6,c:4},'6'],[8,7,3,{a:1,b:1},'1/4'],[8,8,1,{a:15,c:4},'30'],[8,9,2,{a:2,b:15},'170'],[8,10,2,{a:2,b:6},'14'],[8,10,5,{a:4,c:3},'6'],
  ];
  for(const [u,s,t,v,want] of cases){const bank=({6:G8_U06_TEMPLATES,7:G8_U07_TEMPLATES,8:G8_U08_TEMPLATES})[u];const tpl=bank.find(q=>q.id===`g8-u0${u}-${String(s).padStart(2,'0')}-q${t}`)!;for(const [k,value] of Object.entries(v)){const spec=tpl.variables[k];if(spec?.kind==='int'){expect(Number(value)).toBeGreaterThanOrEqual(Number(spec.min));expect(Number(value)).toBeLessThanOrEqual(Number(spec.max));}}expect(String(tpl.answer(v,{})),tpl.id).toBe(want);}
 });
 it('fills and completes a perfect run without duplicate questions in every subtopic',()=>{
  for(const u of [6,7,8] as const)for(let s=1;s<=10;s++){
   const r=ref(u,s),batch=generateBatch(r,35,{seed:2026});expect(batch,`${u}/${s}`).toHaveLength(35);expect(new Set(batch.map(shownKey)).size,`${u}/${s}`).toBe(35);
   let state=startSession(r,generateBatch(r,8,{seed:s}));const seen=new Set<string>();
   for(let i=0;i<35;i++){const q=state.questions[state.queue[0]],key=shownKey(q);expect(seen.has(key),`${u}/${s}/${i}`).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;const refill=state.queue.length<=3?generateBatch(r,4,{avoid:refillAvoid(state),seed:u*10000+s*1000+i}):[];state=advance(state,refill);}
   expect(state.completed,`${u}/${s}`).toBe(true);expect(seen.size).toBe(35);
  }
 });
});
