// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {getLessonContent} from '../src/lessons/content';
import {g6Lessons63to72} from '../src/lessons/content/g6-lessons-63-72';
import {g6Lessons67to68} from '../src/lessons/content/g6-lessons-67-68';
// Keep exhaustive tests for the original long-form source curriculum.
const LESSON_CONTENT=Object.fromEntries([...g6Lessons63to72,...g6Lessons67to68].map(l=>[l.id,l]));
import {allLessonEntries} from '../src/lessons/catalog';
import {lessonProgressKey} from '../src/lessons/progress';
import {GRADE6_HOMEWORK,GRADE6_PRACTICE,GRADE6_REVIEW_SETS,GRADE6_FINAL_SKILLS,grade6FollowupId,type Grade6Skill} from '../src/lessons/grade6Foundations';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {evaluateAnswer} from '../src/lessons/check';
import {generateQuestion} from '../src/practice/generator';
import {bank6} from '../src/lessons/content/g6-first-lessons';
import {Grade6Review,grade6SimilarQuestion} from '../src/lessons/exercises/Grade6Review';
import {Grade6AreaLab} from '../src/lessons/exercises/Grade6AreaLab';
import {Grade6DataLogicLab} from '../src/lessons/exercises/Grade6DataLogicLab';
import {Grade6RevisionStarter} from '../src/lessons/exercises/Grade6RevisionStarter';
const expected:Record<number,Grade6Skill[]>={63:['g6U18_1','g6U18_2','g6U18_3'],64:['g6U18_4','g6U18_5','g6U18_6'],65:['g6U18_7','g6U18_8','g6U18_9'],66:['g6U18_10','g6U18_11','g6U18_12'],67:['g6U15_1','g6U15_3','g6U15_5'],68:['g6U14_1','g6U14_3','g6U14_4']};
afterEach(cleanup);
describe('Grade 6 lessons 63–72',()=>{
 it('makes both authored lessons playable and reviews data and logic',()=>{
  const entries=allLessonEntries().filter(e=>e.grade===6&&e.unitId==='g6-u20');expect(entries.map(e=>e.id)).toEqual(Array.from({length:72},(_,i)=>`g6-u20-l${i+1}`));
  for(const n of [67,68])expect(getLessonContent(`g6-u20-l${n}`)).toBeTruthy();
  const quiz=LESSON_CONTENT['g6-u20-l69'];for(const i of [4,5])expect(quiz.activities.some(a=>a.screen===i&&a.kind==='question'&&a.stage==='check')).toBe(true);
  expect(GRADE6_REVIEW_SETS['g6-u20-l69']).toEqual([...Array.from({length:12},(_,i)=>`g6U18_${i+1}`),'g6U16_5','g6U16_8','g6U17_4','g6U17_5','g6U15_1','g6U15_3','g6U15_5','g6U14_1','g6U14_3','g6U14_4']);expect(GRADE6_HOMEWORK['g6-u20-l72']).toBeUndefined();expect(GRADE6_REVIEW_SETS['g6-u20-l72']).toBeUndefined();
 });
 it('registers seven screens and validates homework, skill coverage and answerability',()=>{
  for(const n of [63,64,65,66,67,68,69,70,71,72]){
   const id=`g6-u20-l${n}`,l=LESSON_CONTENT[id];expect(l).toBeTruthy();expect(lessonProgressKey(id)).toBe(`${id}@grade6-foundations-v1`);expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);
   if(expected[n])expect(GRADE6_HOMEWORK[id]).toEqual(expected[n]);if([70,71].includes(n))expect(GRADE6_HOMEWORK[id]).toEqual(GRADE6_REVIEW_SETS[id]);
   for(const skill of expected[n]??GRADE6_REVIEW_SETS[id]??GRADE6_FINAL_SKILLS){if(n!==72)expect(hasLessonPracticeMapping(grade6FollowupId(id,skill)),`${id}:${skill}`).toBe(true);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill),`${id}:${skill}`).toBe(true)}
   for(const a of l.activities){if(a.kind!=='question')continue;if(a.response.type!=='choice')throw Error(`unexpected ${a.response.type}`);expect(evaluateAnswer(a,a.response.answer).verdict,`${id}:${a.id}`).toBe('correct');if(a.sourceTemplateId){const b=generateQuestion(GRADE6_PRACTICE[a.skill as Grade6Skill],a.sourceSeed!,{templateId:a.sourceTemplateId});expect(b?.prompt).toBe(a.prompt);expect(b?.options).toContain(b?.answer)}if([69,72].includes(n)&&a.stage==='check'){expect(a.maxAttempts).toBe(1);expect(a.revealOnExhaust).toBe(false)}else expect(a.hints.length).toBeGreaterThanOrEqual(2)}
  }
 });
 it('generates supported practice and a fresh similar question after every quiz error',()=>{
  for(let i=1;i<=12;i++)for(let seed=0;seed<20;seed++){const skill=`g6U18_${i}` as Grade6Skill;const a=bank6(skill,63000+seed,'practice','sample');if(a.response.type!=='choice')throw Error('choice expected');expect(evaluateAnswer(a,a.response.answer).verdict,`${skill}:${seed}`).toBe('correct');expect(a.hints[1]).toBeTruthy()}
  for(const n of [69,72])for(const a of LESSON_CONTENT[`g6-u20-l${n}`].activities){if(a.kind!=='question'||a.stage!=='check')continue;const b=grade6SimilarQuestion(a);expect(b.skill).toBe(a.skill);expect(b.prompt,`${n}:${a.id}`).not.toBe(a.prompt);if(b.response.type!=='choice')throw Error('choice expected');expect(evaluateAnswer(b,b.response.answer).verdict).toBe('correct')}
 });
 it('offers data and reasoning corrections without altering first-attempt evidence',()=>{
  const lesson=LESSON_CONTENT['g6-u20-l69'];const ids=['quiz-data-reason','quiz-logic-reason'];const attempts=Object.fromEntries(ids.map(id=>[id,{status:'exhausted' as const,attempts:1,hintsShown:0,firstTry:false}]));
  render(<Grade6Review lessonId={lesson.id} mode="remediation" activities={lesson.activities} attempts={attempts} results={{g6U15_5:{firstCorrect:0,total:1},g6U14_3:{firstCorrect:0,total:1}}} preview={false}/>);
  const similar=screen.getAllByText(/მსგავსი კითხვა/).map(x=>x.closest('details')).filter((x):x is HTMLElement=>!!x);expect(similar).toHaveLength(2);for(const item of similar)expect(within(item).getByRole('button',{name:'ხელახლა შემოწმება'})).toBeTruthy();expect(attempts['quiz-data-reason'].firstTry).toBe(false);expect(attempts['quiz-logic-reason'].firstTry).toBe(false);
 });
 it('links the new lessons in order and explores correct data and pattern calculations',()=>{
  for(const n of [66,67,68])expect(LESSON_CONTENT[`g6-u20-l${n}`].nextPreview?.lessonId).toBe(`g6-u20-l${n+1}`);
  const view=render(<Grade6DataLogicLab mode="data"/>);fireEvent.change(screen.getByRole('slider',{name:'ბოლო მნიშვნელობა'}),{target:{value:'1'}});expect(screen.getByRole('status').textContent).toContain('2,75');expect(screen.getByRole('status').textContent).toContain('3');expect(screen.getByRole('img',{name:/2, 4, 4, 1/})).toBeTruthy();view.unmount();
  render(<Grade6DataLogicLab mode="logic"/>);fireEvent.change(screen.getByRole('slider',{name:'ნაბიჯი'}),{target:{value:'5'}});fireEvent.click(screen.getByRole('button',{name:'23'}));expect(screen.getAllByRole('status')[1].textContent).toContain('კიდევ სცადე');fireEvent.click(screen.getByRole('button',{name:'22'}));expect(screen.getAllByRole('status')[1].textContent).toContain('17 + 5 = 22');
 });
 it('tracks independent intermediate steps and keeps the final review on its requested screens',()=>{
  for(const n of [63,64,65,66])expect(LESSON_CONTENT[`g6-u20-l${n}`].activities.filter(a=>a.kind==='question'&&a.id.startsWith('challenge-')).length).toBeGreaterThanOrEqual(2);
  const final=LESSON_CONTENT['g6-u20-l72'];expect(final.activities.filter(a=>a.stage==='check').every(a=>a.screen===2)).toBe(true);expect(final.activities.find(a=>a.id==='final-corrections')?.screen).toBe(3);expect(final.activities.find(a=>a.id==='feedback')?.screen).toBe(4);expect(final.activities.find(a=>a.id==='plan')?.screen).toBe(5);expect(final.activities.find(a=>a.id==='celebrate')?.screen).toBe(6);
 });
 it('updates the rectangle area and prism layers without confusing units',()=>{
  const r=render(<Grade6AreaLab mode="rectangle"/>);fireEvent.change(screen.getByRole('slider',{name:'სიგრძე'}),{target:{value:'6'}});fireEvent.change(screen.getByRole('slider',{name:'სიგანე'}),{target:{value:'2'}});expect(screen.getByRole('status').textContent).toContain('6 × 2 = 12');expect(screen.getByRole('status').textContent).toContain('16');r.unmount();render(<Grade6AreaLab mode="layers"/>);fireEvent.change(screen.getByRole('slider',{name:'ფენები'}),{target:{value:'4'}});expect(screen.getByRole('status').textContent).toContain('24');expect(screen.getByRole('status').textContent).toContain('კუბური');
 });
 it('supports keyboard-activatable folding, edge matching and a surface-area net',()=>{
  const r=render(<Grade6AreaLab mode="nets"/>);fireEvent.click(screen.getByRole('button',{name:'დაკეცილი სხეულის ჩვენება'}));expect(screen.getByRole('img',{name:/დაკეცილი კუბის/})).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'რიგის მესამე კვადრატის ზედა წიბოს'}));expect(screen.getByRole('status').textContent).toContain('სწორია');r.unmount();render(<Grade6AreaLab mode="surface"/>);expect(screen.getByRole('img',{name:/პარალელეპიპედის შლილი/})).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'მარცხენა'}));expect(screen.getByRole('status').textContent).toContain('2 × 4 = 8');
 });
 it('records only the chosen warm-up first attempt',()=>{
  const record=vi.fn();render(<Grade6RevisionStarter preview={false} onRecord={record}/>);fireEvent.change(screen.getByRole('combobox',{name:'საწყისი თემა'}),{target:{value:'g6U04_6'}});const item=bank6('g6U04_6',70001,'check','starter');if(item.response.type!=='choice')throw Error('choice expected');const correct=item.response.options.findIndex(o=>o.id===item.response.answer);fireEvent.click(screen.getAllByRole('radio')[(correct+1)%item.response.options.length]);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));expect(record).toHaveBeenCalledOnce();expect(record).toHaveBeenCalledWith('g6U04_6',false);expect(screen.getByRole('combobox',{name:'საწყისი თემა'}).hasAttribute('disabled')).toBe(true);
 });
});
