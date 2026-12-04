// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {G8_U15_TEMPLATES} from '../src/practice/templates/g8-u15-measurement';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {startSession} from '../src/practice/session';
import {saveDraft} from '../src/practice/store';
beforeEach(()=>{localStorage.clear();window.location.hash='#/student/practice';window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();window.location.hash='';});
function open(s:number,t:number){const q=generateFromTemplate(G8_U15_TEMPLATES.find(tpl=>tpl.id===`G8_U15_${String(s).padStart(2,'0')}_T${t}`)!,{seed:72});saveDraft(startSession({grade:8,topicId:q.topicId,subtopicId:q.subtopicId},[q]),localStorage);render(<StudentApp/>);return q;}
function check(){fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));}function correct(){expect(document.querySelector('.answer-feedback')?.className).toContain('is-correct');}
it('builds legs and calculates the hypotenuse',()=>{const q=open(1,4),[a,b,c]=q.answer.split('|');fireEvent.change(screen.getByRole('slider',{name:/პირველი კათეტი/}),{target:{value:a}});fireEvent.change(screen.getByRole('slider',{name:/მეორე კათეტი/}),{target:{value:b}});fireEvent.change(screen.getByRole('textbox',{name:'ჰიპოტენუზა:'}),{target:{value:c}});check();correct();});
it('builds the hypotenuse and known leg before finding the other',()=>{const q=open(2,4),[a,c,b]=q.answer.split('|');fireEvent.change(screen.getByRole('slider',{name:/პირველი კათეტი/}),{target:{value:a}});fireEvent.change(screen.getByRole('slider',{name:/ჰიპოტენუზა/}),{target:{value:c}});fireEvent.change(screen.getByRole('textbox',{name:'მეორე კათეტი:'}),{target:{value:b}});check();correct();});
it('checks all entered sides and the classification',()=>{const q=open(4,4),[a,b,c]=q.answer.split('|');[a,b,c].forEach((value,i)=>fireEvent.change(screen.getByRole('spinbutton',{name:`გვერდი ${i+1}:`}),{target:{value}}));fireEvent.change(screen.getByRole('combobox',{name:'სამკუთხედის სახე:'}),{target:{value:'right'}});check();correct();});
function point(p:string){const [x,y]=p.split(',');fireEvent.keyDown(screen.getByRole('button',{name:`(${x}; ${y})`}),{key:'Enter'});}
it('plots both route legs and calculates direct distance',()=>{const q=open(5,4),[turn,end,distance]=q.answer.split('|');point(turn!);check();point(end!);check();fireEvent.change(screen.getByRole('textbox',{name:'პირდაპირი მანძილი:'}),{target:{value:distance}});check();correct();});
it('plots both endpoints and calculates their distance',()=>{const q=open(6,4),[points,distance]=q.answer.split('|');points!.split(';').forEach(point);check();fireEvent.change(screen.getByRole('textbox',{name:'მანძილი:'}),{target:{value:distance}});check();correct();});
it('builds a rectangle and calculates its perimeter',()=>{const q=open(7,4),[l,w,p]=q.answer.split('|');fireEvent.change(screen.getByRole('slider',{name:/სიგრძე/}),{target:{value:l}});fireEvent.change(screen.getByRole('slider',{name:/სიგანე/}),{target:{value:w}});fireEvent.change(screen.getByRole('textbox',{name:'პერიმეტრი:'}),{target:{value:p}});check();correct();});
it('sets the radius and calculates an exact circle area',()=>{const q=open(8,4),[r,area]=q.answer.split('|');fireEvent.change(screen.getByRole('slider',{name:/რადიუსი/}),{target:{value:r}});fireEvent.change(screen.getByRole('textbox',{name:'ფართობი (სმ²):'}),{target:{value:area}});check();correct();});
it('builds the prism and calculates its volume',()=>{const q=open(9,4),[l,w,h,volume]=q.answer.split('|');[['სიგრძე',l],['სიგანე',w],['სიმაღლე',h]].forEach(([name,value])=>fireEvent.change(screen.getByRole('slider',{name:new RegExp(name!)}),{target:{value}}));fireEvent.change(screen.getByRole('textbox',{name:'მოცულობა:'}),{target:{value:volume}});check();correct();});
it('converts to the requested unit',()=>{const q=open(10,4),[unit,value]=q.answer.split('|');fireEvent.change(screen.getByRole('combobox',{name:'საბოლოო ერთეული:'}),{target:{value:unit}});fireEvent.change(screen.getByRole('textbox',{name:'შედეგი:'}),{target:{value}});check();correct();});
it('accepts a direct exact circumference using pi',()=>{const q=open(8,1);fireEvent.change(screen.getByRole('textbox',{name:'ჩაწერე პასუხი'}),{target:{value:q.answer.replace('pi','π')}});check();correct();});
