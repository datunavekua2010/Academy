import type { SubtopicRef } from '../practice/types';
import { generateQuestion } from '../practice/generator';
import type { OriginalRoutingClue } from './original-exercise-clue';
import { grade1Plan, type Grade1Finding } from './grade1-diagnostic';

/** Reviewed alternative prompts for the same skill as the corresponding authored check. */
type Alternative = {prompt:string;options:readonly string[];answer:string};
const q=(prompt:string,options:readonly string[],answer:string):Alternative=>({prompt,options,answer});
const ALTERNATIVES:Record<string,Record<string,Alternative>>={
 count:{
  'one-to-one':q('რამდენი ვარსკვლავია: ★ ★ ★ ★?', ['3','4','5'],'4'),
  cardinality:q('საგნები დავთვალეთ 1, 2, 3, 4, 5. სულ რამდენია?', ['4','5','6'],'5'),
  next:q('რომელი რიცხვი მოდის 6-ის შემდეგ?', ['5','7','8'],'7'),
  compare:q('რომელია მეტი: 2 საგანი თუ 4 საგანი?', ['2','4','ტოლია'],'4')},
 addition:{
  count:q('რამდენი ვარსკვლავია: ★ ★ ★ ★?', ['3','4','5'],'4'),
  'count-on':q('3-ის შემდეგ კიდევ ორი რიცხვი დავთვალოთ: 4, ...?', ['3','5','6'],'5'),
  join:q('3 ბურთს კიდევ 2 ბურთი შევუერთეთ. რას ვაკეთებთ?', ['ვაერთიანებთ ჯგუფებს','ვაკლებთ ბურთს','არაფერს ვცვლით'],'ვაერთიანებთ ჯგუფებს'),
  sum:q('რამდენია 3 + 2?', ['4','5','6'],'5')},
 subtraction:{
  count:q('რამდენი ვარსკვლავია: ★ ★ ★?', ['2','3','4'],'3'),
  back:q('7-დან ერთი ნაბიჯით უკან რომ დავთვალოთ, რას მივიღებთ?', ['6','7','8'],'6'),
  take:q('5 ვაშლიდან 1 წავიღეთ. რას ვაკეთებთ?', ['ვაკლებთ','ვუმატებთ','ორ ჯგუფს ვაერთიანებთ'],'ვაკლებთ'),
  difference:q('რამდენია 5 − 2?', ['2','3','4'],'3')},
 place:{
  ten:q('რამდენი ერთეული ქმნის ერთ ათეულს?', ['1','10','100'],'10'),
  tens:q('3 ათეული რამდენია?', ['3','13','30'],'30'),
  parts:q('34-ში რამდენი ათეული და რამდენი ერთეულია?', ['3 ათეული და 4 ერთეული','4 ათეული და 3 ერთეული','34 ათეული'],'3 ათეული და 4 ერთეული'),
  compose:q('3 ათეული და 5 ერთეული რამდენია?', ['35','53','8'],'35')},
 shapes:{
  recognize:q('რომელი ფიგურაა სამკუთხედი?', ['▲','●','■'],'▲'),
  triangle:q('სამკუთხედის ▲ კონტურს რომ მივყვეთ, რამდენ სწორ გვერდს დავითვლით?', ['2','3','4'],'3'),
  square:q('კვადრატის ■ კონტურს რომ მივყვეთ, რამდენ სწორ გვერდს დავითვლით?', ['3','4','5'],'4'),
  compare:q('რომელს აქვს ნაკლები გვერდი: სამკუთხედს თუ კვადრატს?', ['სამკუთხედს','კვადრატს','ტოლი რაოდენობა აქვთ'],'სამკუთხედს')},
 patterns:{
  repeat:q('რა მეორდება რიგში: ★ ● ★ ●?', ['★ ●','★ ★','● ●'],'★ ●'),
  continue:q('რა მოდის შემდეგ: ★ ● ★ ● ...?', ['★','●','■'],'★'),
  rule:q('როგორ იცვლება რიგი 4, 5, 6?', ['ყოველ ჯერზე 1 ემატება','ყოველ ჯერზე 1 აკლდება','რიცხვი არ იცვლება'],'ყოველ ჯერზე 1 ემატება'),
  grow:q('რა მოდის შემდეგ: 4, 5, 6, ...?', ['5','7','8'],'7')},
 clock:{
  numbers:q('რომელი რიცხვი მოდის 5-ის შემდეგ?', ['4','6','7'],'6'),
  hands:q('საათზე რომელი ისარი აჩვენებს წუთებს?', ['მოკლე ისარი','გრძელი ისარი','ორივე ყოველთვის ერთსა და იმავეს აჩვენებს'],'გრძელი ისარი'),
  read:q('საათზე მოკლე ისარი 5-ზეა, გრძელი 12-ზე. რომელი საათია?', ['5 საათი','12 საათი','6 საათი'],'5 საათი'),
  later:q('5 საათიდან ერთი საათის შემდეგ რომელი საათი იქნება?', ['4 საათი','6 საათი','7 საათი'],'6 საათი')},
 money:{
  value:q('მონეტაზე წერია 2 თეთრი. რა არის მისი ღირებულება?', ['1 თეთრი','2 თეთრი','5 თეთრი'],'2 თეთრი'),
  total:q('5 თეთრს დავუმატოთ 1 თეთრი. რამდენია სულ?', ['5 თეთრი','6 თეთრი','7 თეთრი'],'6 თეთრი'),
  compare:q('რომელი თანხაა ნაკლები: 2 თეთრი თუ 5 თეთრი?', ['2 თეთრი','5 თეთრი','ტოლია'],'2 თეთრი'),
  enough:q('ნივთი ღირს 8 თეთრი. 5 თეთრი საკმარისია?', ['კი','არა','ვერ განვსაზღვრავთ'],'არა')},
 'equal-parts':{
  two:q('თუ მთლიანი სამ ნაწილად გავყავით, რამდენი ნაწილი მივიღეთ?', ['2','3','4'],'3'),
  equal:q('ორი ტოლი ნაწილი ზომით როგორია?', ['ერთნაირი','ერთი უფრო დიდია','ზომას მნიშვნელობა არა აქვს'],'ერთნაირი'),
  half:q('ერთი ნახევარი მთელის რამდენი ტოლი ნაწილიდან ერთია?', ['ორი ტოლი ნაწილიდან','სამი ტოლი ნაწილიდან','ოთხი ტოლი ნაწილიდან'],'ორი ტოლი ნაწილიდან'),
  share:q('6 ვაშლი ორ ბავშვს თანაბრად გაუნაწილეს. რამდენი შეხვდა თითოეულს?', ['2','3','4'],'3')},
 numbers:{
  count:q('რამდენი ვარსკვლავია: ★ ★ ★ ★?', ['3','4','5'],'4'),
  next:q('რომელი რიცხვი მოდის 6-ის შემდეგ?', ['5','7','8'],'7'),
  previous:q('რომელი რიცხვია 6-ის წინ?', ['5','7','8'],'5'),
  missing:q('რომელი რიცხვი აკლია: 5, __, 7?', ['4','6','8'],'6')},
 compare:{
  count:q('რამდენი ვარსკვლავია: ★ ★ ★ ★?', ['3','4','5'],'4'),
  more:q('რომელია მეტი: 2 თუ 6?', ['2','6','ტოლია'],'6'),
  less:q('რომელია ნაკლები: 2 თუ 6?', ['2','6','ტოლია'],'2'),
  equal:q('შეადარე: 6 და 6.', ['პირველი მეტია','მეორე მეტია','ტოლია'],'ტოლია')},
};

