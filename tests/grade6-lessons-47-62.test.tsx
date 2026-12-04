// @vitest-environment jsdom
import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {g6Lessons47to62} from '../src/lessons/content/g6-lessons-47-62';
// Keep exhaustive checks for the original seven-screen source curriculum.
const LESSON_CONTENT = Object.fromEntries(g6Lessons47to62.map(lesson=>[lesson.id,lesson]));
import {allLessonEntries} from '../src/lessons/catalog';
import {lessonProgressKey} from '../src/lessons/progress';
import {GRADE6_HOMEWORK,GRADE6_PRACTICE,GRADE6_REVIEW_SETS,grade6FollowupId,type Grade6Skill} from '../src/lessons/grade6Foundations';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {evaluateAnswer} from '../src/lessons/check';
import {bank6} from '../src/lessons/content/g6-first-lessons';
import {Grade6Review,grade6SimilarQuestion} from '../src/lessons/exercises/Grade6Review';
import {Grade6GeometryLab} from '../src/lessons/exercises/Grade6GeometryLab';
const home:Record<number,Grade6Skill[]>={47:['g6U12_1','g6U12_2','g6U12_3'],48:['g6U12_4','g6U12_5','g6U12_6'],49:['g6U13_1','g6U13_2','g6U13_3'],50:['g6U13_4','g6U14_1','g6U14_2'],51:['g6U14_3','g6U14_4','g6U14_5'],52:['g6U14_6','g6U15_1','g6U15_2'],53:['g6U15_3','g6U15_4','g6U15_5'],55:['g6U16_1','g6U16_2','g6U16_3'],56:['g6U16_4','g6U16_5','g6U16_6'],57:['g6U16_7','g6U16_8','g6U16_9'],58:['g6U16_10','g6U16_11','g6U17_1'],59:['g6U17_2','g6U17_3','g6U17_4'],60:['g6U17_5','g6U17_6','g6U17_7'],61:['g6U17_8','g6U17_9']};
afterEach(cleanup);
describe('Grade 6 lessons 47–62',()=>{
 it('registers seven screens, preserves skill mappings, and accepts correct answers',()=>{
  const ids=allLessonEntries().filter(e=>e.grade===6&&e.unitId==='g6-u20').map(e=>e.id);expect(ids.slice(0,62)).toEqual(Array.from({length:62},(_,i)=>`g6-u20-l${i+1}`));
  for(let n=47;n<=62;n++){
   const id=`g6-u20-l${n}`,l=LESSON_CONTENT[id];expect(l).toBeTruthy();expect(lessonProgressKey(id)).toBe(`${id}@grade6-foundations-v1`);expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);if(n<62)expect(l.nextPreview?.lessonId).toBe(`g6-u20-l${n+1}`);
   if(home[n])expect(GRADE6_HOMEWORK[id]).toEqual(home[n]);for(const skill of home[n]??GRADE6_REVIEW_SETS[id]){expect(hasLessonPracticeMapping(grade6FollowupId(id,skill)),skill).toBe(true);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill),`${id}:${skill}`).toBe(true)}
   for(const a of l.activities){if(a.kind!=='question')continue;const answer=a.response.type==='choice'?a.response.answer:a.response.type==='coordinate-point'?`${a.response.x},${a.response.y}`:null;if(answer===null)throw Error(`unexpected ${a.response.type}`);expect(evaluateAnswer(a,answer).verdict,`${id}:${a.id}`).toBe('correct');if([54,62].includes(n)&&a.stage==='check'){expect(a.maxAttempts).toBe(1);expect(a.revealOnExhaust).toBe(false)}else expect(a.hints.length).toBeGreaterThanOrEqual(2)}
  }
 });
 it('generates answerable new skill questions across seeds and fresh review follow-ups',()=>{
  for(const skill of Object.keys(GRADE6_PRACTICE).filter(k=>/^g6U1[2-7]_/.test(k)) as Grade6Skill[])for(let seed=0;seed<20;seed++){const item=bank6(skill,62000+seed,'practice','q');if(item.response.type!=='choice')throw Error('choice expected');expect(evaluateAnswer(item,item.response.answer).verdict,`${skill}:${seed}`).toBe('correct');expect(item.hints[1]).toBeTruthy()}
  for(const n of [54,62])for(const item of LESSON_CONTENT[`g6-u20-l${n}`].activities){if(item.kind!=='question'||item.stage!=='check')continue;const similar=grade6SimilarQuestion(item);expect(similar.skill).toBe(item.skill);expect(similar.prompt,`${n}:${item.id}`).not.toBe(item.prompt);if(similar.response.type!=='choice')throw Error('choice expected');expect(evaluateAnswer(similar,similar.response.answer).verdict).toBe('correct');}
 });
 it('includes tap-to-plot, sequenced transformations, calculation steps and four quiz sections',()=>{
  expect(LESSON_CONTENT['g6-u20-l47'].activities.filter(a=>a.kind==='question'&&a.response.type==='coordinate-point').length).toBeGreaterThanOrEqual(4);expect(LESSON_CONTENT['g6-u20-l48'].activities.filter(a=>a.kind==='question'&&a.response.type==='coordinate-point').length).toBeGreaterThanOrEqual(3);
  for(const n of [48,52,60,61])expect(LESSON_CONTENT[`g6-u20-l${n}`].activities.filter(a=>a.id.startsWith('challenge-step-')).length).toBeGreaterThanOrEqual(2);
  for(const skill of ['g6D62_rule','g6D62_setup','g6D62_calculation'] as const)expect(LESSON_CONTENT['g6-u20-l62'].activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill)).toBe(true);
  for(const n of [54,62])for(const i of [2,3,4,5])expect(LESSON_CONTENT[`g6-u20-l${n}`].activities.some(a=>a.screen===i&&a.kind==='question'&&a.stage==='check')).toBe(true);
 });
 it('keeps corrections and similar practice separate from recorded first attempts',()=>{
  const lesson=LESSON_CONTENT['g6-u20-l62'],item=lesson.activities.find(a=>a.id==='quiz-triangle');if(!item||item.kind!=='question')throw Error('missing diagram question');
  const attempts={[item.id]:{status:'exhausted' as const,attempts:1,hintsShown:0,firstTry:false}};
  render(<Grade6Review lessonId={lesson.id} mode="remediation" activities={lesson.activities} attempts={attempts} results={{g6U17_4:{firstCorrect:0,total:1}}} preview={false}/>);
  expect(screen.getByRole('img',{name:/სამკუთხედის ორი შიგა/})).toBeTruthy();expect(screen.getByText(/ერთი შეცდომაა/)).toBeTruthy();
  const more=screen.getByText(/მსგავსი კითხვა/).closest('details')!;fireEvent.click(within(more).getByText(/მსგავსი კითხვა/));expect(within(more).getByRole('button',{name:'ხელახლა შემოწმება'})).toBeTruthy();expect(attempts[item.id].firstTry).toBe(false);
 });
 it('guides protractor alignment and translates the whole figure with touch or keyboard buttons',()=>{
  const r=render(<Grade6GeometryLab mode="protractor"/>);fireEvent.click(screen.getByRole('button',{name:'120°'}));expect(screen.getByRole('status').textContent).toContain('ჯერ ცენტრი');fireEvent.click(screen.getByRole('button',{name:'ცენტრი წვეროსთან'}));fireEvent.click(screen.getByRole('button',{name:'ნული საწყის სხივთან'}));fireEvent.click(screen.getByRole('button',{name:'120°'}));expect(screen.getByRole('status').textContent).toContain('კიდევ სცადე');fireEvent.click(screen.getByRole('button',{name:'60°'}));expect(screen.getByRole('status').textContent).toContain('სწორია');
  r.unmount();render(<Grade6GeometryLab mode="translation"/>);fireEvent.click(screen.getByRole('button',{name:'მარჯვნივ'}));fireEvent.click(screen.getByRole('button',{name:'მარჯვნივ'}));fireEvent.click(screen.getByRole('button',{name:'ზემოთ'}));expect(screen.getByRole('status').textContent).toContain('სწორია');expect(screen.getByRole('img').getAttribute('aria-label')).toContain('2 ერთეულით');
 });
 it('updates the angle and builds a chart with accessible controls',()=>{
  const r=render(<Grade6GeometryLab mode="angles"/>);fireEvent.change(screen.getByRole('slider'),{target:{value:'200'}});expect(screen.getByRole('status').textContent).toContain('200°');r.unmount();render(<Grade6GeometryLab mode="chart"/>);for(let i=0;i<2;i++)fireEvent.click(screen.getByRole('button',{name:'ვაშლი გაზრდა'}));for(let i=0;i<4;i++)fireEvent.click(screen.getByRole('button',{name:'მსხალი გაზრდა'}));fireEvent.click(screen.getByRole('button',{name:'ქლიავი გაზრდა'}));expect(screen.getByRole('status').textContent).toContain('სწორია');
 });
});
