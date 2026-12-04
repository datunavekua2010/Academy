// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {G8_U14_TEMPLATES} from '../src/practice/templates/g8-u14-transformations';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {startSession} from '../src/practice/session';
import {saveDraft} from '../src/practice/store';
beforeEach(()=>{localStorage.clear();window.location.hash='#/student/practice';window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();window.location.hash='';});
function open(s:number,t:number){const q=generateFromTemplate(G8_U14_TEMPLATES.find(tpl=>tpl.id===`G8_U14_${String(s).padStart(2,'0')}_T${t}`)!,{seed:72});saveDraft(startSession({grade:8,topicId:q.topicId,subtopicId:q.subtopicId},[q]),localStorage);render(<StudentApp/>);return q;}
function point(p:string){const [x,y]=p.split(',');fireEvent.keyDown(screen.getByRole('button',{name:`(${x}; ${y})`}),{key:'Enter'});fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));}
function correct(){expect(document.querySelector('.answer-feedback')?.className).toContain('is-correct');}
it('translates the shown point on the grid',()=>{const q=open(5,1);point(q.answer);correct();});
it('translates every labeled triangle vertex using the keyboard',()=>{const q=open(5,3);for(const p of q.answer.split('|'))point(p);correct();});
it('reflects every labeled triangle vertex',()=>{const q=open(6,4);for(const p of q.answer.split('|'))point(p);correct();});
it('rotates all three labeled triangle vertices',()=>{const q=open(7,4);for(const p of q.answer.split('|'))point(p);correct();});
it('dilates all three labeled triangle vertices',()=>{const q=open(8,5);for(const p of q.answer.split('|'))point(p);correct();});
it('uniformly enlarges a triangle and checks all three scaled sides',()=>{const q=open(1,5),[factor,...sides]=q.answer.split('|');fireEvent.change(screen.getByRole('slider',{name:/მასშტაბი:/}),{target:{value:factor}});['პირველი გვერდი (სმ):','მეორე გვერდი (სმ):','მესამე გვერდი (სმ):'].forEach((name,i)=>fireEvent.change(screen.getByRole('textbox',{name}),{target:{value:sides[i]}}));fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));correct();});
it('checks scaled rectangle area and factor',()=>{const q=open(4,5),[factor,area]=q.answer.split('|');fireEvent.change(screen.getByRole('slider',{name:/მასშტაბი:/}),{target:{value:factor}});fireEvent.change(screen.getByRole('textbox',{name:'ახალი ფართობი (სმ²):'}),{target:{value:area}});fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));correct();});
it('accepts a diagonal symmetry axis for a square',()=>{open(9,1);const group=screen.getByRole('group',{name:'ღერძების არჩევა'});fireEvent.click(within(group).getByRole('button',{name:'პირველი დიაგონალი'}));fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));correct();});
it('builds both rectangle symmetry lines',()=>{open(9,3);const group=screen.getByRole('group',{name:'ღერძების არჩევა'});fireEvent.click(within(group).getByRole('button',{name:'ვერტიკალური'}));fireEvent.click(within(group).getByRole('button',{name:'ჰორიზონტალური'}));fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));correct();});
it('plots the intermediate and final point in order',()=>{const q=open(10,5);for(const p of q.answer.split('|'))point(p);correct();});
