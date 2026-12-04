import {describe,it,expect} from 'vitest';
import {g1NumberBonds} from '../src/lessons/content/g1-number-bonds';
import {lessonHomework} from '../src/lessons/foundationSkills';
import {lessonProgressKey} from '../src/lessons/progress';
import {getLessonEntry} from '../src/lessons/catalog';
describe('Grade 1 lessons 26 and 27',()=>{
 it('includes seven screens, checks and homework',()=>{for(const l of g1NumberBonds){expect(getLessonEntry(l.id)).toBeTruthy();expect(lessonProgressKey(l.id)).toBe(`${l.id}@grade1-foundations-v1`);expect(l.screenCount).toBe(7);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6]);expect(l.activities.filter(a=>a.stage==='check').length).toBe(4);expect(lessonHomework(l.id).length).toBeGreaterThan(0);}});
 it('matches the story text to the part-whole model',()=>{const activity=g1NumberBonds[0].activities.find(a=>a.id==='story');if(activity?.kind!=='explore'||activity.tool.tool!=='story-bond')throw Error('story model missing');const story=activity.tool.stories[0];expect(story.a+story.b).toBe(5);expect(story.a).toBe(2);expect(story.b).toBe(3);});
});
