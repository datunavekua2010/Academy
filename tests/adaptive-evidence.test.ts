import { describe, expect, it } from 'vitest';
import { buildSkillEvidence } from '../src/adaptive/evidence';
import { PREREQUISITES, recommendNext } from '../src/adaptive/recommend';
import { getSubtopic } from '../src/practice/curriculum';
import { hasTemplates } from '../src/practice/generator';
import type { Attempt } from '../src/practice/store';
import type { SubtopicRef } from '../src/practice/types';

const ref:SubtopicRef={grade:2,topicId:'g2-ornishna-gamokleba',subtopicId:'u05-with-regrouping'};
const session=(id:string,correct:boolean[], templates=['g2-u05-13','g2-u05-14'], day=1):Attempt=>({
 id,ref,key:'',score:0,correct:correct.filter(Boolean).length,incorrect:correct.filter(v=>!v).length,
 startedAt:`2026-01-${String(day).padStart(2,'0')}T09:00:00Z`,finishedAt:`2026-01-${String(day).padStart(2,'0')}T10:00:00Z`,seconds:60,completed:false,
 answers:correct.map((value,index)=>({questionId:`${templates[index%templates.length]}~${index+day*100}`,choice:'1',correct:value,at:`2026-01-${String(day).padStart(2,'0')}T09:00:${String(index).padStart(2,'0')}Z`,previousScore:0,scoreAfter:0,delta:0}))
});
const now=Date.parse('2026-01-30T00:00:00Z');
describe('adaptive evidence from saved first answers',()=>{
 it('requires multiple sessions and templates and ignores a single error',()=>{
  const one=buildSkillEvidence([session('one',[false])],now)[0];expect(one.status).toBe('insufficient');expect(recommendNext([one])).toBeNull();
  const oneSession=buildSkillEvidence([session('one',Array(10).fill(true))],now)[0];expect(oneSession.status).toBe('insufficient');
  const oneType=buildSkillEvidence([session('one',Array(4).fill(true),['g2-u05-13']),session('two',Array(4).fill(true),['g2-u05-13'],2)],now)[0];expect(oneType.status).toBe('insufficient');
 });
 it('separates historical and recent results and allows later reassessment',()=>{
  const poor=[session('one',[false,false,false,true]),session('two',[false,false,true,true],undefined,2)];
  const before=buildSkillEvidence(poor,now)[0];expect(before.status).toBe('developing');expect(before.correct).toBe(3);expect(before.repeatedErrors.length).toBeGreaterThan(0);
  const after=buildSkillEvidence([...poor,session('three',Array(9).fill(true),undefined,3),session('four',Array(9).fill(true),undefined,4)],now)[0];
  expect(after.status).toBe('demonstrated');expect(after.recentCorrect).toBe(10);expect(after.correct).toBe(21);
  expect(buildSkillEvidence([...poor,session('three',Array(9).fill(true),undefined,3),session('four',Array(9).fill(true),undefined,4)],Date.parse('2026-06-01T00:00:00Z'))[0].status).toBe('revision');
 });
 it('excludes missing, mismatched and conflicting exercise metadata',()=>{
  const data=session('one',[false,true]);data.answers.push({...data.answers[0],correct:true});
  data.answers.push({...data.answers[1],questionId:'unknown~7'});data.answers.push({...data.answers[1],questionId:'g2-u05-07~8'});
  const e=buildSkillEvidence([data],now)[0];expect(e.total).toBe(1);expect(e.correct).toBe(1);
  expect(buildSkillEvidence([{...data,ref:{...ref,subtopicId:'missing'}}],now)).toEqual([]);
 });
 it('treats hint data as unknown for older records and records actual hint use',()=>{
  const a=session('one',[true,true]);a.answers[0].hintUsed=true;
  const e=buildSkillEvidence([a],now)[0];expect(e.hintCount).toBe(1);expect(e.hintsKnown).toBe(1);
 });
 it('checks mapped prerequisites only after repeated difficulty and does not reshuffle with input order',()=>{
  const poor=buildSkillEvidence([session('one',[false,false,false,true]),session('two',[false,false,true,true],undefined,2)],now);
  const first=recommendNext(poor)!;expect(first.kind).toBe('diagnostic');expect(first.ref.subtopicId).toBe('u01-tens-and-ones');expect(first.target).toContain('გამოკლება');
  expect(recommendNext([...poor].reverse())).toEqual(first);
  for (const dependencies of Object.values(PREREQUISITES)) for(const r of dependencies){expect(getSubtopic(r.grade,r.topicId,r.subtopicId)).toBeTruthy();expect(hasTemplates(r)).toBe(true);}
 });
});
it('does not call heavily assisted success independent evidence',()=>{
 const a=session('one',Array(5).fill(true));const b=session('two',Array(5).fill(true),undefined,2);
 for(const answer of [...a.answers,...b.answers])answer.hintUsed=true;
 expect(buildSkillEvidence([a,b],now)[0].status).toBe('insufficient');
});
it('keeps the previous ten and latest ten answers separate for reassessment comparisons',()=>{
 const all=[session('one',Array(10).fill(false)),session('two',Array(10).fill(true),undefined,2)];
 const result=buildSkillEvidence(all,now)[0];expect(result.previousCorrect).toBe(0);expect(result.previousTotal).toBe(10);expect(result.recentCorrect).toBe(10);expect(result.recentTotal).toBe(10);
});
it('reopens practice when subsequent saved answers indicate a renewed difficulty',()=>{
 const strong=[session('one',Array(9).fill(true)),session('two',Array(9).fill(true),undefined,2)];
 expect(buildSkillEvidence(strong,now)[0].status).toBe('demonstrated');
 const later=buildSkillEvidence([...strong,session('three',Array(10).fill(false),undefined,3)],now)[0];
 expect(later.status).toBe('developing');expect(recommendNext([later])?.kind).toBe('diagnostic');
});
it('orders response evidence chronologically across timezone offsets',()=>{
 const s=session('one',[false,true]);s.answers[0].at='2026-01-02T01:30:00+04:00';s.answers[1].at='2026-01-01T22:00:00Z';
 expect(buildSkillEvidence([s],now)[0].lastAt).toBe('2026-01-01T22:00:00Z');
});
it('only offers reviewed existing lesson mappings',async()=>{
 const {lessonForSkill}=await import('../src/adaptive/explanations');const {getLessonEntry}=await import('../src/lessons/catalog');
 for(const dependencies of Object.values(PREREQUISITES)) for(const item of dependencies) {const lesson=lessonForSkill(item);expect(lesson && getLessonEntry(lesson)).toBeTruthy();}
});