/** Locally curated dependency edges; ordering is instructional, not an official standard. */
const DEPENDENCIES:Record<string,Record<string,readonly string[]>>={
 count:{cardinality:['one-to-one'],compare:['one-to-one','cardinality']},
 addition:{'count-on':['count'],join:['count'],sum:['count','count-on','join']},
 subtraction:{back:['count'],take:['count'],difference:['count','back','take']},
 place:{tens:['ten'],parts:['ten','tens'],compose:['ten','tens','parts']},
 shapes:{triangle:['recognize'],square:['recognize'],compare:['recognize','triangle','square']},
 patterns:{continue:['repeat'],grow:['rule']},
 clock:{read:['hands'],later:['numbers','hands','read']},
 money:{total:['value'],compare:['value'],enough:['value','total','compare']},
 'equal-parts':{equal:['two'],half:['two','equal'],share:['two','equal']},
 numbers:{next:['count'],previous:['count'],missing:['next','previous']},
 compare:{more:['count'],less:['count'],equal:['count']},
};
export const DEFAULT_BUDGET=6;
export type DiagnosticContext={target:SubtopicRef;originalQuestionId:string;originalCorrect:boolean|null;originalSessionId?:string;routingClue?:OriginalRoutingClue};
export type Observation={skill:string;variant:0|1;correct:boolean|null};
export type AdaptiveState={context:DiagnosticContext;observations:Observation[];budget:number;stop?:'student'|'unavailable'};
export type AdaptiveQuestion=Alternative & {skill:string;variant:0|1;label:string;visual?:string};

