// @vitest-environment jsdom
import {describe,it,expect,afterEach} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {g4DecimalLesson,g4FractionDecimalReview} from '../src/lessons/content/g4-decimal-lesson';
import {GRADE4_PRACTICE,GRADE4_REVIEW_SETS,grade4FollowupId} from '../src/lessons/grade4Foundations';
import {lessonHomework,lessonReviewRecommendations} from '../src/lessons/foundationSkills';
import {evaluateAnswer} from '../src/lessons/check';
import {Grade4DecimalModels} from '../src/lessons/exercises/Grade4DecimalModels';
afterEach(cleanup);
describe('decimal lesson and assessment',()=>{
 it('maps the exact homework and checks every requested subtopic',()=>{const skills=lessonHomework(g4DecimalLesson.id);expect(skills).toEqual([1,2,3,4,5].map(i=>`g4U16_${i}`));const sql=readFileSync('supabase/migrations/202701170001_grade4_decimal_review_followups.sql','utf8');for(const k of skills){const r=GRADE4_PRACTICE[k];expect(sql).toContain(`('${grade4FollowupId(g4DecimalLesson.id,k)}', 4, '${r.topicId}', '${r.subtopicId}')`);expect(g4DecimalLesson.activities.some(a=>a.kind==='question'&&a.stage==='check'&&a.skill===k)).toBe(true);}});
 it('assesses each fraction and decimal subtopic twice and selects only observed misses',()=>{const skills=GRADE4_REVIEW_SETS[g4FractionDecimalReview.id];expect(skills).toHaveLength(19);for(const k of skills)expect(g4FractionDecimalReview.activities.filter(a=>a.kind==='question'&&a.stage==='check'&&a.skill===k)).toHaveLength(2);expect(lessonReviewRecommendations({g4U16_1:{firstCorrect:1,total:2},g4U16_2:{firstCorrect:2,total:2}},skills,false)).toEqual({weak:['g4U16_1'],insufficient:[]});});
 it('uses accepted response values in both sets',()=>{for(const l of [g4DecimalLesson,g4FractionDecimalReview])for(const a of l.activities){if(a.kind!=='question')continue;const r=a.response;const ans=r.type==='choice'?r.answer:r.type==='numeric'?String(r.answer):undefined;expect(ans,`${a.id}`).toBeDefined();expect(evaluateAnswer(a,ans!).verdict,`${a.id}`).toBe('correct');}});
 it('shades tenths and hundredths with decimal commas',()=>{render(<Grade4DecimalModels/>);fireEvent.click(screen.getByRole('button',{name:'ნაწილი 1'}));expect(screen.getByRole('status').textContent).toContain('0,1');fireEvent.click(screen.getByRole('button',{name:'მეასედები'}));fireEvent.click(screen.getByRole('button',{name:'ნაწილი 1'}));expect(screen.getByRole('status').textContent).toContain('0,01');});
});
