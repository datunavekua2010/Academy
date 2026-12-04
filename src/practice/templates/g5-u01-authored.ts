import { bank, group, nearMisses } from './g5-helpers';
import type {QuestionTemplate} from './types';

/** Newly authored U01.1–3: the original Grade 5 bank starts at U01.4. */
const topicId='g5-numbers-place-value';
const placeNames=['ერთეულები','ათეულები','ასეულები','ათასეულები','ათიათასეულები','ასიათასეულები','მილიონები'];
export const G5_AUTHORED_U01_SUBTOPICS=['u01-01','u01-02','u01-03'] as const;
export const G5_AUTHORED_U01:QuestionTemplate[]=[
 ...[0,1,2].map(i=>bank({id:`g5-u01-authored-0${i+1}`,topicId,subtopicId:'u01-01',difficulty:(i+1) as 1|2|3,
  prompt: i===1?'რომელია ნაკლები: {a} თუ {b}?':'რომელია მეტი: {a} თუ {b}?',
  variables:{a:{kind:'int',min:10000,max:999999}, delta:{kind:'int',min:1,max:i===2?9:999},b:{kind:'choice',values:v=>[Number(v.a)+Number(v.delta)]}},
  answer:v=>i===1?Number(v.a):Number(v.b),distractors:({vars})=>[i===1?Number(vars.b):Number(vars.a)],
  optionCount:2,explain:({answer})=>`შეადარე ციფრების რაოდენობა და შემდეგ თანრიგები მარცხნიდან: სწორი პასუხია ${group(Number(answer))}.`})),
 ...[0,1,2].map(i=>bank({id:`g5-u01-authored-0${i+4}`,topicId,subtopicId:'u01-02',difficulty:(i+1) as 1|2|3,
  prompt:'რიცხვში {number} ციფრი {digit} რომელ თანრიგზე დგას?',
  variables:{digit:{kind:'int',min:1,max:9},place:{kind:'int',min:i===0?0:2,max:i===0?2:i===1?4:6},base:{kind:'choice',values:v=>[Number(v.digit)%9+1]},number:{kind:'choice',values:v=>[Number(v.digit)*10**Number(v.place)+(Number(v.place)===6?Number(v.base):Number(v.base)*10**(Number(v.place)+1))]}},
  answer:v=>placeNames[Number(v.place)],options:()=>placeNames,
  explain:({vars,answer})=>`${vars.digit} დგას თანრიგზე: ${answer}.`})),
 ...[0,1,2].map(i=>bank({id:`g5-u01-authored-0${i+7}`,topicId,subtopicId:'u01-03',difficulty:(i+1) as 1|2|3,
  prompt:'რიცხვში {number} რამდენია ციფრ {digit}-ის თანრიგობრივი მნიშვნელობა?',
  variables:{digit:{kind:'int',min:1,max:9},place:{kind:'int',min:i===0?1:3,max:i===0?2:i===1?4:6},number:{kind:'choice',values:v=>[Number(v.digit)*10**Number(v.place)]}},
  answer:v=>Number(v.digit)*10**Number(v.place),distractors:({answer})=>nearMisses(Number(answer),3,10,0),
  explain:({vars,answer})=>`${vars.digit} დგას ${placeNames[Number(vars.place)]} თანრიგზე; მისი მნიშვნელობაა ${group(Number(answer))}.`})),
];