function planFor(state:AdaptiveState){return grade1Plan(state.context.target);}
export function createAdaptiveState(context:DiagnosticContext,budget=DEFAULT_BUDGET):AdaptiveState|null{
 const plan=grade1Plan(context.target);
 if(!plan || !Number.isInteger(budget) || budget<1 || budget>10 || !validBank(context.target) || !(context.originalCorrect===null || typeof context.originalCorrect==='boolean') || (context.routingClue && !['unknown','group','count-on'].includes(context.routingClue)) || (context.routingClue && context.routingClue!=='unknown' && (plan.id!=='addition' || context.originalCorrect!==false || !/^(g1-u06-2-animals|g1-u06-2-two-colours)~\d+$/.test(context.originalQuestionId)))) return null;
 return {context:{target:{grade:1,topicId:context.target.topicId,subtopicId:context.target.subtopicId},originalQuestionId:context.originalQuestionId.slice(0,120),originalSessionId:(context.originalSessionId??'').slice(0,120),originalCorrect:context.originalCorrect,routingClue:context.routingClue??'unknown'},observations:[],budget};
}
export function validBank(target:SubtopicRef):boolean{
 const plan=grade1Plan(target);if(!plan)return false;
 const alternatives=ALTERNATIVES[plan.id], deps=DEPENDENCIES[plan.id];
 return Boolean(alternatives && deps && plan.questions.every(item=>{
  const a=alternatives[item.id];return a && a.prompt.trim() && a.options.length>=2 && new Set(a.options).size===a.options.length && a.options.filter(x=>x===a.answer).length===1 && (deps[item.id]??[]).every(d=>plan.questions.some(p=>p.id===d));
 }));
}
function observationsFor(state:AdaptiveState,id:string){return state.observations.filter(o=>o.skill===id);}
function preferredVariant(questionId:string,skill:string):0|1 {let h=0;for(const c of `${questionId}:${skill}`)h=(Math.imul(h,31)+c.charCodeAt(0))|0;return (Math.abs(h)%2) as 0|1;}
export function selectAdaptiveCandidate(state:AdaptiveState,skill:string,variant:0|1, generator:typeof generateQuestion=generateQuestion):AdaptiveQuestion|null{
 const plan=planFor(state);const item=plan?.questions.find(q=>q.id===skill);const alternative=plan && ALTERNATIVES[plan.id]?.[skill];if(!item||!alternative)return null;
 const source=variant===0?item:alternative;
 // This reviewed bank template tests one-to-one counting. Avoid it when it is
 // the original exercise; otherwise its seeded visual and answer are regenerated
 // exactly for replay and never sent through scored practice.
 if(variant===0 && (skill==='count'||skill==='one-to-one') && item.ref.grade===1 && item.ref.topicId==='datvla' && item.ref.subtopicId==='sruli-datvla' && !state.context.originalQuestionId.startsWith('g1-u03-1-count-row~')) {
  try {
   let hash=2166136261;for(const c of `${state.context.originalQuestionId}:${plan!.id}:${skill}`)hash=Math.imul(hash^c.charCodeAt(0),16777619);
   const generated=generator(item.ref,hash>>>0,{templateId:'g1-u03-1-count-row'});
   if(generated && generated.templateId==='g1-u03-1-count-row' && generated.answerMode==='choice' && generated.visual && generated.options.length>=2 && new Set(generated.options).size===generated.options.length && generated.options.filter(o=>o===generated.answer).length===1){
    return {skill,variant,label:item.skill,prompt:generated.prompt,visual:generated.visual,options:generated.options,answer:generated.answer};
   }
  } catch { /* Fall back to the authored, validated choice question. */ }
 }
 return {skill,variant,label:item.skill,prompt:source.prompt,options:source.options,answer:source.answer};
}
/** Selects a new skill, or a distinct confirmation after an unexpected error. */
export function nextAdaptiveQuestion(state:AdaptiveState):AdaptiveQuestion|null{
 const plan=planFor(state);if(!plan||!validBank(state.context.target)||state.stop||state.observations.length>=state.budget)return null;
 const deps=DEPENDENCIES[plan.id];
 const unconfirmed=plan.questions.find(q=>{const obs=observationsFor(state,q.id);return obs.length===1&&obs[0].correct===false;});
 if(unconfirmed){
  const unresolved=(deps[unconfirmed.id]??[]).find(id=>observationsFor(state,id).length===0);
  if(unresolved)return selectAdaptiveCandidate(state,unresolved,preferredVariant(state.context.originalQuestionId,unresolved));
  const first=observationsFor(state,unconfirmed.id)[0];return selectAdaptiveCandidate(state,unconfirmed.id,first.variant===0?1:0);
 }
 // Repeated errors have provided enough evidence for a cautious next step.
 if(plan.questions.some(q=>observationsFor(state,q.id).filter(o=>o.correct===false).length>=2))return null;
 // Three independent correct skills with no errors are enough to report uncertainty.
 if(state.observations.filter(o=>o.correct===true).length>=3 && !state.observations.some(o=>o.correct===false))return null;
 const untouched=plan.questions.filter(q=>observationsFor(state,q.id).length===0);
 if(!untouched.length)return null;
 // A previously submitted error starts with the closest reviewed application skill;
 // it is a routing clue, never counted as diagnostic evidence.
 const routed=plan.id==='addition' && state.context.originalCorrect===false
  ? state.context.routingClue==='group'?'join':state.context.routingClue==='count-on'?'count-on':null : null;
 const first = state.observations.length===0 && state.context.originalCorrect===false
  ? untouched.find(q=>q.id===routed) ?? [...untouched].reverse().find(q=>q.ref.topicId===state.context.target.topicId && q.ref.subtopicId===state.context.target.subtopicId) ?? untouched[untouched.length-1]
  : untouched[0];
 return selectAdaptiveCandidate(state,first.id,preferredVariant(state.context.originalQuestionId,first.id));
}
export function answerAdaptive(state:AdaptiveState,choice:string|null):AdaptiveState|null{
 const question=nextAdaptiveQuestion(state);if(!question || (choice!==null&&!question.options.includes(choice)))return null;
 return {...state,observations:[...state.observations,{skill:question.skill,variant:question.variant,correct:choice===null?null:choice===question.answer}]};
}
export function stopAdaptive(state:AdaptiveState):AdaptiveState{return {...state,stop:'student'};}
export function resultAdaptive(state:AdaptiveState,at=new Date().toISOString()):Grade1Finding|null{
 const plan=planFor(state);if(!plan||!Number.isFinite(Date.parse(at)))return null;
 const outcomes=Object.fromEntries(plan.questions.map(q=>{const list=observationsFor(state,q.id);return [q.id,list.some(o=>o.correct===false)?false:list.some(o=>o.correct===true)?true:null];}));
 // Prefer the earliest observed difficulty, even when a later skill has
 // stronger evidence. A single prerequisite error is still only possible.
 const weak=plan.questions.find(q=>observationsFor(state,q.id).some(o=>o.correct===false));
 const repeated=weak && observationsFor(state,weak.id).filter(o=>o.correct===false).length>=2;
 const earliestUnknown=weak && (DEPENDENCIES[plan.id][weak.id]??[]).some(id=>!observationsFor(state,id).some(o=>o.correct===true) || observationsFor(state,id).some(o=>o.correct===false));
 const confidence=repeated&&!earliestUnknown?'likely':weak?'possible':'inconclusive';
 return {version:2,plan:plan.id,at,target:state.context.target,outcomes,skill:weak?.id??'application',confidence, evidence:state.observations,originalQuestionId:state.context.originalQuestionId,originalCorrect:state.context.originalCorrect,originalSessionId:state.context.originalSessionId??'',routingClue:state.context.routingClue??'unknown',budget:state.budget};
}

