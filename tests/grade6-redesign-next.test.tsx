// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {LESSON_CONTENT} from '../src/lessons/content';
import {g6FirstLessons} from '../src/lessons/content/g6-first-lessons';
import {g6NextInstructionalLessons} from '../src/lessons/content/g6-lessons-16-32';
import {g6Lessons33to46} from '../src/lessons/content/g6-lessons-33-46';
import {g6Lessons47to62} from '../src/lessons/content/g6-lessons-47-62';
import {G6_MORE_REDESIGNED_IDS,G6_SHORT_REVIEWS,redesignGrade6Catchup} from '../src/lessons/content/g6-redesign-next';
import {grade6CatchupActivities} from '../src/lessons/grade6Catchup';
import {GRADE6_HOMEWORK,GRADE6_TERM1_SKILLS} from '../src/lessons/grade6Foundations';
import {lessonHomework,practiceFollowupId} from '../src/lessons/foundationSkills';
import {LessonPlayer} from '../src/lessons/LessonPlayer';
import {getLessonEntry} from '../src/lessons/catalog';
import {evaluateAnswer} from '../src/lessons/check';
import {resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
import type {QuestionActivity} from '../src/lessons/types';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null,attempts:[],assignments:[],progressForAssignment:()=>({completed:false}),progressFor:()=>({attempts:0,bestScore:0})})}));
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn()});
afterEach(()=>{cleanup();localStorage.clear();resetProgressCache()});
const source=[...g6FirstLessons,...g6NextInstructionalLessons,...g6Lessons33to46,...g6Lessons47to62];
const ids=G6_MORE_REDESIGNED_IDS.filter(id=>!['g6-u20-l23','g6-u20-l24','g6-u20-l25','g6-u20-l26'].includes(id));
function answer(q:QuestionActivity,wrong=false){if(q.response.type!=='choice')throw Error('expected choice');const r=q.response;fireEvent.click(screen.getAllByRole('radio')[r.options.findIndex(o=>wrong?o.id!==r.answer:o.id===r.answer)]);fireEvent.click(screen.getByRole('button',{name:'პასუხის შემოწმება'}));}
function next(){fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));}
describe('Grade 6 lessons 6–55 redesign',()=>{
 it('covers exactly the requested 50',()=>expect(G6_MORE_REDESIGNED_IDS).toEqual(Array.from({length:50},(_,i)=>`g6-u20-l${i+6}`)));
 it.each(ids)('%s uses the Grade 9 ten-screen layout and keeps existing content',id=>{const l=LESSON_CONTENT[id],original=source.find(x=>x.id===id)!;expect(original).toBeTruthy();expect(l.screenCount).toBe(10);expect(lessonHomework(id)).toEqual(GRADE6_HOMEWORK[id]??[]);
  const pages=l.activities.filter(a=>a.kind==='explain');expect(pages).toHaveLength(9);expect(pages.map(p=>p.screen)).toEqual([1,2,3,4,5,6,7,8,9]);const first=pages[0]!;expect(first.blocks?.some(b=>b.type==='demo'&&b.src===`/lessons/g6/${id}.svg`)).toBe(true);for(const p of pages){expect(p.prompt.length,id+'/'+p.title).toBeGreaterThan(10);expect(p.mascot?.intro).toBeTruthy();}
  const practices=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='practice');expect(practices).toHaveLength(9);expect(practices.map(q=>q.screen)).toEqual([1,2,3,4,5,6,7,8,9]);
  const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');expect(checks).toHaveLength(3);expect(checks.map(q=>q.screen)).toEqual([10,10,10]);for(const q of checks){if(q.response.type==='choice')expect(evaluateAnswer(q,q.response.answer).verdict).toBe('correct');}
  const allQuestions=l.activities.filter((a):a is QuestionActivity=>a.kind==='question');for(const old of original.activities.filter(a=>a.kind==='question'&&/^(?:warm|axi-warm|check-[01]|final-check.*)$/.test(a.id))){if(old.kind!=='question')continue;const kept=allQuestions.find(q=>q.prompt===old.prompt);if(kept){expect(kept.skill).toBe(old.skill);expect(kept.response).toEqual(old.response);}}
  const labs=original.activities.filter(a=>a.kind==='explore'&&a.tool.tool!=='g6-review');const embedded=pages.flatMap(p=>[...(p.interactive?[p.interactive]:[]),...(p.additionalInteractives??[])]);for(const lab of labs)if(lab.kind==='explore')expect(embedded.some(x=>x.tool===lab.tool),id+'/'+lab.id).toBe(true);
 });
 it.each(G6_SHORT_REVIEWS)('%s uses the ten-screen Grade 9 layout',id=>{const l=LESSON_CONTENT[id];expect(l.screenCount).toBe(10);expect(l.activities.filter(a=>a.kind==='explain')).toHaveLength(9);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='practice')).toHaveLength(9);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(3);});
 it.each([23,24,25,26])('lesson %i retains adaptive practice, progress tools and two selected checks',n=>{const scores=Object.fromEntries(GRADE6_TERM1_SKILLS.map(s=>[s,{attempts:0,bestScore:0}]));const original=grade6CatchupActivities(n,{scores,progress:{},assigned:[]});const lesson=redesignGrade6Catchup({...LESSON_CONTENT[`g6-u20-l${n}`],activities:original});const pages=lesson.activities.filter(a=>a.kind==='explain');expect(pages).toHaveLength(6);expect(pages.map(p=>p.screen)).toEqual([2,3,4,5,6,7]);const checks=lesson.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');expect(checks.map(q=>q.id)).toEqual(['check-a','check-b']);for(const check of checks)expect(check.skill).toBe((original.find(a=>a.id===check.id) as QuestionActivity).skill);const practices=original.filter(a=>a.kind==='question'&&a.stage==='practice');for(const practice of practices)expect(lesson.activities.some(a=>a.id===practice.id)).toBe(true);const tools=original.filter(a=>a.kind==='explore');const embedded=pages.flatMap(p=>p.kind==='explain'?[...(p.interactive?[p.interactive]:[]),...(p.additionalInteractives??[])]:[]);expect(embedded).toHaveLength(tools.length);});
 it('keeps independent checks distinct for each possible single-skill priority',()=>{
  for(const n of [23,24,25,26])for(const skill of GRADE6_TERM1_SKILLS){const scores=Object.fromEntries(GRADE6_TERM1_SKILLS.map(s=>[s,{attempts:1,bestScore:s===skill?70:100}]));const raw=grade6CatchupActivities(n,{scores,progress:{},assigned:[]});const l=redesignGrade6Catchup({...LESSON_CONTENT[`g6-u20-l${n}`],activities:raw});const checks=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage==='check');expect(checks[0].prompt,`${n}/${skill}`).not.toBe(checks[1].prompt);const unscored=l.activities.filter((a):a is QuestionActivity=>a.kind==='question'&&a.stage!=='check');for(const check of checks)for(const q of unscored)expect(check.prompt,`${n}/${skill}/${q.id}`).not.toBe(q.prompt);for(const p of l.activities.filter(a=>a.kind==='explain'))for(const check of checks)expect(p.prompt,`${n}/${skill}/${p.id}`).not.toContain(check.prompt);}
 });
 it('does not insert optional area drills when the snapshot is complete',()=>{const scores=Object.fromEntries(GRADE6_TERM1_SKILLS.map(s=>[s,{attempts:2,bestScore:100}]));const raw=grade6CatchupActivities(26,{scores,progress:{},assigned:[]});const l=redesignGrade6Catchup({...LESSON_CONTENT['g6-u20-l26'],activities:raw});expect(l.activities.some(a=>['fraction','decimal','negative'].includes(a.id))).toBe(false);expect(l.activities.filter(a=>a.kind==='question'&&a.stage==='check')).toHaveLength(2);});
});
