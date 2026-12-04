import {defineTemplate,type QuestionTemplate,type Vars} from './types';
import type {InteractionSpec} from '../interactions/types';
import type {Picture} from '../pictures/types';
import {planeItems,planeSize} from '../pictures/draw';
import {graphLine} from '../graph-lines';
export const n=(v:Vars,k:string)=>Number(v[k]);
export const xy=(x:number,y:number)=>`(${x}, ${y})`;
export const coord=(x:number,y:number)=>`${x},${y}`;
export const variables={a:{kind:'int' as const,min:1,max:8},b:{kind:'int' as const,min:1,max:8},m:{kind:'int' as const,min:2,max:5},x:{kind:'int' as const,min:1,max:6}};
type Spec={type:string;rule:string;hint:string;prompt:(v:Vars)=>string;answer:(v:Vars)=>string|number;explain:(v:Vars)=>string;options?:(v:Vars)=>Array<string|number>;interaction?:(v:Vars)=>InteractionSpec;format?:QuestionTemplate['format'];pictures?:(v:Vars)=>Picture[]};
export function make(u:10|11,s:number,t:number,o:Spec):QuestionTemplate{
 const topic=u===10?'g8-linear-coordinate-geometry':'g8-linear-systems',unit=`U${u}`,subtopic=`u${u}-${String(s).padStart(2,'0')}`;
 return defineTemplate({id:`G8_${unit}_${String(s).padStart(2,'0')}_T${t}`,grade:8,topicId:topic,unitId:topic,subtopicId:subtopic,unit,subtopic:`${unit}.${s}`,questionType:t,interactionType:o.type,validationRule:o.rule,parameters:variables,correctAnswer:o.answer,variables:{...variables,p:{kind:'choice',values:v=>[o.prompt(v)]}},prompt:'{p}',answer:o.answer,explanation:({vars})=>o.explain(vars),hint:o.hint,difficulty:2,numericFraction:o.format?.entry===true,
 ...(o.options?{options:o.options,optionCount:4}:{}),...(o.interaction?{interaction:o.interaction}:{}),...(o.format?{format:o.format}:{}),...(o.pictures?{pictures:o.pictures}:{})});
}
export function plane(points:Array<[number,number]> = [],segments:Array<[[number,number],[number,number]]>=[]):InteractionSpec {return {kind:'plane',xmin:-8,xmax:8,ymin:-7,ymax:14,cell:24,points:points.map(([x,y],i)=>({x,y,label:String.fromCharCode(65+i)})),segments};}
export function picture(points:Array<[number,number]>,segments:Array<[[number,number],[number,number]]>=[]):Picture[]{const box={xmin:-8,xmax:8,ymin:-7,ymax:14,cell:24},size=planeSize(box);return [{kind:'diagram',width:size.w+18,height:size.h+6,alt:`საკოორდინატო სიბრტყე: ${points.map(([x,y])=>xy(x,y)).join(', ')}`,items:planeItems({...box,points:points.map(([x,y],i)=>({x,y,label:String.fromCharCode(65+i)})),segments})}];}
export function fields(...args:Array<[string,'number'|'equation']>):InteractionSpec{return {kind:'math-fields',fields:args.map(([label,type])=>({label,type}))};}
export function shift(v:Vars,values:string[]){const k=n(v,'a')%values.length;return values.map((_,i)=>values[(i+k)%values.length]!);}
export function matching(v:Vars,left:string[],right:string[]):{spec:InteractionSpec;answer:string}{const k=n(v,'a')%right.length;return {spec:{kind:'bins',items:left.map(label=>({label})),bins:shift(v,right)},answer:left.map((_,i)=>(i-k+right.length)%right.length).join(',')};}
export function nums(answer:number):number[]{return [answer,answer+1,answer+2,answer-1];}

