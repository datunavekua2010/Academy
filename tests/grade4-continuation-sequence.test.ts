import {REDESIGNED_G4_IDS} from '../src/lessons/content/g4-redesign';
import {describe,it,expect} from 'vitest';
import {allLessonEntries} from '../src/lessons/catalog';
import {LESSON_CONTENT} from '../src/lessons/content';
import {GRADE4_REVIEW_SETS} from '../src/lessons/grade4Foundations';
const instructional=['g4-u22-l1','g4-u23-l1','g4-u24-l1','g4-u24-l2','g4-u24-l3','g4-u25-l1','g4-u26-l1','g4-u26-l2','g4-u26-l3','g4-u27-l1'];
const sequence=['g4-u22-l1','g4-u23-l1','g4-u30-l1','g4-u24-l1','g4-u24-l2','g4-u24-l3','g4-u25-l1','g4-u31-l1','g4-u26-l1','g4-u26-l2','g4-u26-l3','g4-u27-l1'];
describe('Grade 4 continuation sequence',()=>{
 it('places the two assessments between but outside instructional lessons',()=>{const entries=allLessonEntries().filter(x=>x.grade===4).slice(45,57);expect(entries.map(x=>x.id)).toEqual(sequence);expect(sequence.filter(id=>!GRADE4_REVIEW_SETS[id])).toEqual(instructional);for(let i=0;i<sequence.length-1;i++)expect(LESSON_CONTENT[sequence[i]].nextPreview?.lessonId).toBe(sequence[i+1]);});
 it('keeps each independent instructional challenge to four to six questions',()=>{for(const id of instructional){const checks=LESSON_CONTENT[id].activities.filter(a=>a.kind==='question'&&a.stage==='check');if(REDESIGNED_G4_IDS.includes(id))expect(checks.length,id).toBe(2);else {expect(checks.length,id).toBeGreaterThanOrEqual(4);expect(checks.length,id).toBeLessThanOrEqual(6);}}});
});
