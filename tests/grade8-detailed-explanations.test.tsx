// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {StudentApp} from '../src/student/StudentApp';
import {LESSON_CONTENT} from '../src/lessons/content';
import {FIRST_G8_PAGES} from '../src/lessons/grade8-first-design';
import {GRADE8_DESIGNS} from '../src/lessons/grade8-design-data';
import {grade8DetailedExplanation} from '../src/lessons/grade8-detailed-explanations';
import {resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
const ids=Array.from({length:80},(_,i)=>`g8-u${String(Math.floor(i/5)+1).padStart(2,'0')}-l${i%5+1}`);
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.location.hash='';document.body.style.overflow='';});
describe('Grade 8 detailed explanations',()=>{
 it('supplies six substantive, distinct, page-specific explanations for each of lessons 1–80 and none for practice or invalid lessons',()=>{
  const unique=new Set<string>();for(const id of ids){for(let i=0;i<6;i++){const detail=grade8DetailedExplanation(id,i);expect(detail,`${id} page ${i+1}`).toHaveLength(2);for(const paragraph of detail!){expect(paragraph.length,`${id} page ${i+1}`).toBeGreaterThan(85);expect(unique.has(paragraph),`${id} page ${i+1}`).toBe(false);unique.add(paragraph);}const activity=LESSON_CONTENT[id].activities.find(a=>a.id===`explain-${i+1}`)!;for(const paragraph of detail!)expect(activity.prompt).toContain(paragraph);}expect(grade8DetailedExplanation(id,6)).toBeUndefined();expect(grade8DetailedExplanation(id,7)).toBeUndefined();}expect(unique.size).toBe(960);expect(grade8DetailedExplanation('g8-u17-l1',0)).toBeUndefined();
 });
 it.each(ids)('%s renders each explanation, worked example and check on its teaching screen',id=>{
  window.location.hash=`#/student/lessons/${id}`;const {container}=render(<StudentApp/>);const player=container.querySelector<HTMLElement>('.g8-design')!;expect(player).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));const pages=id==='g8-u01-l1'?FIRST_G8_PAGES:GRADE8_DESIGNS[id].pages;
  for(let i=0;i<6;i++){expect(screen.getByRole('heading',{name:pages[i].title,level:1})).toBeTruthy();const detail=screen.getByRole('region',{name:'სიღრმისეული ახსნა'});for(const text of grade8DetailedExplanation(id,i)!)expect(within(detail).getByText(text)).toBeTruthy();expect(container.querySelector('.g8-example')?.textContent).toContain(pages[i].example);expect(screen.getByRole('heading',{name:'გაიგე თუ არა?'})).toBeTruthy();player.scrollTop=400;fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));expect(player.scrollTop).toBe(0);}
  expect(screen.queryByRole('region',{name:'სიღრმისეული ახსნა'})).toBeNull();expect(screen.getByRole('heading',{name:pages[6].title,level:1})).toBeTruthy();
 });
 it('checks the new function, coordinate, system, and angle worked examples against independent calculations',()=>{
  const detail=(id:string,page:number)=>grade8DetailedExplanation(id,page-1)!.join(' ');
  expect(detail('g8-u09-l1',4)).toContain('3·(−2)+5=−1');expect(3*(-2)+5).toBe(-1);
  expect(detail('g8-u10-l2',5)).toContain('(4,6)');expect([(2+6)/2,(4+8)/2]).toEqual([4,6]);
  expect(detail('g8-u10-l5',6)).toContain('−1/2');expect(2*(-1/2)).toBe(-1);
  expect(detail('g8-u11-l3',5)).toContain('2x−2=4');expect(2*3-2).toBe(4);
  expect(detail('g8-u12-l3',4)).toContain('720°');expect((6-2)*180).toBe(720);
  expect(detail('g8-u12-l4',6)).toContain('30°,60°,90°');expect(30+60+90).toBe(180);
  expect(detail('g8-u12-l5',2)).toContain('48+132+48+132=360');expect(48+132+48+132).toBe(360);
  expect(detail('g8-u12-l5',5)).toContain('1440°');expect(10*144).toBe((10-2)*180);
 });
 it('checks the final twenty lessons’ angles, scaling, Pythagorean measures, statistics and probabilities',()=>{
  const detail=(id:string,page:number)=>grade8DetailedExplanation(id,page-1)!.join(' ');
  expect(detail('g8-u13-l1',4)).toContain('55°+65°+60°=180°');expect(55+65+60).toBe(180);
  expect(detail('g8-u13-l2',6)).toContain('4<x<16');expect(Math.abs(10-6)).toBe(4);expect(10+6).toBe(16);
  expect(detail('g8-u14-l1',2)).toContain('12/4=3');expect(12/4).toBe(3);
  expect(detail('g8-u14-l3',6)).toContain('72-მდე');expect(6*12).toBe(8*3**2);
  expect(detail('g8-u14-l4',6)).toContain('(1,3)');expect([-2+3,1+2]).toEqual([1,3]);
  expect(detail('g8-u15-l2',5)).toContain('√21');expect(5**2-2**2).toBe(21);
  expect(detail('g8-u15-l4',3)).toContain('=5');expect(Math.hypot(4-1,6-2)).toBe(5);
  expect(detail('g8-u16-l1',3)).toContain('(3+5)/2=4');expect((3+5)/2).toBe(4);
  expect(detail('g8-u16-l4',6)).toContain('1/2·1/2=1/4');expect(1/2*1/2).toBe(1/4);
  expect(detail('g8-u16-l5',1)).toContain('22,8');expect((2+3+4+5+100)/5).toBe(22.8);
 });
 it('keeps the player scrollable within the locked viewport on short mobile screens',()=>{
  const css=readFileSync('src/lessons/grade8-first-lesson.css','utf8');expect(css).toMatch(/\.g8-design\{position:fixed;inset:0;[^}]*height:100dvh;overflow-y:auto/);
 });
 it('gives specific, mathematically consistent reasoning for representative important distinctions',()=>{
  expect(grade8DetailedExplanation('g8-u01-l1',3)!.join(' ')).toContain('99x = 12');expect(grade8DetailedExplanation('g8-u02-l1',5)!.join(' ')).toContain('−3² = −(3×3) = −9');expect(grade8DetailedExplanation('g8-u03-l1',4)!.join(' ')).toContain('x = −6');expect(grade8DetailedExplanation('g8-u04-l3',3)!.join(' ')).toContain('−6x+10');expect(grade8DetailedExplanation('g8-u04-l5',1)!.join(' ')).toContain('35');expect(99*4/33).toBe(12);expect((-2)*(3*5-5)).toBe(-6*5+10);expect(2*4**2+3).toBe(35);expect(grade8DetailedExplanation('g8-u05-l5',4)!.join(' ')).toContain('x≠4');expect(grade8DetailedExplanation('g8-u07-l4',4)!.join(' ')).toContain('−2≤x<4');expect(grade8DetailedExplanation('g8-u08-l4',3)!.join(' ')).toContain('48/8=6 საათი');expect(grade8DetailedExplanation('g8-u08-l5',5)!.join(' ')).toContain('20/80');expect((2*3+3)**2).toBe(4*3**2+12*3+9);expect(-8 < -2*(-2) && -2*(-2) <= 4).toBe(true);expect(-8 < -2*4 && -2*4 <= 4).toBe(false);expect((5**2-16)/(5-4)).toBe(5+4);expect(4*12).toBe(8*6);expect(20/80*100).toBe(25);
 });
});
