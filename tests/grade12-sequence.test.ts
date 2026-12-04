import {describe,it,expect} from 'vitest';
import {allUnits,nextLessonInUnit} from '../src/lessons/catalog';
import {LESSON_CONTENT} from '../src/lessons/content';

describe('Grade 1 and 2 lesson continuations',()=>{
 it('resolves the next lesson within each unit and checks explicit previews',()=>{
  const errors:string[]=[];
  for(const u of allUnits().filter(u=>u.grade===1||u.grade===2)) for(let i=0;i<u.lessons.length-1;i++){
   const id=u.lessons[i].id, expected=u.lessons[i+1].id, actual=LESSON_CONTENT[id]?.nextPreview?.lessonId;
   expect(nextLessonInUnit(id)?.id).toBe(expected);
   if(actual && actual!==expected)errors.push(`${id} → ${actual??'(none)'}, expected ${expected}`);
  }
  expect(errors).toEqual([]);
 });
});
