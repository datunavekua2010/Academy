import {defineTemplate,type QuestionTemplate,type VariableSpec,type Vars} from './types';
export const I=(min:number,max:number):VariableSpec=>({kind:'int',min,max});
export const N=(v:Vars,k:string)=>Number(v[k]);
export const vars={a:I(1,50),b:I(1,25),c:I(2,9),d:I(1,10)};
type Spec={vars?:Record<string,VariableSpec>;prompt:(v:Vars)=>string;answer:(v:Vars)=>number|string;why:(v:Vars,a:string)=>string;kind:'num'|'choice'|'inequality'|'ratio';options?:(v:Vars)=>Array<number|string>;count?:number;simplified?:boolean;variable?:string;intervalOnly?:boolean};
export function make(u:6|7|8,s:number,t:number,o:Spec):QuestionTemplate{
 const topic=u===6?'g8-linear-equations':u===7?'g8-inequalities':'g8-ratios-proportions-percentages';
 return defineTemplate({id:`g8-u0${u}-${String(s).padStart(2,'0')}-q${t}`,grade:8,topicId:topic,unitId:topic,subtopicId:`u0${u}-${String(s).padStart(2,'0')}`,
 numericFraction:o.kind==='num'&&(u===6||(u===8&&s===10&&t===5)),
 variables:{...(o.vars??vars),p:{kind:'choice',values:v=>[o.prompt(v)]}},prompt:'{p}',answer:v=>o.answer(v),explanation:({vars:v,answer:a})=>o.why(v,a),
 ...(o.kind==='num'?{format:{kind:'decimal' as const,decimals:6,entry:true}}:o.kind==='choice'?{format:{kind:'decimal' as const,decimals:6}}:o.kind==='inequality'?{format:{kind:'text' as const,inequality:true},inequalityVariable:o.variable??'x',intervalOnly:o.intervalOnly}:o.kind==='ratio'?{format:{kind:'text' as const,ratio:true},ratioSimplified:o.simplified}:{}),
 ...(o.options?{options:o.options,optionCount:o.count??4}:{}),});
}
export const numeric=(u:6|7|8,s:number,t:number,p:Spec['prompt'],a:Spec['answer'],w:Spec['why'],v?:Spec['vars'])=>make(u,s,t,{prompt:p,answer:a,why:w,kind:'num',vars:v});
export const select=(u:6|7|8,s:number,t:number,p:Spec['prompt'],a:Spec['answer'],o:NonNullable<Spec['options']>,w:Spec['why'],count=4,v?:Spec['vars'])=>make(u,s,t,{prompt:p,answer:a,options:o,why:w,kind:'choice',count,vars:v});
export const ns=(n:number)=>[n,n-1,n+1,n+2];
export const bool=(truth:boolean)=>truth?'ჭეშმარიტია':'მცდარია';
export const bools=()=>['ჭეშმარიტია','მცდარია'];
