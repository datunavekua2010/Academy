import {equivalentPolynomials} from '../polynomial';
import {defineTemplate,type QuestionTemplate,type VariableSpec,type Vars} from './types';
export const I=(min:number,max:number):VariableSpec=>({kind:'int',min,max});
export const N=(v:Vars,k:string)=>Number(v[k]);
export const vars={a:I(2,15),b:I(2,15),c:I(2,15),d:I(2,15)};
type Expr=(v:Vars)=>string;
type Spec={vars?:Record<string,VariableSpec>;prompt:Expr;answer:(v:Vars)=>string|number;why:(v:Vars,a:string)=>string;kind:'poly'|'factor'|'num'|'choice';options?:(v:Vars)=>Array<string|number>;count?:number};
export function make(unit:4|5,sub:number,type:number,s:Spec):QuestionTemplate {
 const topic=unit===4?'g8-expressions-polynomials':'g8-identities-factorization';
 return defineTemplate({id:`g8-u0${unit}-${String(sub).padStart(2,'0')}-q${type}`,grade:8,topicId:topic,unitId:topic,subtopicId:`u0${unit}-${String(sub).padStart(2,'0')}`,
 variables:{...(s.vars??(unit===4?{a:I(1,12),b:I(1,12),c:I(1,12),d:I(1,12)}:vars)),p:{kind:'choice',values:v=>[s.prompt(v)]}},prompt:'{p}',answer:v=>s.answer(v),explanation:({vars:v,answer:a})=>s.why(v,a),
 ...(s.kind==='poly'?{format:{kind:'text' as const,polynomial:true}}:s.kind==='factor'?{format:{kind:'text' as const,factored:true}}:s.kind==='num'?{format:{entry:true}}:{}),
 ...(s.options?{options:s.options,optionCount:s.count??4}:{}),});
}
/** Format already-combined terms clearly, dropping zero terms and unit coefficients. */
function pretty(input:string):string {
 const terms=input.replace(/−/g,'-').replace(/\s/g,'').replace(/\+-/g,'-').replace(/--/g,'+').match(/[+-]?[^+-]+/g)??[];
 const kept=terms.map(term=>{const sign=term[0]==='-'?'-':'+';let body=term.replace(/^[+-]/,'');if(/^0(?:[a-z](?:[²³])?)*$/i.test(body))return null;body=body.replace(/^1(?=[a-z])/i,'');return {sign,body};}).filter((part):part is {sign:string;body:string}=>part!==null);
 return kept.map((part,i)=>`${i===0?(part.sign==='-'?'−':''):(part.sign==='-'?' − ':' + ')}${part.body}`).join('')||'0';
}
export function algebra(unit:4|5,sub:number,type:number,expr:Expr,answer:Expr,factor=false):QuestionTemplate {
 return make(unit,sub,type,{kind:factor?'factor':'poly',prompt:v=>`${factor?'დაშალე მამრავლებად':'გაამარტივე'}: ${expr(v)}.`,answer:v=>{const result=factor?answer(v):pretty(answer(v));if(!equivalentPolynomials(result,expr(v),factor))throw new Error(`Invalid algebra key U0${unit}.${sub}.${type}`);return result;},why:(v,a)=>`${expr(v)} = ${a}. ${factor?'შეამოწმე მამრავლების გადამრავლებით.':'გახსენი ფრჩხილები და შეკრიბე მსგავსი წევრები.'}`});
}
export function num(unit:4|5,sub:number,type:number,prompt:Expr,answer:(v:Vars)=>number,why:(v:Vars,a:string)=>string):QuestionTemplate{return make(unit,sub,type,{kind:'num',prompt,answer,why});}
export function choice(unit:4|5,sub:number,type:number,prompt:Expr,answer:(v:Vars)=>string|number,options:NonNullable<Spec['options']>,why:(v:Vars,a:string)=>string,count=4):QuestionTemplate{return make(unit,sub,type,{kind:'choice',prompt,answer,options,why,count});}
