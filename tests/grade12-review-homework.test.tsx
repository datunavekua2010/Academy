// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,render,waitFor} from '@testing-library/react';
import {FoundationPractice} from '../src/lessons/FoundationPractice';
import {REVIEW_SKILLS,REVIEW_100_SKILLS,REVIEW_COMPARE_SKILLS,REVIEW_ADDITION_SKILLS} from '../src/lessons/grade1Foundations';
import {GRADE2_REVIEW_SETS} from '../src/lessons/grade2Foundations';
import {lessonHomework,practiceFollowupId,type LessonSkill} from '../src/lessons/foundationSkills';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[]})}));
beforeEach(()=>localStorage.clear());
afterEach(()=>{cleanup();localStorage.clear();});
const cases: [string,LessonSkill[]][]=[['g1-u02-l6',REVIEW_SKILLS],['g1-u12-l5',REVIEW_100_SKILLS],['g1-u13-l5',REVIEW_COMPARE_SKILLS],['g1-u15-l4',REVIEW_ADDITION_SKILLS],...Object.entries(GRADE2_REVIEW_SETS)];
describe('review follow-up assignment',()=>{
 it.each(cases)('%s saves fixed and weak practice without duplicates',async(id,skills)=>{
  const fixed=lessonHomework(id)[0], weak=skills.find(s=>s!==fixed)!;
  const results=Object.fromEntries(skills.map(s=>[s,{total:2,firstCorrect:2}]));results[fixed]={total:2,firstCorrect:0};results[weak]={total:2,firstCorrect:0};
  render(<FoundationPractice lessonId={id} results={results}/>);
  const expected=[fixed,weak].map(s=>practiceFollowupId(id,s));
  await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(expected));
 });
 it.each(cases.filter(([id])=>id!=='g1-u02-l6'))('%s includes insufficient evidence after fixed practice',async(id,skills)=>{
  const fixed=lessonHomework(id)[0], insufficient=skills.find(s=>s!==fixed)!;
  const results=Object.fromEntries(skills.map(s=>[s,{total:2,firstCorrect:2}]));results[insufficient]={total:1,firstCorrect:1};
  render(<FoundationPractice lessonId={id} results={results}/>);
  const expected=[fixed,insufficient].map(s=>practiceFollowupId(id,s));
  await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((x:{lessonId:string})=>x.lessonId)).toEqual(expected));
 });
});
