import type {Lesson,QuestionActivity} from '../types';
import {grade5Pages} from './g5-redesign-pages';
import {questions,tools} from './g5-redesign-selections';
import {REDESIGNED_G5_IDS as firstIds} from './g5-redesign-pages';
import {FINAL_G5_IDS,finalGrade5Pages} from './g5-final-redesign-pages';
import {finalQuestions,finalTools} from './g5-final-redesign-selections';
import {catchupQuestions} from './g5-final-redesign-questions';
const allIds=new Set([...firstIds,...FINAL_G5_IDS]);
export const REDESIGNED_G5_IDS=[...Array.from({length:72},(_,i)=>`g5-u20-l${i+1}`),...Array.from({length:3},(_,i)=>`g5-u04-l${i+1}`),...Array.from({length:5},(_,i)=>`g5-u05-l${i+1}`)].filter(id=>allIds.has(id));
export function redesignGrade5Lesson(lesson:Lesson):Lesson {
 const pages=grade5Pages(lesson.id) ?? finalGrade5Pages(lesson.id);if(!pages)return lesson;
 const selection=questions[lesson.id] ?? finalQuestions[lesson.id];if(!selection||pages.length!==6)throw new Error(`Invalid Grade 5 redesign ${lesson.id}`);
 const question=(id:string):QuestionActivity=>{const q=(catchupQuestions[lesson.id]??lesson.activities).find(a=>a.id===id);if(!q||q.kind!=='question')throw new Error(`Missing Grade 5 question ${lesson.id}/${id}`);return q;};
 const interactive=(i:number)=>{const id=(tools[lesson.id] ?? finalTools[lesson.id])?.[i];if(!id)return undefined;const a=lesson.activities.find(x=>x.id===id);if(!a||a.kind!=='explore')throw new Error(`Missing Grade 5 tool ${lesson.id}/${id}`);return {title:a.title,prompt:a.prompt,tool:a.tool};};
 const extraSummary=catchupQuestions[lesson.id] ? lesson.activities.find(a=>a.kind==='explore' && a.id==='summary') : undefined;
 if(catchupQuestions[lesson.id] && (!extraSummary || extraSummary.kind!=='explore'))throw new Error(`Missing catch-up summary ${lesson.id}`);
 const [opening,first,second]=selection.map(question);
 return {...lesson,screenCount:10,shufflePractice:false,completion:{...lesson.completion,minCheckCorrect:catchupQuestions[lesson.id] ? 2 : Math.min(2,lesson.completion.minCheckCorrect)},activities:[
  {...opening,stage:'challenge',screen:1,mascot:{intro:'გამარჯობა! ჯერ ერთად ვცადოთ კითხვა. შეცდომაც სწავლის ნაწილია!'}},
  ...pages.map(([title,text,axi],i)=>{const split=text.indexOf('.')+1;return {id:`axi-explain-${i+1}`,kind:'explain' as const,stage:'understand' as const,screen:i+2,title,prompt:split?text.slice(0,split):text,blocks:[{type:'text' as const,text:split?text.slice(split).trim():''}],mascot:{intro:axi},interactive:interactive(i),...(i===5&&extraSummary?.kind==='explore'?{additionalInteractives:[{title:extraSummary.title,prompt:extraSummary.prompt,tool:extraSummary.tool}]}:{})};}),
  {...first,stage:'check',screen:8,mascot:{intro:'ახლა დამოუკიდებლად სცადე — ყურადღებით წაიკითხე.'}},
  {...second,stage:'check',screen:9,mascot:{intro:'კიდევ ერთი კითხვა და ჩვენს მოგზაურობას დავასრულებთ!'}},
 ]};
}
