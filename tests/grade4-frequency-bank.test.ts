import {describe,it,expect} from 'vitest';
import {GRADE4_PRACTICE} from '../src/lessons/grade4Foundations';
import {generateQuestion} from '../src/practice/generator';
describe('Grade 4 frequency bank',()=>{it('counts the displayed colors for every sampled variation',()=>{const seen=new Set<string>();for(let seed=1;seed<=500;seed++){const q=generateQuestion(GRADE4_PRACTICE.g4U08_7,seed,{templateId:'g4-u08-37'})!;const m=q.prompt.match(/სიაა: (.+)\. რამდენჯერ გვხვდება (.+) ფერი/);expect(m).toBeTruthy();seen.add(m![1]+'|'+m![2]);const count=m![1].split(', ').filter(color=>color===m![2]).length;expect(Number(q.answer),q.prompt).toBe(count);expect(q.explanation).toContain(String(count));}expect(seen.size).toBe(12);});});
