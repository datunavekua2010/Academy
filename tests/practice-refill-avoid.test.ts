import { expect, it } from 'vitest';
import { generateBatch } from '../src/practice/generator';
import { shownKey } from '../src/practice/identity';
import { refillAvoid } from '../src/practice/refill';
import { advance, startSession, submitAnswer } from '../src/practice/session';

it('avoids both queued and answered visible questions, even with fresh IDs', () => {
 const ref={grade:2 as const,topicId:'g2-ricxvebi100',subtopicId:'u01-roman-numerals'};
 const initial=generateBatch(ref,8,{seed:42});expect(initial.length).toBeGreaterThan(1);
 let state=startSession(ref,initial);const current=state.questions[state.queue[0]];
 state=submitAnswer(state,current.answer)!.state;
 const avoid=refillAvoid(state);
 for(const question of Object.values(state.questions)){expect(avoid.has(question.id)).toBe(true);expect(avoid.has(shownKey(question))).toBe(true);}
 expect(avoid.has(shownKey({prompt:state.answers[0].prompt!,visual:state.answers[0].visual,orderItems:state.answers[0].orderItems}))).toBe(true);
 const batch=generateBatch(ref,4,{seed:20261105,avoid});
 for(const question of batch)expect(avoid.has(shownKey(question))).toBe(false);
});

it('remembers drawn interaction identity after an answered question is removed',()=>{
 const ref={grade:8 as const,topicId:'g8-functions',subtopicId:'u09-07'};
 const batch=generateBatch(ref,8,{seed:91});const first=batch.find(q=>q.interaction)!;
 let state=startSession(ref,[first]);state=submitAnswer(state,first.answer)!.state;
 state={...state,questions:{}};
 const avoid=refillAvoid(state);expect(avoid.has(shownKey(first))).toBe(true);
 const regenerated={...first,id:first.id+'-new'};
 const next=advance(state,[regenerated]);expect(next.queue).not.toContain(regenerated.id);
});
