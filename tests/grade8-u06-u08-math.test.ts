import {expect,it} from 'vitest';
import {G8_U06_TEMPLATES} from '../src/practice/templates/g8-u06-linear-equations';
import {G8_U07_TEMPLATES} from '../src/practice/templates/g8-u07-inequalities';
import {G8_U08_TEMPLATES} from '../src/practice/templates/g8-u08-ratios';
import {generateFromTemplate} from '../src/practice/templates/generate';
/** Separate numeric evaluator for expressions printed in the questions. */
function calc(input:string,x:number):number {
 const s=input.replace(/\s/g,'').replace(/−/g,'-');let i=0;
 function atom():number {if(s[i]==='('){i++;const v=sum();if(s[i++]!==')')throw Error('parenthesis');return v;}if(s[i]==='x'){i++;return x;}const m=s.slice(i).match(/^\d+(?:\.\d+)?/);if(!m)throw Error(`atom ${s} at ${i}`);i+=m[0].length;return Number(m[0]);}
 function factor():number {let sign=1;while(s[i]==='+'||s[i]==='-')if(s[i++]==='-')sign=-sign;return sign*atom();}
 function product():number {let v=factor();while(i<s.length&&s[i]!==')'&&s[i]!=='+'&&s[i]!=='-'){const ch=s[i];if(ch==='*'||ch==='/')i++;const rhs=factor();v=ch==='/'?v/rhs:v*rhs;}return v;}
 function sum():number {let v=product();while(s[i]==='+'||s[i]==='-'){const op=s[i++];v+=(op==='+'?1:-1)*product();}return v;}
 const out=sum();if(i!==s.length)throw Error(`trailing ${s} at ${i}`);return out;
}
function eq(text:string,x:number):boolean {const [left,right]=text.split('=');return Math.abs(calc(left,x)-calc(right,x))<1e-8;}
function inequality(text:string,x:number):boolean {
 const m=text.match(/^(.+?)\s*(≤|≥|<|>)\s*(.+)$/);if(!m)throw Error(`bad inequality ${text}`);const a=calc(m[1],x),b=calc(m[3],x);return m[2]==='<'?a<b:m[2]==='>'?a>b:m[2]==='≤'?a<=b:a>=b;
}
function problem(prompt:string):string {const clean=prompt.replace(/^ამოხსენი(?: უტოლობა)?:\s*/,'');const m=clean.match(/^(.+?)\.(?:\s|$)/);if(!m)throw Error(`missing problem: ${prompt}`);return m[1];}
it('independently substitutes answers into generated equations, including decimal and bracket problems',()=>{
 const selected:Record<number,number[]>={2:[1,2,3,4],3:[1,2,3,4],4:[1,2,3,4],5:[1,2,3,4,5],6:[1,2,3,4,5],7:[1,2,3,4,5],8:[1,2,3,4],10:[1,2,3]};
 for(const [s,ts] of Object.entries(selected))for(const t of ts){const id=`g8-u06-${s.padStart(2,'0')}-q${t}`,tpl=G8_U06_TEMPLATES.find(q=>q.id===id)!;
  for(let seed=1;seed<=200;seed++){const q=generateFromTemplate(tpl,{seed}),e=problem(q.prompt),solution=Number(q.answer);expect(eq(e,solution),`${id} ${e}, x=${solution}`).toBe(true);expect(eq(e,solution+1),`${id} non-unique ${e}`).toBe(false);if(q.answerMode==='choice')for(const opt of q.options)expect(eq(e,Number(opt)),`${id} option ${opt}`).toBe(opt===q.answer);}
 }
});
it('independently checks inequality sign direction and each offered solution set',()=>{
 const selected:Record<number,number[]>={2:[1,2,3],3:[1,2,3,4],4:[1,2,4],5:[1,2,4],6:[1,2,4],10:[1,2]};
 for(const [s,ts] of Object.entries(selected))for(const t of ts){const id=`g8-u07-${s.padStart(2,'0')}-q${t}`,tpl=G8_U07_TEMPLATES.find(q=>q.id===id)!;
  for(let seed=1;seed<=200;seed++){const q=generateFromTemplate(tpl,{seed}),source=problem(q.prompt),m=q.answer.match(/^x\s*(≤|≥|<|>)\s*(-?\d+)$/);expect(m,id).not.toBeNull();const boundary=Number(m![2]);
   for(const candidate of [boundary-1,boundary,boundary+1])expect(inequality(source,candidate),`${id} ${source} at ${candidate}`).toBe(inequality(q.answer,candidate));
   if(q.answerMode==='choice')for(const option of q.options){const same=[boundary-1,boundary,boundary+1].every(x=>inequality(source,x)===inequality(option,x));expect(same,`${id} option ${option}`).toBe(option===q.answer);}
  }
 }
});
it('checks each ratio distractor by cross multiplication and each fraction choice independently',()=>{
 for(const [s,t] of [[1,3],[2,2],[7,3]]){const id=`g8-u08-${String(s).padStart(2,'0')}-q${t}`,tpl=G8_U08_TEMPLATES.find(q=>q.id===id)!;
  for(let seed=1;seed<=200;seed++){const q=generateFromTemplate(tpl,{seed});const a=Number(q.vars.a),b=Number(q.vars.b),d=[2,4,5,10][b%4];
   for(const option of q.options){const m=option.match(/^(\d+)[:/](\d+)$/)!;const left=Number(m[1]),right=Number(m[2]);const correct=s===7?left*d===right*((a-1)%d+1):left*b===right*a;expect(correct,`${id} option ${option}`).toBe(option===q.answer);}
  }
 }
});
it('the taxi budget has exactly one equivalent option, including at the boundary',()=>{
 const tpl=G8_U07_TEMPLATES.find(q=>q.id==='g8-u07-09-q3')!;
 for(let seed=1;seed<=500;seed++){const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a);for(const option of q.options){const same=[0,a-1,a,a+0.1,a+1,a+2].every(x=>inequality(option,x)===inequality(q.answer,x));expect(same,`seed ${seed}, ${option}`).toBe(option===q.answer);}}
});
it('allows fractional percentage results in randomized multiple-choice variants',()=>{
 const tpl=G8_U08_TEMPLATES.find(q=>q.id==='g8-u08-08-q2')!;let found=false;
 for(let seed=1;seed<=100;seed++){const q=generateFromTemplate(tpl,{seed});if(Number(q.answer)%1!==0){found=true;expect(Number(q.answer)).toBe(Number(q.vars.a)*Number(q.vars.c)/2);}}
 expect(found).toBe(true);
});
