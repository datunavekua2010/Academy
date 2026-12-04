import {describe,it,expect} from 'vitest';
import {generateQuestion} from '../src/practice/generator';
import {GRADE5_PRACTICE,type Grade5Skill} from '../src/lessons/grade5Foundations';
const labels=['ერთეულები','ათეულები','ასეულები','ათასეულები','ათიათასეულები','ასიათასეულები','მილიონები'];
describe('newly authored Grade 5 place-value practice',()=>{
 it('has unique, mathematically correct answers across all nine templates',()=>{for(let id=1;id<=9;id++)for(let seed=0;seed<150;seed++){const skill=`g5U01_${Math.ceil(id/3)}` as Grade5Skill;const item=generateQuestion(GRADE5_PRACTICE[skill],seed,{templateId:`g5-u01-authored-0${id}`})!;expect(item).toBeTruthy();if(item.answerMode==='choice'){expect(new Set(item.options).size).toBe(item.options.length);expect(item.options).toContain(item.answer);}if(id<=3){const m=item.prompt.match(/(\d+) თუ (\d+)/)!;const a=+m[1],b=+m[2];expect(Number(item.answer)).toBe(id===2?Math.min(a,b):Math.max(a,b));}else {const m=item.prompt.match(/რიცხვში (\d+) (?:ციფრი|რამდენია ციფრ) (\d)/)!;expect(m,item.prompt).toBeTruthy();const number=m[1],digit=m[2];expect([...number].filter(c=>c===digit)).toHaveLength(1);const position=number.length-number.indexOf(digit)-1;expect(position).toBeLessThanOrEqual(6);if(id<=6)expect(item.answer).toBe(labels[position]);else expect(Number(item.answer.replace(/\s/g,''))).toBe(Number(digit)*10**position);}}});
});
