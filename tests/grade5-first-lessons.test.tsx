// @vitest-environment jsdom
import {afterEach,describe,it,expect,vi} from 'vitest';
import {cleanup,render,screen,fireEvent,waitFor,within} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {g5FirstLessons,grade5WeakestReflection} from '../src/lessons/content/g5-first-lessons';
import {g5DivisibilityLessons} from '../src/lessons/content/g5-divisibility-lessons';
import {GRADE5_HOMEWORK,GRADE5_PRACTICE,grade5FollowupId,type Grade5Skill} from '../src/lessons/grade5Foundations';
import {lessonHomework} from '../src/lessons/foundationSkills';
import {lessonProgressKey} from '../src/lessons/progress';
import {getLessonEntry} from '../src/lessons/catalog';
import {LESSON_CONTENT} from '../src/lessons/content';
import {hasTemplates,generateBatch,generateQuestion} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
import {Grade5PlaceTable} from '../src/lessons/exercises/Grade5PlaceTable';
import {FoundationPractice} from '../src/lessons/FoundationPractice';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null})}));
afterEach(()=>{cleanup();localStorage.clear()});
describe('Grade 5 whole numbers',()=>{
 it('registers seven screens, the precise homework, and separate progress for all three lessons',()=>{const sql=readFileSync('supabase/migrations/202701210001_grade5_first_lessons_followups.sql','utf8');expect(sql).toContain('REVIEW ONLY');for(const [i,l] of [...g5FirstLessons,...g5DivisibilityLessons].entries()){expect(getLessonEntry(l.id)).toBeDefined();expect(LESSON_CONTENT[l.id].id).toBe(l.id);expect(LESSON_CONTENT[l.id].screenCount).toBe(10);expect(l.id).toBe(`g5-u20-l${i+1}`);expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7]);expect(lessonProgressKey(l.id)).toBe(`${l.id}@grade5-foundations-v1`);expect(lessonHomework(l.id)).toEqual(GRADE5_HOMEWORK[l.id]);for(const skill of GRADE5_HOMEWORK[l.id]){const ref=GRADE5_PRACTICE[skill];expect(hasTemplates(ref)).toBe(true);expect(l.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===skill)).toBe(true);expect(sql).toContain(`('${grade5FollowupId(l.id,skill)}', 5, '${ref.topicId}', '${ref.subtopicId}')`);}}});
 it('offers original and newly authored bank questions with answerable checks and hints',()=>{for(const l of [...g5FirstLessons,...g5DivisibilityLessons])for(const a of l.activities){if(a.kind!=='question')continue;expect(a.hints.length).toBeGreaterThanOrEqual(2);const r=a.response;const ans=r.type==='numeric'?String(r.answer):r.type==='choice'?r.answer:r.type==='line'?String(r.answer):r.type==='number-bins'?r.answers.join(','):r.type==='order'?[...r.items].sort((a,b)=>a-b).join(','):'';expect(evaluateAnswer(a,ans).verdict,`${l.id}/${a.id}`).toBe('correct');if(a.sourceTemplateId){const source=generateQuestion(GRADE5_PRACTICE[a.skill as Grade5Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(a.prompt).toBe(source.prompt);expect(a.explanation).toBe(source.explanation);}}for(let i=1;i<=3;i++){const ref=GRADE5_PRACTICE[`g5U01_${i}` as Grade5Skill];expect(generateBatch(ref,12,{seed:5151})).toHaveLength(12);}});
 it('selects the final reflection from observed weaker skills, with a safe fallback',()=>{expect(grade5WeakestReflection({g5U01_7:{firstCorrect:1,total:2},g5U01_8:{firstCorrect:2,total:2}}).skill).toBe('g5U01_7');expect(grade5WeakestReflection({g5U01_7:{firstCorrect:1,total:2},g5U01_8:{firstCorrect:0,total:2}}).skill).toBe('g5U01_8');expect(grade5WeakestReflection({g5U01_7:{firstCorrect:0,total:1}}).skill).toBe('g5U01_9');});
 it('places digits with taps and announces edits',()=>{render(<Grade5PlaceTable/>);fireEvent.click(within(screen.getByRole('group',{name:'ციფრები'})).getByRole('button',{name:'4'}));fireEvent.click(screen.getByRole('button',{name:'ათასეულები: ცარიელი'}));expect(screen.getByRole('button',{name:'ათასეულები: 4'})).toBeTruthy();expect(screen.getByRole('status').textContent).toContain('ათასეულები: 4');fireEvent.click(screen.getByRole('button',{name:'ცხრილის გასუფთავება'}));expect(screen.getByRole('button',{name:'ათასეულები: ცარიელი'})).toBeTruthy();});
 it.each(['g5-u20-l1','g5-u20-l2','g5-u20-l3','g5-u20-l4','g5-u20-l5','g5-u20-l6'])('creates exact practice followups for %s',async id=>{render(<FoundationPractice lessonId={id} results={{}}/>);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((r:{lessonId:string})=>r.lessonId)).toEqual(GRADE5_HOMEWORK[id].map(s=>grade5FollowupId(id,s))));expect(within(screen.getByRole('list')).getAllByRole('button')).toHaveLength(3);});
});
