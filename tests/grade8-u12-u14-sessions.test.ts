import {expect,it} from 'vitest';
import {G8_U12_TEMPLATES} from '../src/practice/templates/g8-u12-angles';
import {G8_U13_TEMPLATES} from '../src/practice/templates/g8-u13-triangles';
import {G8_U14_TEMPLATES} from '../src/practice/templates/g8-u14-transformations';
import {generateBatch} from '../src/practice/generator';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {shownKey} from '../src/practice/identity';
import {refillAvoid} from '../src/practice/refill';
import {advance,startSession,submitAnswer} from '../src/practice/session';
const topics={12:'g8-angles-lines-polygons',13:'g8-triangles-congruence',14:'g8-similarity-transformations'} as const;
it('registers all 150 stable IDs exactly once',()=>{for(const [idx,bank] of [G8_U12_TEMPLATES,G8_U13_TEMPLATES,G8_U14_TEMPLATES].entries()){const unit=12+idx;expect(bank).toHaveLength(50);const ids=bank.map(t=>t.id);expect(new Set(ids).size).toBe(50);for(let s=1;s<=10;s++)for(let t=1;t<=5;t++)expect(ids).toContain(`G8_U${unit}_${String(s).padStart(2,'0')}_T${t}`);}});
it.each([0,5])('completes all 30 subtopics without repeats after %s initial mistakes',mistakes=>{for(const unit of [12,13,14] as const)for(let s=1;s<=10;s++){
 const ref={grade:8 as const,topicId:topics[unit],subtopicId:`u${unit}-${String(s).padStart(2,'0')}`};let state=startSession(ref,generateBatch(ref,8,{seed:300+s+mistakes}));const seen=new Set<string>();
 for(let i=0;i<35+mistakes;i++){const q=state.questions[state.queue[0]];expect(q,`${unit}/${s}/${i}`).toBeTruthy();const key=shownKey(q);expect(seen.has(key),`${unit}/${s}/${i}`).toBe(false);seen.add(key);const result=submitAnswer(state,i<mistakes?'not-a-valid-answer':q.answer)!;expect(result.result.correct,`${unit}/${s}/${i}`).toBe(i>=mistakes);state=result.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(ref,4,{avoid:refillAvoid(state),seed:unit*100000+s*1000+i+mistakes}):[]);}
 expect(state.completed,`${unit}/${s}`).toBe(true);expect(state.score).toBe(100);expect(seen.size).toBe(35+mistakes);
}});

it('requires every requested drag-and-drop match',()=>{for(const bank of [G8_U12_TEMPLATES,G8_U13_TEMPLATES,G8_U14_TEMPLATES])for(const tpl of bank)for(let seed=1;seed<=20;seed++){const q=generateFromTemplate(tpl,{seed});if(q.interaction?.kind!=='bins')continue;const spec=q.interaction,ref={grade:8 as const,topicId:q.topicId,subtopicId:q.subtopicId},correct=q.answer.split(',').map(Number);expect(correct).toHaveLength(spec.items.length);expect(correct.every(v=>v>=0&&v<spec.bins.length)).toBe(true);for(let i=0;i<correct.length;i++){const wrong=correct.slice();wrong[i]=(wrong[i]!+1)%spec.bins.length;expect(submitAnswer(startSession(ref,[q]),wrong.join(','))!.result.correct,`${tpl.id}/${i}`).toBe(false);}}});
it('supplies every required field and learner explanation for all templates',()=>{for(const bank of [G8_U12_TEMPLATES,G8_U13_TEMPLATES,G8_U14_TEMPLATES])for(const tpl of bank){const q=generateFromTemplate(tpl,{seed:19});expect(q.grade).toBe(8);expect(q.unit).toMatch(/^U1[234]$/);expect(q.subtopic).toMatch(/^U1[234]\.(?:[1-9]|10)$/);expect(q.questionType).toBeGreaterThanOrEqual(1);expect(q.questionType).toBeLessThanOrEqual(5);expect(q.interactionType).toBeTruthy();expect(q.prompt.trim()).toBeTruthy();expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(q.validationRule).toBeTruthy();expect(q.hint).toBeTruthy();expect(q.explanation.trim()).toBeTruthy();expect(q.difficulty).toBeGreaterThanOrEqual(1);}});
