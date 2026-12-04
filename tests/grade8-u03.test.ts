import {describe,it,expect} from 'vitest';
import {G8_U03_TEMPLATES} from '../src/practice/templates/g8-u03-roots-scientific';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {shownKey} from '../src/practice/identity';
import {isEquivalentScientific} from '../src/practice/scientific';
import {equivalentMonomials} from '../src/practice/symbolic';
import {startSession,submitAnswer,advance} from '../src/practice/session';
import {refillAvoid} from '../src/practice/refill';
import type {Vars} from '../src/practice/templates/types';
const ref=(n:number)=>({grade:8 as const,topicId:'g8-roots-scientific-notation',subtopicId:`u03-${String(n).padStart(2,'0')}`});
const v=(x:Vars,k:string)=>Number(x[k]);
const eq=(q:ReturnType<typeof generateFromTemplate>,s:string)=>submitAnswer(startSession(ref(Number(q.subtopicId.slice(-2))),[q]),s)!.result.correct;
// Numerical formulas here are deliberately separate from the template answer functions.
function oracle(u:number,t:number,x:Vars):string|null{
 const n=v(x,'n'),k=v(x,'k'),d=v(x,'d'),c=v(x,'c'),e=v(x,'e'),f=v(x,'f'),a=v(x,'a'),b=v(x,'b');
 switch(u){
 case 1:return [String(n*n),String(n*n),String(n),null,String(n)][t-1];
 case 2:return [String(n),String(n*n),String(n),null,'<'][t-1];
 case 3:return [String(n**3),String(n**3),String(n),null,'>'][t-1];
 case 4:return [String(n),String(n**3),String(-n),null,'>'][t-1];
 case 5:return [`${k} და ${k+1}`,String(Number(Math.sqrt(k*k+d).toFixed(1))),String(Math.round(Math.sqrt(n))),String(k*k+1),String(k+1)][t-1];
 case 6:return ['>',null,`√${n+3}`,'<',`√${k*k+1} > ${k}`][t-1];
 case 7:return [`${c/10}*10^${e}`,String(c*10**(e-1)),`${c} × 10${String(e).replace(/[0-9]/g,ch=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)])}`,String(e),`${c/10}*10^-${e}`][t-1];
 case 8:return [String(c*10**(e-2)),`${c}/10^${e+1}`,`${c/10}*10^${e}`,`${c/10}*10^-${e}`,String(-e)][t-1];
 case 9:return [`${a*b}*10^${e+f}`,`${a}*10^${e-f}`,`${a+b}*10^${e}`,`${a-b}*10^${e}`,`${a*b/10}*10^${e+f+1}`][t-1];
 case 10:return [String(n),String(n),`${c}*10^${e}`,String(a*10**(e-f)),String(4*n)][t-1];
 default:throw Error('unknown unit');
 }
}
// Determine independently whether each offered option satisfies its prompt.
function optionFits(u:number,t:number,x:Vars,option:string):boolean {
 const n=v(x,'n'),k=v(x,'k'),d=v(x,'d');
 if(u===1&&t===2) return Number.isInteger(Math.sqrt(Number(option)));
 if(u===2&&t===5) return option==='<' && Math.sqrt(n*n)<n+1;
 if(u===3&&t===5) return option==='>' && n**3>n**3-d;
 if(u===4&&t===5) return option==='>' && Math.cbrt(n**3)>n-1;
 if(u===2&&t===3) return Number(option)**2===n*n && Number(option)>=0;
 if(u===3&&t===2) return Number.isInteger(Math.round(Math.cbrt(Number(option)))) && Math.round(Math.cbrt(Number(option)))**3===Number(option);
 if(u===4&&t===3) return Number(option)**3===-(n**3);
 if(u===5&&t===1) {const m=option.match(/^(\d+) და (\d+)$/);return !!m&&Number(m[1])**2<k*k+d&&Number(m[2])**2>k*k+d&&Number(m[2])===Number(m[1])+1;}
 if(u===5&&t===2) return Math.abs(Number(option)-Math.sqrt(k*k+d))<=0.05;
 if(u===5&&t===5) return Math.abs(Number(option)-Math.sqrt((k+1)**2-1))<Math.abs((Number(option)===k?k+1:k)-Math.sqrt((k+1)**2-1));
 if(u===6&&t===1) return option==='>' && Math.sqrt(n+d)>Math.sqrt(n);
 if(u===6&&t===3) return option===`√${n+3}`;
 if(u===6&&t===4) return option==='<'&&Math.sqrt(k*k-1)<k;
 if(u===6&&t===5){const m=option.match(/^√(\d+) ([<>]) (\d+)$/);return !!m&&(m[2]==='>'?Math.sqrt(Number(m[1]))>Number(m[3]):Math.sqrt(Number(m[1]))<Number(m[3]));}
 if(u===7&&t===3) return isEquivalentScientific(option,`${v(x,'c')}*10^${v(x,'e')}`);
 if(u===8&&t===4) return isEquivalentScientific(option,`${v(x,'c')/10}*10^-${v(x,'e')}`);
 throw Error(`missing independent option oracle ${u}/${t}`);
}
describe('Grade 8 U03',()=>{
 it('registers fifty types and checks independently computed answers on varied draws',()=>{
  expect(G8_U03_TEMPLATES).toHaveLength(50);
  for(let u=1;u<=10;u++){
   expect(TEMPLATE_REGISTRY.forSubtopic(ref(u))).toHaveLength(5);
   for(let t=1;t<=5;t++){
    const tpl=G8_U03_TEMPLATES.find(x=>x.id===`g8-u03-${String(u).padStart(2,'0')}-q${t}`)!;
    const seen=new Set<string>(),positions=new Set<number>();
    for(let seed=1;seed<=80;seed++){
     const q=generateFromTemplate(tpl,{seed}),want=oracle(u,t,q.vars);seen.add(shownKey(q));
     expect(q.explanation.length,tpl.id).toBeGreaterThan(5);expect(regenerateFromId(q.id)).toEqual(q);
     if(want!==null){
      if(q.answerMode==='scientific'||q.answerMode==='symbolic'||u===8&&t===4)expect(equivalentMonomials(q.answer,want),`${tpl.id} ${q.answer} != ${want}`).toBe(true);
      else expect(q.answer,`${tpl.id} seed ${seed}`).toBe(want);
     }
     if(q.interaction?.kind==='bins'){
      const power=u===3||u===4?3:2,rev=u===2||u===4;
      q.interaction.items.forEach((item,i)=>{
       const bin=q.interaction!.kind==='bins'?q.interaction!.bins[i]:'';
       const signed=String(item.label).includes('−')?-1:1;
       const digits=String(item.label).match(/\d+/)?.[0];
       const input=Number(digits)*signed,output=Number(bin);
       expect(rev?output**power:input**power,`${tpl.id} item ${i}`).toBe(rev?input:output);
      });
     }
     if(q.answerMode==='order'){
      const sorted=q.answer.split(',').map(i=>Number(q.orderItems![Number(i)-1].slice(1)));
      expect(sorted).toEqual([...sorted].sort((a,b)=>a-b));
     }
     if(q.answerMode==='choice'){expect(new Set(q.options).size).toBe(q.options.length);expect(q.options).toContain(q.answer);positions.add(q.options.indexOf(q.answer));for(const option of q.options)expect(optionFits(u,t,q.vars,option),`${tpl.id} option ${option}`).toBe(option===q.answer);}
     expect(eq(q,q.answer),`${tpl.id} seed ${seed} answer ${q.answer}`).toBe(true);
    }
    expect(seen.size,tpl.id).toBeGreaterThan(1);if(tpl.options)expect(positions.size,tpl.id).toBeGreaterThan(1);
   }
  }
 });
 it('accepts every integer strictly inside a square-root bound and no others',()=>{
  const t=G8_U03_TEMPLATES.find(t=>t.id==='g8-u03-05-q4')!;
  for(let seed=0;seed<50;seed++){const q=generateFromTemplate(t,{seed}),k=v(q.vars,'k');for(let x=k*k;x<=(k+1)**2;x++)expect(eq(q,String(x))).toBe(x>k*k&&x<(k+1)**2);expect(eq(q,String(k*k+1.5))).toBe(false);}
 });
 it('supports normalized notation in multiple syntaxes but rejects unnormalized and malformed values',()=>{
  for(const s of ['4.5e5','4,5 × 10⁵','4.50*10^(5)','45e4'])expect(isEquivalentScientific(s,'4.5 × 10⁵'),s).toBe(s!=='45e4');
  for(const s of ['0.45e6','450000','4.5e4','4.5*10^5+0','4.5e9999','1/0'])expect(isEquivalentScientific(s,'4.5 × 10⁵'),s).toBe(false);
  expect(isEquivalentScientific('1.2e-5','1.2 × 10⁻⁵')).toBe(true);
 });
 it('allows decimal or exact fractional answers to ordinary notation conversions',()=>{
  const q=generateFromTemplate(G8_U03_TEMPLATES.find(t=>t.id==='g8-u03-08-q2')!,{seed:7});
  expect(eq(q,`${q.vars.c}/10^${Number(q.vars.e)+1}`)).toBe(true);
 });
 it('has a complete 35-question run without repeated displayed questions',()=>{
  for(let u=1;u<=10;u++){
   const r=ref(u),batch=generateBatch(r,35,{seed:2026});expect(batch,`batch ${u}`).toHaveLength(35);expect(new Set(batch.map(shownKey)).size).toBe(35);
   let state=startSession(r,generateBatch(r,8,{seed:u}));const seen=new Set<string>();
   for(let i=0;i<35;i++){
    const q=state.questions[state.queue[0]],key=shownKey(q);expect(seen.has(key),`${u}/${i}`).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;
    const refill=state.queue.length<=3?generateBatch(r,4,{avoid:refillAvoid(state),seed:u*1000+i}):[];state=advance(state,refill);
   }
   expect(state.completed,`unit ${u}`).toBe(true);expect(seen.size).toBe(35);
  }
 });
});
