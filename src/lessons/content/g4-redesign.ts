import type {Lesson,QuestionActivity} from '../types';
import {grade4Pages} from './g4-redesign-pages';
import {grade4Questions,grade4Tools} from './g4-redesign-selections';
import {questions as finalQuestions, tools as finalTools} from './g4-final-redesign-selections';
export {REDESIGNED_G4_IDS} from './g4-redesign-pages';
/** Keep source questions and tools, while providing six Axi-led instructional pages. */
export function redesignGrade4Lesson(lesson:Lesson):Lesson {
 const pages=grade4Pages(lesson.id);if(!pages)return lesson;
 const selection=grade4Questions[lesson.id] ?? finalQuestions[lesson.id];if(!selection||pages.length!==6)throw new Error(`Invalid Grade 4 redesign ${lesson.id}`);
 const question=(id:string):QuestionActivity=>{const q=lesson.activities.find(a=>a.id===id);if(!q||q.kind!=='question')throw new Error(`Missing Grade 4 question ${lesson.id}/${id}`);return q;};
 const interactive=(i:number)=>{const id=(grade4Tools[lesson.id] ?? finalTools[lesson.id])?.[i];if(!id)return undefined;const a=lesson.activities.find(x=>x.id===id);if(!a||a.kind!=='explore')throw new Error(`Missing Grade 4 tool ${lesson.id}/${id}`);return {title:a.title,prompt:a.prompt,tool:a.tool};};
 const [opening,first,second]=selection.map(question);
 return {...lesson,screenCount:10,shufflePractice:false,completion:{...lesson.completion,minCheckCorrect:Math.min(2,lesson.completion.minCheckCorrect)},activities:[
  {...opening,stage:'challenge',screen:1,mascot:{intro:'გამარჯობა! ჯერ ერთად ვცადოთ კითხვა. შეცდომაც სწავლის ნაწილია!'}},
  ...pages.map(([title,text,axi],i)=>{const split=text.indexOf('.')+1;return {id:`axi-explain-${i+1}`,kind:'explain' as const,stage:'understand' as const,screen:i+2,title,prompt:split?text.slice(0,split):text,blocks:[{type:'text' as const,text:split?text.slice(split).trim():''}],mascot:{intro:axi},interactive:interactive(i)};}),
  {...first,stage:'check',screen:8,mascot:{intro:'ახლა დამოუკიდებლად სცადე — ყურადღებით წაიკითხე.'}},
  {...second,stage:'check',screen:9,mascot:{intro:'კიდევ ერთი კითხვა და ჩვენს მოგზაურობას დავასრულებთ!'}},
 ]};
}
