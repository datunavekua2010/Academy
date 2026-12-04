import {describe,it,expect} from 'vitest';
import {generateQuestion} from '../src/practice/generator';
const inequality={grade:5 as const,topicId:'g5-add-sub-whole',subtopicId:'u03-05'};
const division={grade:5 as const,topicId:'g5-division',subtopicId:'u05-03'};
describe('Grade 5 corrected bank questions',()=>{
 it('gives a real smallest or largest digit for the printed inequality',()=>{for(const id of ['g5-u03-q21','g5-u03-q22'])for(let seed=1;seed<=500;seed++){const q=generateQuestion(inequality,seed,{templateId:id})!;const m=q.prompt.match(/(\d+)□\s*100\s*<\s*([\d\s]+)|(\d+)□\s*200\s*>\s*([\d\s]+)/)!;expect(m,q.prompt).toBeTruthy();const less=id.endsWith('22'),head=Number(less?m[1]:m[3]),target=Number((less?m[2]:m[4]).replace(/\s/g,'')),base=less?100:200;const candidates=Array.from({length:10},(_,d)=>d).filter(d=>less?head*10000+d*1000+base<target:head*10000+d*1000+base>target);expect(candidates.length).toBeGreaterThan(0);expect(Number(q.answer)).toBe(less?Math.max(...candidates):Math.min(...candidates));}});
 it('produces exact long division results, not floor quotients',()=>{for(const id of ['g5-u05-q10','g5-u05-q11','g5-u05-q12'])for(let seed=1;seed<=500;seed++){const q=generateQuestion(division,seed,{templateId:id})!;const parts=q.prompt.split(': ')[1].split(' ÷ ').map(x=>Number(x.replace(/\s/g,'')));const answer=Number(q.answer.replace(/\s/g,''));expect(parts[0] % parts[1],q.prompt).toBe(0);expect(answer,q.prompt).toBe(parts[0]/parts[1]);}});
});
