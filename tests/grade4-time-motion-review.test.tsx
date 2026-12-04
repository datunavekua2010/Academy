// @vitest-environment jsdom
import {afterEach,beforeEach,describe,it,expect,vi} from 'vitest';
import {cleanup,render,screen,within,waitFor} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {g4TimeMotionReview} from '../src/lessons/content/g4-time-motion-review';
import {GRADE4_REVIEW_SETS,GRADE4_PRACTICE,grade4FollowupId} from '../src/lessons/grade4Foundations';
import {FoundationPractice} from '../src/lessons/FoundationPractice';
import {lessonReviewRecommendations} from '../src/lessons/foundationSkills';
import {evaluateAnswer} from '../src/lessons/check';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null})}));
beforeEach(()=>localStorage.clear());afterEach(()=>{cleanup();localStorage.clear()});
describe('Time, motion and probability assessment',()=>{
 it('checks every topic twice without counting it as an instructional homework lesson',()=>{const skills=GRADE4_REVIEW_SETS[g4TimeMotionReview.id];expect(skills).toHaveLength(16);const qs=g4TimeMotionReview.activities.filter(a=>a.kind==='question'&&a.stage==='check');expect(qs).toHaveLength(32);const sql=readFileSync('supabase/migrations/202701150001_grade4_time_motion_review_followups.sql','utf8');for(const skill of skills){expect(qs.filter(q=>q.kind==='question'&&q.skill===skill)).toHaveLength(2);const r=GRADE4_PRACTICE[skill];expect(sql).toContain(`('${grade4FollowupId(g4TimeMotionReview.id,skill)}', 4, '${r.topicId}', '${r.subtopicId}')`);}for(const q of qs){if(q.kind!=='question')throw Error('question');const r=q.response;const value=r.type==='choice'?r.answer:r.type==='numeric'?String(r.answer):undefined;expect(value).toBeDefined();expect(evaluateAnswer(q,value!).verdict).toBe('correct');}});
 it('recommends only observed misses with sufficient evidence',()=>{const skills=GRADE4_REVIEW_SETS[g4TimeMotionReview.id];const results={g4U12_1:{firstCorrect:1,total:2},g4U12_2:{firstCorrect:2,total:2},g4U13_1:{firstCorrect:0,total:1}};expect(lessonReviewRecommendations(results,skills,false)).toEqual({weak:['g4U12_1'],insufficient:[]});});
 it('creates only the weak-topic follow-up in preview',async()=>{render(<FoundationPractice lessonId={g4TimeMotionReview.id} results={{g4U12_1:{firstCorrect:1,total:2},g4U12_2:{firstCorrect:2,total:2},g4U13_1:{firstCorrect:0,total:1}}}/>);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((r:{lessonId:string})=>r.lessonId)).toEqual([grade4FollowupId(g4TimeMotionReview.id,'g4U12_1')]));expect(within(screen.getByRole('list')).getAllByRole('button')).toHaveLength(1);});
});
