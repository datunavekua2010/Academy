// @vitest-environment jsdom
import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {g7Lessons1to15} from '../src/lessons/content/g7-lessons-1-15';
// Preserve coverage of the complete original question bank.
const LESSON_CONTENT=Object.fromEntries(g7Lessons1to15.map(l=>[l.id,l]));
import {allLessonEntries} from '../src/lessons/catalog';
import {GRADE7_HOMEWORK,GRADE7_PRACTICE,GRADE7_REVIEW_SETS,grade7FollowupId,type Grade7Skill} from '../src/lessons/grade7Foundations';
import {lessonProgressKey} from '../src/lessons/progress';
import {lessonHomework} from '../src/lessons/foundationSkills';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {evaluateAnswer} from '../src/lessons/check';
import {bank7} from '../src/lessons/content/g7-bank';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {Grade7Lab} from '../src/lessons/exercises/Grade7Lab';
import {Grade7Review} from '../src/lessons/exercises/Grade7Review';
const sets:Record<number,Grade7Skill[]>={1:['g7U01_1','g7U01_2','g7U01_3'],2:['g7U01_4','g7U01_5','g7U01_6'],3:['g7U01_7','g7U01_8','g7U01_9'],4:['g7U01_10','g7U01_11','g7U01_12'],5:['g7U01_13','g7U01_14'],6:['g7U02_1','g7U02_2','g7U02_3'],7:['g7U02_4','g7U03_1','g7U03_2'],9:['g7U03_3','g7U03_4','g7U03_5'],10:['g7U03_6','g7U04_1','g7U04_2'],11:['g7U04_3','g7U04_4','g7U04_5'],12:['g7U04_6','g7U04_7'],14:['g7U05_1','g7U05_2','g7U05_3'],15:['g7U05_4','g7U05_5','g7U05_6']};
afterEach(cleanup);
describe('Grade 7 lessons 1–15',()=>{
 it('registers seven screens, actual homework banks and individually answerable questions',()=>{
  expect(allLessonEntries().filter(e=>e.unitId==='g7-u20').slice(0,15).map(e=>e.id)).toEqual(Array.from({length:15},(_,i)=>`g7-u20-l${i+1}`));
  for(let n=1;n<=15;n++){const id=`g7-u20-l${n}`,l=LESSON_CONTENT[id];expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);expect(lessonProgressKey(id)).toBe(`${id}@grade7-foundations-v1`);if(n<15)expect(l.nextPreview?.lessonId).toBe(`g7-u20-l${n+1}`);
   expect(lessonHomework(id)).toEqual(sets[n]??[]);if(sets[n])expect(GRADE7_HOMEWORK[id]).toEqual(sets[n]);const skills=sets[n]??GRADE7_REVIEW_SETS[id];
   for(const skill of skills){const ref=GRADE7_PRACTICE[skill];expect(hasTemplates(ref),`${id}:${skill}`).toBe(true);expect(hasLessonPracticeMapping(grade7FollowupId(id,skill))).toBe(true);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill),`${id}:${skill}`).toBe(true)}
   const check=l.activities.filter(a=>a.kind==='question'&&a.stage==='check');expect(check.length).toBeGreaterThanOrEqual(skills.length);expect(l.completion.minCheckCorrect).toBe(sets[n]?Math.ceil(check.length*.6):0);
   for(const q of l.activities){if(q.kind!=='question')continue;expect(q.response.type).toBe('choice');if(q.response.type!=='choice')continue;expect(evaluateAnswer(q,q.response.answer).verdict,`${id}:${q.id}`).toBe('correct');if(q.sourceTemplateId){const b=generateQuestion(GRADE7_PRACTICE[q.skill as Grade7Skill],q.sourceSeed!,{templateId:q.sourceTemplateId});expect(b?.prompt).toBe(q.prompt);expect(b?.options).toContain(b?.answer)}if(!sets[n]&&q.stage==='check'){expect(q.maxAttempts).toBe(1);expect(q.revealOnExhaust).toBe(false)}else expect(q.hints.length).toBeGreaterThanOrEqual(2)}
  }
 });
 it('uses concept-specific diagnostic questions and four quiz sections',()=>{
  for(const n of [8,13]){const l=LESSON_CONTENT[`g7-u20-l${n}`];for(const i of [2,3,4,5])expect(l.activities.some(a=>a.screen===i&&a.kind==='question'&&a.stage==='check')).toBe(true);expect(l.activities.find(a=>a.id==='review-remediation')?.screen).toBe(6);expect(l.activities.find(a=>a.id==='review-summary')?.screen).toBe(7)}
  for(const skill of ['g7D_opposite','g7D_reciprocal','g7D_prime','g7D_gcd','g7D_lcm'])expect(LESSON_CONTENT['g7-u20-l8'].activities.some(a=>a.kind==='question'&&a.skill===skill&&a.stage==='check')).toBe(true);
  for(const skill of ['g7D_difference','g7D_symmetric','g7D_geomRule','g7D_geomNth'])expect(LESSON_CONTENT['g7-u20-l13'].activities.some(a=>a.kind==='question'&&a.skill===skill&&a.stage==='check')).toBe(true);
  expect(LESSON_CONTENT['g7-u20-l13'].activities.some(a=>a.kind==='question'&&a.visual?.type==='g7-set-diagram')).toBe(true);
 });
 it('generates valid choices from each linked subtopic across seeds',()=>{
  for(const skill of Object.keys(GRADE7_PRACTICE) as Grade7Skill[])for(let seed=0;seed<30;seed++){const q=bank7(skill,seed,'practice','q');if(q.response.type!=='choice')throw Error('choice');expect(evaluateAnswer(q,q.response.answer).verdict,`${skill}:${seed}`).toBe('correct');expect(q.hints.length).toBeGreaterThanOrEqual(2)}
  expect(bank7('g7D_reciprocal',1,'practice','q').prompt).toContain('შებრუნებული');expect(bank7('g7D_gcd',1,'practice','q').prompt).toContain('უდიდესი საერთო გამყოფი');expect(bank7('g7D_lcm',1,'practice','q').prompt).toContain('უმცირესი საერთო ჯერადი');expect(bank7('g7D_symmetric',1,'practice','q').prompt).toContain('სიმეტრიული');
 });
 it('supports accessible line, sets, periodic and geometric models',()=>{
  const r=render(<Grade7Lab mode="line"/>);fireEvent.click(screen.getByRole('button',{name:'-2'}));expect(screen.getByRole('status').textContent).toContain('|-2| = 2');r.unmount();
  const v=render(<Grade7Lab mode="sets"/>);fireEvent.change(screen.getByRole('combobox',{name:'ოპერაცია'}),{target:{value:'intersection'}});fireEvent.click(screen.getByRole('button',{name:'2'}));fireEvent.click(screen.getByRole('button',{name:'3'}));fireEvent.click(screen.getByRole('button',{name:'არჩევის შემოწმება'}));expect(screen.getByRole('status').textContent).toBe('სწორია!');v.unmount();
  const p=render(<Grade7Lab mode="periodic"/>);fireEvent.change(screen.getByRole('slider',{name:'პოზიცია'}),{target:{value:'8'}});expect(screen.getByRole('status').textContent).toContain('წევრი 2');p.unmount();
  render(<Grade7Lab mode="geometric"/>);fireEvent.click(screen.getByRole('button',{name:'1/2'}));expect(screen.getByRole('status').textContent).toContain('8, 4, 2, 1');
 });
 it('displays question-level corrections without changing first-attempt evidence',()=>{
  const l=LESSON_CONTENT['g7-u20-l13'],item=l.activities.find(a=>a.kind==='question'&&a.skill==='g7D_symmetric');if(!item||item.kind!=='question')throw Error('missing');const attempts={[item.id]:{status:'exhausted' as const,attempts:1,hintsShown:0,firstTry:false}};render(<Grade7Review lessonId={l.id} mode="remediation" activities={l.activities} attempts={attempts} results={{g7D_symmetric:{firstCorrect:0,total:1}}} preview={false}/>);expect(screen.getByRole('img',{name:/A შეიცავს 1 და 2-ს/})).toBeTruthy();const section=screen.getByRole('button',{name:'ხელახლა შემოწმება'}).closest('section')!;if(item.response.type!=='choice')throw Error('choice');fireEvent.click(within(section).getAllByRole('radio')[Number(item.response.answer)]);fireEvent.click(within(section).getByRole('button',{name:'ხელახლა შემოწმება'}));expect(within(section).getByRole('status').textContent).toContain('სწორია');expect(attempts[item.id].firstTry).toBe(false);
 });
});
