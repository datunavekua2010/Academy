import {describe,expect,it} from 'vitest';
import {GRADE1_PLANS,parseGrade1Finding} from '../src/adaptive/grade1-diagnostic';
import {answerAdaptive,createAdaptiveState,nextAdaptiveQuestion,resultAdaptive,stopAdaptive,validBank,type AdaptiveState} from '../src/adaptive/grade1-adaptive';
const target=GRADE1_PLANS.find(p=>p.id==='addition')!.targets[1];
const init=(correct:boolean|null=null,budget=6)=>createAdaptiveState({target,originalQuestionId:'g1-u06-2-stars~42',originalCorrect:correct},budget)!;
function answer(s:AdaptiveState,correct:boolean|null){const q=nextAdaptiveQuestion(s)!;return answerAdaptive(s,correct===null?null:correct?q.answer:q.options.find(o=>o!==q.answer)!)!;}
describe('adaptive Grade 1 diagnostic engine',()=>{
 it('has an alternative with a valid unique answer for every supported skill',()=>{for(const p of GRADE1_PLANS)for(const t of p.targets)expect(validBank(t)).toBe(true);});
 it('branches on answers and does not unnecessarily retest correct skills',()=>{
  const s=init();const first=nextAdaptiveQuestion(s)!;
  const correct=answer(s,true),wrong=answer(s,false);
  const nextCorrect=nextAdaptiveQuestion(correct)!, nextWrong=nextAdaptiveQuestion(wrong)!;
  expect(nextCorrect.skill).not.toBe(first.skill);expect(nextWrong.skill).toBe(first.skill);expect(nextWrong.variant).not.toBe(first.variant);expect(nextWrong.prompt).not.toBe(first.prompt);
  const done=answer(answer(correct,true),true);expect(nextAdaptiveQuestion(done)).toBeNull();expect(resultAdaptive(done)?.confidence).toBe('inconclusive');
  const confirmed=answer(wrong,false);expect(nextAdaptiveQuestion(confirmed)).toBeNull();expect(resultAdaptive(confirmed)).toMatchObject({skill:first.skill,confidence:'likely'});
 });
 it('a contradictory confirmation stays possible, not a confirmed misconception',()=>{
  const s=answer(answer(init(),false),true);const f=resultAdaptive(stopAdaptive(s))!;expect(f.confidence).toBe('possible');expect(f.skill).not.toBe('application');expect(parseGrade1Finding(f)).toEqual(f);
 });
 it('uses the original submitted error for routing, then checks prerequisites before confirming the application skill',()=>{
  const s=init(false);const q=nextAdaptiveQuestion(s)!;expect(q.skill).toBe('sum');
  const wrong=answer(s,false);expect(nextAdaptiveQuestion(wrong)?.skill).toBe('count');
  const f=resultAdaptive(stopAdaptive(wrong))!;expect(f.confidence).toBe('possible');expect(parseGrade1Finding({...f,confidence:'likely'})).toBeNull();
 });
 it('respects the budget, skipped responses, stop, invalid response, and unsupported topics',()=>{
  let s=init(null,2);expect(answerAdaptive(s,'not-an-option')).toBeNull();s=answer(s,null);s=answer(s,true);expect(nextAdaptiveQuestion(s)).toBeNull();expect(resultAdaptive(s)?.confidence).toBe('inconclusive');
  expect(nextAdaptiveQuestion(stopAdaptive(init()))).toBeNull();expect(createAdaptiveState({target:{grade:1,topicId:'not-real',subtopicId:'x'},originalQuestionId:'x',originalCorrect:null})).toBeNull();
 });
 it('rejects fabricated observation paths and retains legacy parsed results',()=>{
  const f=resultAdaptive(answer(init(),true))!;expect(parseGrade1Finding(f)).toEqual(f);expect(parseGrade1Finding({...f,evidence:[{skill:'sum',variant:1,correct:false}]})).toBeNull();
 });
});