/** Replays the path instead of accepting invented skill observations or confidence. */
export function validateAdaptiveFinding(f:Grade1Finding):boolean {
 if(f.version!==2 || !Array.isArray(f.evidence) || f.evidence.length>10 || typeof f.originalQuestionId!=='string' || f.originalQuestionId.length>120 || typeof f.originalSessionId!=='string' || f.originalSessionId.length>120 || !(f.originalCorrect===null || typeof f.originalCorrect==='boolean') || typeof f.budget!=='number' || !['group','count-on','unknown'].includes(f.routingClue??'') || (f.routingClue!=='unknown' && (f.plan!=='addition' || f.originalCorrect!==false)))return false;
 let state=createAdaptiveState({target:f.target,originalQuestionId:f.originalQuestionId,originalSessionId:f.originalSessionId,originalCorrect:f.originalCorrect,routingClue:f.routingClue},f.budget);
 if(!state)return false;
 for(const observation of f.evidence){
  if(!observation || !(observation.correct===true || observation.correct===false || observation.correct===null))return false;
  const q=nextAdaptiveQuestion(state);if(!q || q.skill!==observation.skill || q.variant!==observation.variant)return false;
  const choice=observation.correct===null?null:observation.correct?q.answer:q.options.find(o=>o!==q.answer);
  if(choice===undefined)return false;
  const next=answerAdaptive(state,choice);if(!next)return false;state=next;
 }
 const expected=resultAdaptive(state,f.at);if(!expected)return false;
 return f.skill===expected.skill && f.confidence===expected.confidence && Object.keys(expected.outcomes).every(k=>f.outcomes[k]===expected.outcomes[k]);
}
