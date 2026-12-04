import { expect, it } from 'vitest';
import { generateQuestion } from '../src/practice/generator';
const ref = {grade:1 as const, topicId:'ricxvebi100', subtopicId:'cifrebi-asoebi'};
it('grades digit questions according to the symbols actually shown', () => {
  for(let seed=0; seed<200; seed++) {
    const pick=generateQuestion(ref,seed,{templateId:'g1-u04-8-digit-or-letter'})!;
    expect(pick.answer).toMatch(/^\d$/);
    const count=generateQuestion(ref,seed,{templateId:'g1-u04-8-count-digits'})!;
    expect(Number(count.answer)).toBe((String(count.vars.shown).match(/[0-9]/g) || []).length);
  }
});
it('parity prompts and keys always ask for the same category', () => {
  const parity = {grade:1 as const, topicId:'ricxvebi100', subtopicId:'luwi-kenti-danayi'};
  for(let seed=0; seed<200; seed++) {
    const find=generateQuestion(parity,seed,{templateId:'g1-u04-7-find-the-odd'})!;
    expect(Number(find.answer)%2===0).toBe(find.prompt.includes('ლუწი'));
    const count=generateQuestion(parity,seed,{templateId:'g1-u04-7-count-parity'})!;
    const values=count.vars.items as number[];
    expect(Number(count.answer)).toBe(values.filter(n=>n%2===(count.prompt.includes('ლუწი')?0:1)).length);
  }
});
