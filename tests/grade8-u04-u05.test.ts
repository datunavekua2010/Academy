import {describe,it,expect} from 'vitest';
import {G8_U04_TEMPLATES} from '../src/practice/templates/g8-u04-polynomials';
import {G8_U05_TEMPLATES} from '../src/practice/templates/g8-u05-identities';
import {equivalentPolynomials} from '../src/practice/polynomial';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {shownKey} from '../src/practice/identity';
import {startSession,submitAnswer,advance} from '../src/practice/session';
import {refillAvoid} from '../src/practice/refill';
import type {Vars} from '../src/practice/templates/types';
const ref=(unit:4|5,n:number)=>({grade:8 as const,topicId:unit===4?'g8-expressions-polynomials':'g8-identities-factorization',subtopicId:`u0${unit}-${String(n).padStart(2,'0')}`});
const V=(v:Vars,k:string)=>Number(v[k]);
const solve=(u:4|5,q:ReturnType<typeof generateFromTemplate>,value:string)=>submitAnswer(startSession(ref(u,Number(q.subtopicId.slice(-2))),[q]),value)!.result.correct;
/** Independent integer evaluator for authored expressions, not the production checker. */
function evaluate(raw:string,x:number,y:number):number {
 const text=raw.replace(/\s/g,'').replace(/−/g,'-').replace(/²/g,'^2').replace(/³/g,'^3');let i=0;
 function atom():number {const ch=text[i];if(ch==='('){i++;const n=sum();if(text[i++]!==')')throw Error('bracket');return n;}if(ch==='x'||ch==='y'){i++;return ch==='x'?x:y;}const m=text.slice(i).match(/^\d+/);if(!m)throw Error(`bad atom ${text} ${i}`);i+=m[0].length;return Number(m[0]);}
 function factor():number {let sign=1;while(text[i]==='+'||text[i]==='-'){if(text[i++]==='-')sign=-sign;}let n=atom();if(text[i]==='^'){i++;const m=text.slice(i).match(/^\d+/);if(!m)throw Error('power');i+=m[0].length;n=n**Number(m[0]);}return sign*n;}
 function product():number {let n=factor();while(i<text.length&&text[i]!==')'&&text[i]!=='+'&&text[i]!=='-'){if(text[i]==='*')i++;n*=factor();}return n;}
 function sum():number {let n=product();while(text[i]==='+'||text[i]==='-'){const s=text[i++]==='+'?1:-1;n+=s*product();}return n;}
 const result=sum();if(i!==text.length)throw Error(`trailing ${text} ${i}`);return result===0?0:result;
}
function numericOracle(u:4|5,s:number,t:number,v:Vars):string {
 const a=V(v,'a'),b=V(v,'b'),c=V(v,'c'),d=V(v,'d');
 if(u===4&&s===1&&t===1)return String(a*c+b);
 if(u===4&&s===1&&t===2)return String(a*c-b*d);
 if(u===4&&s===1&&t===3)return '3';
 if(u===4&&s===1&&t===4)return `${c}x`;
 if(u===4&&s===2&&t===1)return String(a);
 if(u===4&&s===2&&t===2)return String(c);
 if(u===4&&s===2&&t===3)return String(-b);
 if(u===4&&s===2&&t===4)return String(-c);
 if(u===4&&s===2&&t===5)return 'ჭეშმარიტია';
 if(u===4&&s===5&&t===5)return 'ჭეშმარიტია';
 if(u===5&&s===2&&t===5)return String(2*a*b);
 if(u===5&&s===3&&t===4)return String(a*a);
 if(u===5&&s===3&&t===5)return 'მცდარია';
 if(u===5&&s===4&&t===4)return String(-2*a);
 if(u===5&&s===4&&t===5)return 'ჭეშმარიტია';
 if(u===5&&s===5&&t===5)return String(-a*a);
 if(u===5&&s===8&&t===5)return 'კვადრატების სხვაობა';
 throw Error(`missing oracle ${u}/${s}/${t}`);
}
describe('Grade 8 U04 and U05',()=>{
 it('registers 50 templates per unit, five per subtopic, with independently verified keys',()=>{
  for(const u of [4,5] as const){const bank=u===4?G8_U04_TEMPLATES:G8_U05_TEMPLATES;expect(bank).toHaveLength(50);
   for(let s=1;s<=10;s++){expect(TEMPLATE_REGISTRY.forSubtopic(ref(u,s))).toHaveLength(5);
    for(let t=1;t<=5;t++){const tpl=bank.find(q=>q.id===`g8-u0${u}-${String(s).padStart(2,'0')}-q${t}`)!;const seen=new Set<string>(),positions=new Set<number>();
     for(let seed=1;seed<=100;seed++){
      const q=generateFromTemplate(tpl,{seed});seen.add(shownKey(q));expect(q.explanation.length,tpl.id).toBeGreaterThan(5);expect(regenerateFromId(q.id)).toEqual(q);
      if(q.answerMode==='polynomial'||q.answerMode==='factored'){
       const expr=q.prompt.split(': ').at(-1)!.replace(/\.$/,'');
       for(const [x,y] of [[0,0],[1,2],[-1,3],[2,-2],[5,7]])expect(evaluate(q.answer,x,y),`${tpl.id} ${expr} = ${q.answer} at ${x},${y}`).toBe(evaluate(expr,x,y));
      } else {
       expect(q.answer,`${tpl.id} seed ${seed}`).toBe(numericOracle(u,s,t,q.vars));
       if(q.answerMode==='choice'){expect(new Set(q.options).size,tpl.id).toBe(q.options.length);expect(q.options).toContain(q.answer);positions.add(q.options.indexOf(q.answer));}
      }
      expect(solve(u,q,q.answer),`${tpl.id} ${q.answer}`).toBe(true);
     }
     expect(seen.size,tpl.id).toBeGreaterThan(1);if(tpl.options)expect(positions.size,tpl.id).toBeGreaterThan(1);
    }
   }
  }
 });
 it('compares polynomial identities exactly and rejects undefined or invalid expressions',()=>{
  for(const [a,b] of [['4x+3y+2x-y','6x+2y'],['(x+2)(x+3)','x²+5x+6'],['2(x+1)/2','x+1'],['0.5x+1/2','(x+1)/2'],['(x-y)^2','x²-2xy+y²'],['-(x-2)^2','-x²+4x-4']])expect(equivalentPolynomials(a,b),a).toBe(true);
  for(const [a,b] of [['x²+5x+7','x²+5x+6'],['x/x','1'],['1/0','1'],['x^-1','x'],['x^99','x'],['process.exit()','1'],['x^0/0','0'],['1/(x-x)','1']])expect(equivalentPolynomials(a,b),a).toBe(false);
 });
 it('accepts reordered and equivalent products but rejects expanded and fake factorization',()=>{
  const expected='(x+2)(x+3)';for(const input of ['(x+2)(x+3)','(x+3)(x+2)','(2+x)*(3+x)','(x+2)*(x+3)*1'])expect(equivalentPolynomials(input,expected,true),input).toBe(true);
  for(const input of ['x²+5x+6','1*(x²+5x+6)','2*(0.5x²+2.5x+3)','(x+1)(x+4)','(x+2)(x+3)+0'])expect(equivalentPolynomials(input,expected,true),input).toBe(false);
  expect(equivalentPolynomials('(x+2)^2','(x+2)(x+2)',true)).toBe(true);
  expect(equivalentPolynomials('x(x+2)','x²+2x',true)).toBe(true);
 });
 it('draws and plays 35 distinct questions in each subtopic',()=>{
  for(const u of [4,5] as const)for(let s=1;s<=10;s++){
   const r=ref(u,s),batch=generateBatch(r,35,{seed:2026});expect(batch,`${u}/${s}`).toHaveLength(35);expect(new Set(batch.map(shownKey)).size).toBe(35);
   let state=startSession(r,generateBatch(r,8,{seed:s}));const seen=new Set<string>();
   for(let i=0;i<35;i++){const q=state.questions[state.queue[0]],key=shownKey(q);expect(seen.has(key),`${u}/${s}/${i}`).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;const refill=state.queue.length<=3?generateBatch(r,4,{avoid:refillAvoid(state),seed:u*10000+s*1000+i}):[];state=advance(state,refill);}
   expect(state.completed,`${u}/${s}`).toBe(true);expect(seen.size).toBe(35);
  }
 });
 it('supports the requested representative examples',()=>{
  expect(equivalentPolynomials('4x+3y+2x-y','6x+2y')).toBe(true);
  const g=G8_U04_TEMPLATES.find(t=>t.id==='g8-u04-10-q5')!;expect(String(g.answer({a:2,b:1,c:1,d:2},{}))).toBe('6x + 6');
  const f=G8_U05_TEMPLATES.find(t=>t.id==='g8-u05-07-q1')!;expect(equivalentPolynomials(String(f.answer({a:2,b:3},{})),'(x+3)(x+2)',true)).toBe(true);
 });
});