describe('exercise-specific routing and generated counting',()=>{
 it('uses only reviewed original question metadata, and never guesses when clues overlap',async()=>{
  const {additionRoutingClue}=await import('../src/adaptive/original-exercise-clue');
  const {generateQuestion}=await import('../src/practice/generator');
  let group=false, neighbour=false, ambiguous=false;
  for(let seed=0;seed<200;seed++){
   const original=generateQuestion(target,seed,{templateId:'g1-u06-2-animals'})!;
   const a=Number(original.vars.a),b=Number(original.vars.b),sum=a+b;
   if(a>1&&b>1){expect(additionRoutingClue(original,String(a),false)).toBe('group');expect(additionRoutingClue(original,String(sum-1),false)).toBe('count-on');group=true;neighbour=true;}
   if(a===1||b===1){expect(additionRoutingClue(original,String(sum-1),false)).toBe('unknown');ambiguous=true;}
   expect(additionRoutingClue(original,String(a),true)).toBe('unknown');
  }
  expect(group&&neighbour&&ambiguous).toBe(true);
  const s=createAdaptiveState({target,originalQuestionId:'g1-u06-2-animals~1',originalCorrect:false,routingClue:'group'})!;
  expect(nextAdaptiveQuestion(s)?.skill).toBe('join');
  const another=createAdaptiveState({target,originalQuestionId:'g1-u06-2-animals~1',originalCorrect:false,routingClue:'count-on'})!;
  expect(nextAdaptiveQuestion(another)?.skill).toBe('count-on');
  expect(resultAdaptive(s)?.confidence).toBe('inconclusive');
 });
 it('generates valid visual counting examples from the existing bank, deterministically',()=>{
  let generated=0;
  for(let seed=0;seed<300;seed++){
   const state=createAdaptiveState({target,originalQuestionId:`some-other-template~${seed}`,originalCorrect:null})!;
   const question=nextAdaptiveQuestion(state)!;
   if(question.visual){generated++;expect(question.skill).toBe('count');expect(question.visual.trim().split(/\s+/)).toHaveLength(Number(question.answer));expect(question.options.filter(o=>o===question.answer)).toHaveLength(1);expect(nextAdaptiveQuestion(state)).toEqual(question);}
  }
  expect(generated).toBeGreaterThan(50);
 });
});
it('falls back to a reviewed question when a generated template throws or returns an invalid key',async()=>{
 const {selectAdaptiveCandidate}=await import('../src/adaptive/grade1-adaptive');
 const s=init();
 const thrown=(()=>{throw new Error('missing template');}) as typeof import('../src/practice/generator').generateQuestion;
 const item=selectAdaptiveCandidate(s,'count',0,thrown)!;expect(item.prompt).toBe(GRADE1_PLANS[1].questions[0].prompt);expect(item.options).toContain(item.answer);
 const invalid=(()=>({templateId:'g1-u03-1-count-row',answerMode:'choice',visual:'●',options:['2','3'],answer:'9'})) as unknown as typeof import('../src/practice/generator').generateQuestion;
 expect(selectAdaptiveCandidate(s,'count',0,invalid)?.prompt).toBe(item.prompt);
});
it('strips unrelated and raw response fields from saved adaptive observations',()=>{
 const f=resultAdaptive(answer(init(),true))!;
 const altered={...f,extra:'private',target:{...f.target,prompt:'private'},evidence:f.evidence!.map(e=>({...e,rawAnswer:'private'}))};
 const parsed=parseGrade1Finding(altered);expect(parsed).toEqual(f);expect(JSON.stringify(parsed)).not.toContain('private');
});
it('checks the expected answer of every independently authored confirmation',async()=>{
 const {selectAdaptiveCandidate}=await import('../src/adaptive/grade1-adaptive');
 const keys:Record<string,string[]>={
  count:['4','5','7','4'],addition:['4','5','ვაერთიანებთ ჯგუფებს','5'],subtraction:['3','6','ვაკლებთ','3'],place:['10','30','3 ათეული და 4 ერთეული','35'],
  shapes:['▲','3','4','სამკუთხედს'],patterns:['★ ●','★','ყოველ ჯერზე 1 ემატება','7'],clock:['6','გრძელი ისარი','5 საათი','6 საათი'],money:['2 თეთრი','6 თეთრი','2 თეთრი','არა'],
  'equal-parts':['3','ერთნაირი','ორი ტოლი ნაწილიდან','3'],numbers:['4','7','5','6'],compare:['4','6','2','ტოლია'],
 };
 for(const plan of GRADE1_PLANS){const s=createAdaptiveState({target:plan.targets[0],originalQuestionId:'test~1',originalCorrect:null})!;expect(plan.questions.map(q=>selectAdaptiveCandidate(s,q.id,1)?.answer)).toEqual(keys[plan.id]);}
});

it('prioritizes an earlier prerequisite error over a later confirmed error',()=>{
 let s=init(false);s=answer(s,false); // application error
 s=answer(s,false); // counting prerequisite error
 s=answer(s,true); // counting confirmation is mixed
 s=answer(s,true); // count-on prerequisite
 s=answer(s,true); // join prerequisite
 s=answer(s,false); // application confirmation
 expect(resultAdaptive(s)).toMatchObject({skill:'count',confidence:'possible'});
});
