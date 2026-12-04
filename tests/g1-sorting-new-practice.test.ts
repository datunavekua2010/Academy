import {describe,it,expect} from 'vitest';
import {G1_SORT_CHART_TEMPLATES} from '../src/practice/templates/g1-sorting-charts';
import {generateQuestion} from '../src/practice/generator';
import {LESSON_CONTENT} from '../src/lessons/content';
import {getLessonEntry} from '../src/lessons/catalog';
import {lessonProgressKey} from '../src/lessons/progress';
import {lessonHomework,PRACTICE_REFS} from '../src/lessons/foundationSkills';
describe('Grade 1 sorting and picture charts',()=>{
 it('registers redesigned lessons with separate old progress and homework',()=>{for(const id of ['g1-u10-l1','g1-u10-l2']){const l=LESSON_CONTENT[id];expect(getLessonEntry(id)).toBeTruthy();expect(l.screenCount).toBe(10);expect(lessonProgressKey(id)).toBe(`${id}@grade1-foundations-v1`);expect(lessonHomework(id).length).toBe(1);expect(l.activities.filter(a=>a.stage==='check').length).toBe(2);}expect(lessonHomework('g1-u21-l1').map(s=>PRACTICE_REFS[s].subtopicId)).toEqual(['brtyeli-formebi','moculobiti-formebi']);});
 it('generates correct contextual practice questions across 200 seeds',()=>{for(const t of G1_SORT_CHART_TEMPLATES)for(let seed=0;seed<200;seed++){const item=generateQuestion({grade:1,topicId:t.topicId,subtopicId:t.subtopicId},seed,{templateId:t.id})!;expect(item.prompt).not.toMatch(/\{\w+\}/);expect(item.options).toContain(item.answer);expect(new Set(item.options).size).toBe(item.options.length);if(t.id.endsWith('count-row'))expect(Number(item.answer)).toBe(Number(item.vars.a));if(t.id.endsWith('row-total'))expect(Number(item.answer)).toBe(Number(item.vars.a)+Number(item.vars.b));if(t.id.endsWith('compare-rows')){expect(Number(item.vars.a)).toBeGreaterThan(Number(item.vars.b));expect(item.answer).toBe('ვაშლი');}if(t.id.endsWith('both-attributes'))expect(item.answer).toBe(`${item.vars.colour} წრე`);}});
});
