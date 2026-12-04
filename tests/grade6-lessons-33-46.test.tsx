// @vitest-environment jsdom
import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {g6Lessons33to46} from '../src/lessons/content/g6-lessons-33-46';
// Keep exhaustive checks for the original seven-screen source curriculum.
const LESSON_CONTENT = Object.fromEntries(g6Lessons33to46.map(lesson=>[lesson.id,lesson]));
import {allLessonEntries} from '../src/lessons/catalog';
import {lessonProgressKey} from '../src/lessons/progress';
import {GRADE6_HOMEWORK,GRADE6_PRACTICE,GRADE6_REVIEW_SETS,grade6FollowupId,type Grade6Skill} from '../src/lessons/grade6Foundations';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
import {rationalValue} from '../src/practice/templates/g5-helpers';
import {Grade6TemperatureLab} from '../src/lessons/exercises/Grade6TemperatureLab';
import {Grade6Review,grade6SimilarQuestion} from '../src/lessons/exercises/Grade6Review';
import {bank6} from '../src/lessons/content/g6-first-lessons';
const homework:Record<number,Grade6Skill[]>={33:['g6U08_4','g6U08_5','g6U09_1'],34:['g6U09_2','g6U09_3','g6U09_4'],35:['g6U09_5','g6U09_6','g6U09_7'],36:['g6U09_8','g6U09_9','g6U10_1'],38:['g6U10_2','g6U10_3','g6U10_4'],39:['g6U10_5','g6U10_6','g6U10_7'],40:['g6U10_8','g6U10_9','g6U10_10'],41:['g6U10_11','g6U10_12','g6U10_13'],42:['g6U10_14','g6U10_15','g6U11_1'],43:['g6U11_2','g6U11_3','g6U11_4'],44:['g6U11_5','g6U11_6','g6U11_7'],45:['g6U11_8','g6U11_9']};
afterEach(cleanup);
describe('Grade 6 lessons 33–46',()=>{
 it('registers seven screens and checks every assigned or reviewed skill',()=>{
  const ids=allLessonEntries().filter(x=>x.grade===6&&x.unitId==='g6-u20').map(x=>x.id);expect(ids.slice(0,46)).toEqual(Array.from({length:46},(_,i)=>`g6-u20-l${i+1}`));
  for(let n=33;n<=46;n++){
   const id=`g6-u20-l${n}`,l=LESSON_CONTENT[id];expect(l).toBeTruthy();expect(lessonProgressKey(id)).toBe(`${id}@grade6-foundations-v1`);expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(x=>x.screen))]).toEqual([1,2,3,4,5,6,7]);expect(new Set(l.activities.map(x=>x.id)).size,id).toBe(l.activities.length);if(n<46)expect(l.nextPreview?.lessonId).toBe(`g6-u20-l${n+1}`);
   const skills=homework[n]??GRADE6_REVIEW_SETS[id];if(homework[n])expect(GRADE6_HOMEWORK[id]).toEqual(homework[n]);
   for(const skill of skills){expect(hasTemplates(GRADE6_PRACTICE[skill]),skill).toBe(true);expect(hasLessonPracticeMapping(grade6FollowupId(id,skill))).toBe(true);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill),`${id}:${skill}`).toBe(true)}
   for(const a of l.activities){if(a.kind!=='question')continue;expect(a.response.type).toBe('choice');if(a.response.type!=='choice')continue;expect(evaluateAnswer(a,a.response.answer).verdict,`${id}:${a.id}`).toBe('correct');const correct=a.response.options.find(o=>o.id===a.response.answer)!;const value=rationalValue(correct.text);if(value!==null){const others=a.response.options.filter(o=>o.id!==correct.id&&rationalValue(o.text)!==null&&Math.abs(rationalValue(o.text)!-value)<1e-9);expect(others,`${id}:${a.id}: ${a.prompt}`).toEqual([])}
    if(a.sourceTemplateId){const item=generateQuestion(GRADE6_PRACTICE[a.skill as Grade6Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(item.prompt).toBe(a.prompt);expect(item.options).toContain(item.answer)}
    if([37,46].includes(n)&&a.stage==='check'){expect(a.maxAttempts).toBe(1);expect(a.hints).toEqual([]);expect(a.revealOnExhaust).toBe(false)}else expect(a.hints.length).toBeGreaterThanOrEqual(2);
   }
  }
 });
 it('has separate intermediate checks and a linked estimate and exact problem',()=>{
  for(const [n,ids] of [[33,['challenge-step-0','challenge-step-1']],[35,['challenge-step-0','challenge-step-1']],[45,['challenge-step-0','challenge-step-1']],[37,['quiz-plan','quiz-estimate','quiz-exact']],[46,['quiz-substitution','quiz-pair']]] as const)for(const id of ids)expect(LESSON_CONTENT[`g6-u20-l${n}`].activities.find(a=>a.id===id)).toMatchObject({kind:'question',stage:'check'});
 });
 it('provides a different, answerable similar question for each review check and generates all skills across seeds',()=>{
  for(const n of [37,46])for(const item of LESSON_CONTENT[`g6-u20-l${n}`].activities){
   if(item.kind!=='question'||item.stage!=='check')continue;
   const similar=grade6SimilarQuestion(item);expect(similar.prompt,`${n}:${item.id}`).not.toBe(item.prompt);expect(similar.skill).toBe(item.skill);expect(similar.hints.length).toBeGreaterThanOrEqual(2);
   if(similar.response.type!=='choice')throw Error('expected choice');expect(evaluateAnswer(similar,similar.response.answer).verdict).toBe('correct');
  }
  for(const skill of new Set([...Object.values(homework).flat(),...GRADE6_REVIEW_SETS['g6-u20-l37'],...GRADE6_REVIEW_SETS['g6-u20-l46']]))for(let seed=0;seed<20;seed++){
   const item=bank6(skill,46000+seed,'practice','audit');if(item.response.type!=='choice')throw Error('expected choice');expect(item.hints[1],skill).toBeTruthy();expect(evaluateAnswer(item,item.response.answer).verdict,`${skill}:${seed}`).toBe('correct');
  }
 });
 it('converts a single temperature on two linked scales',()=>{
  render(<Grade6TemperatureLab/>);const slider=screen.getByRole('slider',{name:/ცელსიუსი/});expect(screen.getByRole('status').textContent).toContain('68°F');fireEvent.change(slider,{target:{value:'0'}});expect(screen.getByRole('status').textContent).toContain('32°F');fireEvent.change(slider,{target:{value:'-20'}});expect(screen.getByRole('img').getAttribute('aria-label')).toContain('-4');expect(screen.getByRole('status').textContent).toContain('-4°F');
 });
 it('offers corrections and another question without changing the first attempt',()=>{
  const lesson=LESSON_CONTENT['g6-u20-l37'];const item=lesson.activities.find(a=>a.kind==='question'&&a.id==='quiz-0-0');if(!item||item.kind!=='question'||item.response.type!=='choice')throw Error('missing quiz item');
  const attempts={[item.id]:{status:'exhausted' as const,attempts:1,hintsShown:0,firstTry:false}};
  render(<Grade6Review lessonId={lesson.id} mode="remediation" activities={lesson.activities} attempts={attempts} results={{g6U08_1:{firstCorrect:0,total:1}}} preview={false}/>);
  expect(screen.getByText('მსგავსი დამატებითი კითხვები')).toBeTruthy();expect(screen.getByText(/ერთი შეცდომაა/)).toBeTruthy();
  const more=screen.getByText(/მსგავსი კითხვა/).closest('details')!;fireEvent.click(within(more).getByText(/მსგავსი კითხვა/));expect(within(more).getByRole('button',{name:'ხელახლა შემოწმება'})).toBeTruthy();expect(attempts[item.id].firstTry).toBe(false);
 });
});