/** Display a solution in student-facing form rather than the wire encoding. */
export function describeAnswer(answer:string|number,spec?:InteractionSpec):string {
 const text=String(answer);if(!spec)return text;const parts=text.split('|');
 switch(spec.kind){
  case 'bins':return text.split(',').map((n,i)=>`${spec.items[i]?.label} → ${spec.bins[Number(n)]}`).join('; ');
  case 'plane':return `${spec.lineAnswer?'წერტილების ერთი მაგალითი: ':''}${text.split(';').map(p=>`(${p.replace(',', '; ')})`).join(', ')}`;
  case 'label-plane':return parts.map((p,i)=>`${spec.labels[i]}: (${p.replace(',', '; ')})`).join('; ');
  case 'plot-distance':return `ბოლოები: ${parts[0]?.split(';').map(p=>`(${p.replace(',', '; ')})`).join(', ')}; მანძილი ${parts[1]}`;
  case 'plot-then-point':return `შუაწერტილი: (${parts[1]?.replace(',', '; ')})`;
  case 'plot-judgment':return `${parts[0]?.split(';').map(p=>`(${p.replace(',', '; ')})`).join(', ')}; ${parts[1]==='yes'?'კი':'არა'}`;
  case 'linear-slider':return spec.interceptNotEqual!==undefined?`m = ${spec.targetSlope}; b ≠ ${spec.interceptNotEqual}`:`m = ${spec.targetSlope}; b = ${spec.targetIntercept}`;
  case 'function-table':return parts.join(', ');
  case 'slope-triangle':return `წვერო (${parts[0]?.replace(',', '; ')}); აწევა ${parts[1]}, გარბენი ${parts[2]}, დახრილობა ${parts[3]}`;
  case 'system-solver':return `${spec.labels[0]} = ${parts[0]}, ${spec.labels[1]} = ${parts[1]}`;
  case 'equation-system':return parts.join('; ');
  case 'graph-system':return `გადაკვეთა: (${spec.intersection.join('; ')})`;
  case 'balance-system':return `${spec.operations.find(o=>o.value===parts[0])?.label}; ${parts[1]}; x = ${parts[2]}, y = ${parts[3]}`;
  case 'math-fields':return spec.fields.map((f,i)=>`${f.label}: ${f.type==='choice'?f.options?.find(o=>o.value===parts[i])?.label:parts[i]}`).join('; ');
  case 'order-cards':return `${parts[0]?.split(',').map(i=>spec.items[Number(i)]).join(' → ')}${spec.finalPair?`; x = ${parts[1]}, y = ${parts[2]}`:''}`;
  default:return text;
 }
}

/** Full visible line, instead of a short segment that might stop before the intersection. */
export function fullLine(m:number,b:number):[[number,number],[number,number]] {return graphLine(m,b,{xmin:-8,xmax:8,ymin:-7,ymax:14});}
/** Human-readable validation contract for each structured widget. */
export function validationFor(spec:InteractionSpec):string {
 switch(spec.kind){
  case 'plane':return spec.lineAnswer?'two distinct in-bounds points satisfy the target line':'exact set of grid coordinates';
  case 'label-plane':return 'each label is placed at its corresponding coordinate';
  case 'plot-distance':return 'both endpoints and the numerical distance are correct';
  case 'plot-then-point':return 'both endpoints and the midpoint are correct';
  case 'plot-judgment':return 'all points and the classification are correct';
  case 'slope-triangle':return 'triangle corner, rise, run, and slope are correct';
  case 'graph-system':return 'two distinct points on each target line and the intersection satisfy the system';
  case 'linear-slider':return spec.interceptNotEqual!==undefined?'correct slope and intercept different from the reference':'slope and intercept match the target';
  case 'math-fields':return 'all fields match: numerical equivalence, algebraic equation equivalence, or exact selection';
  case 'equation-system':return 'both equivalent equations match, in either order';
  case 'system-solver':return 'numerical pair satisfies both equations';
  case 'balance-system':return 'operation, equivalent intermediate equation, and both solution values match';
  case 'order-cards':return spec.finalPair?'all steps in order and both solution values match':'all cards in the correct order';
  case 'bins':return 'every item is matched to its correct category';
  case 'function-table':return 'every requested cell matches by numerical equivalence';
  default:return 'interactive answer matches the mathematically correct result';
 }
}
