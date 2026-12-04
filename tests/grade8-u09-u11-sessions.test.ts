import {expect,it} from 'vitest';
import {generateBatch} from '../src/practice/generator';
import {shownKey} from '../src/practice/identity';
import {refillAvoid} from '../src/practice/refill';
import {advance,startSession,submitAnswer} from '../src/practice/session';
const names={9:'g8-functions',10:'g8-linear-coordinate-geometry',11:'g8-linear-systems'} as const;
it('completes a full 35-answer perfect run without repeating in all 30 subtopics',()=>{
 for(const u of [9,10,11] as const)for(let s=1;s<=10;s++){
  const ref={grade:8 as const,topicId:names[u],subtopicId:`u${String(u).padStart(2,'0')}-${String(s).padStart(2,'0')}`};
  let state=startSession(ref,generateBatch(ref,8,{seed:s}));const seen=new Set<string>();
  for(let i=0;i<35;i++){
   const q=state.questions[state.queue[0]];expect(q,`${u}/${s}/${i}`).toBeTruthy();const key=shownKey(q);expect(seen.has(key),`${u}/${s}/${i}`).toBe(false);seen.add(key);
   state=submitAnswer(state,q.answer)!.state;if(state.completed)break;
   const refill=state.queue.length<=3?generateBatch(ref,4,{avoid:refillAvoid(state),seed:u*10000+s*1000+i}):[];state=advance(state,refill);
  }
  expect(state.completed,`${u}/${s}`).toBe(true);expect(state.score).toBe(100);expect(seen.size).toBe(35);
 }
});
it('continues without repeats after five initial mistakes in each subtopic',()=>{
 for(const u of [9,10,11] as const)for(let s=1;s<=10;s++){
  const ref={grade:8 as const,topicId:names[u],subtopicId:`u${String(u).padStart(2,'0')}-${String(s).padStart(2,'0')}`};
  let state=startSession(ref,generateBatch(ref,8,{seed:300+s}));const seen=new Set<string>();
  for(let i=0;i<40;i++){
   const q=state.questions[state.queue[0]];expect(q,`${u}/${s}/${i}`).toBeTruthy();const key=shownKey(q);expect(seen.has(key),`${u}/${s}/${i}`).toBe(false);seen.add(key);
   state=submitAnswer(state,i<5?'not-a-valid-answer':q.answer)!.state;if(state.completed)break;
   const refill=state.queue.length<=3?generateBatch(ref,4,{avoid:refillAvoid(state),seed:u*10000+s*1000+i+500}):[];state=advance(state,refill);
  }
  expect(state.completed,`${u}/${s}`).toBe(true);expect(seen.size,`${u}/${s}`).toBe(40);
 }
});
