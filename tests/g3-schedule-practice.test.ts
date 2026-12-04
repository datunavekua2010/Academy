import {describe,it,expect} from 'vitest';
import {G3_FOUNDATION_SCHEDULE_TEMPLATES} from '../src/practice/templates/g3-foundation-schedule';
import {generateQuestion,generateBatch} from '../src/practice/generator';
import {getSubtopic} from '../src/practice/curriculum';
import {georgianWords} from '../src/practice/templates/g6-helpers';
describe('Grade 3 schedule practice additions',()=>{
 it('registers and generates every new subtopic with stable keys',()=>{for(const t of G3_FOUNDATION_SCHEDULE_TEMPLATES){const ref={grade:3 as const,topicId:t.topicId,subtopicId:t.subtopicId};expect(getSubtopic(3,t.topicId,t.subtopicId)).toBeTruthy();for(let seed=0;seed<50;seed++){const q=generateQuestion(ref,seed,{templateId:t.id})!;expect(q).toBeTruthy();expect(q.prompt).not.toMatch(/\{\w+\}/);expect(q.options).toContain(q.answer);if(q.templateId.endsWith('words-1000'))expect(q.answer).toBe(georgianWords(Number(q.vars.n)));if(q.templateId.includes('mean-'))expect(Number(q.answer)).toBe(Number(q.vars.m));}expect(generateBatch(ref,8,{seed:500}).length).toBe(8);}});
 it('checks arithmetic, ordering, and comparisons across 200 seeds per template',()=>{
  for(const t of G3_FOUNDATION_SCHEDULE_TEMPLATES){
   const ref={grade:3 as const,topicId:t.topicId,subtopicId:t.subtopicId};
   for(let seed=0;seed<200;seed++){
    const q=generateQuestion(ref,seed,{templateId:t.id})!; const v=q.vars; const a=Number(v.a),b=Number(v.b),c=Number(v.c),d=Number(v.d);let expected:string|number|undefined;
    if(/(?:hundreds|thousands|three|four)-(?:add|sub)$/.test(t.id)||/story-(?:add|sub)$/.test(t.id))expected=t.id.endsWith('-add')?a+b:a-b;
    else if(t.id.endsWith('table-add'))expected=a+b;
    else if(t.id.endsWith('table-subtract'))expected=a-b;
    else if(t.id.endsWith('equality-missing')||t.id.endsWith('equality-subtract'))expected=b;
    else if(t.id.endsWith('mean-three'))expected=(a+Number(v.m)+c)/3;
    else if(t.id.endsWith('mean-two'))expected=(a+b)/2;
    else if(t.id.endsWith('compare-1000'))expected=Math.max(a,b);
    else if(t.id.endsWith('order-1000'))expected=`${a}, ${b}, ${c}`;
    else if(t.id.endsWith('compare-sums'))expected=a+b>c+d?'>':a+b<c+d?'<':'=';
    else if(t.id.endsWith('compare-differences'))expected=a-b>c-d?'>':a-b<c-d?'<':'=';
    else if(t.id.endsWith('compare-results'))expected=`${a} + ${b}`;
    else if(t.id.endsWith('words-1000'))expected=georgianWords(Number(v.n));
    else if(t.id.endsWith('words-1000-reverse'))expected=Number(v.n);
    else throw Error(`Untested template ${t.id}`);
    expect(q.answer,`${t.id} seed ${seed}`).toBe(String(expected));
    expect(new Set(q.options).size,`${t.id} seed ${seed}`).toBe(q.options.length);
   }
  }
 });

});
