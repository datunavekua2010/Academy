// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {G8_U10_TEMPLATES} from '../src/practice/templates/g8-u10-coordinate';
import {G8_U11_TEMPLATES} from '../src/practice/templates/g8-u11-systems';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {startSession} from '../src/practice/session';
import {saveDraft} from '../src/practice/store';
beforeEach(()=>{localStorage.clear();window.location.hash='#/student/practice';window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();window.location.hash='';});
function open(u:10|11,s:number,t:number){const bank=u===10?G8_U10_TEMPLATES:G8_U11_TEMPLATES;const tpl=bank.find(q=>q.id===`G8_U${u}_${String(s).padStart(2,'0')}_T${t}`)!;const q=generateFromTemplate(tpl,{seed:72});saveDraft(startSession({grade:8,topicId:q.topicId,subtopicId:q.subtopicId},[q]),localStorage);render(<StudentApp/>);return q;}
function check(){fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));}
function point(p:string){const [x,y]=p.split(',');fireEvent.keyDown(screen.getByRole('button',{name:`(${x}; ${y})`}),{key:'Enter'});}
function correct(){expect(document.querySelector('.answer-feedback')?.className).toContain('is-correct');}
it('accepts a rearranged equation in the real player',()=>{const q=open(10,7,1),[left,right]=q.answer.split('=');fireEvent.change(screen.getByRole('textbox',{name:'განტოლება:'}),{target:{value:`${right}=${left}`}});check();correct();});
it('places individually labeled coordinates using the keyboard',()=>{const q=open(10,1,4);for(const p of q.answer.split('|')){point(p);check();}correct();});
it('draws a slope triangle and checks all fields',()=>{const q=open(10,5,3),[corner,rise,run,slope]=q.answer.split('|');point(corner!);check();for(const [label,value] of [['აწევა:',rise],['გარბენი:',run],['დახრილობა:',slope]])fireEvent.change(screen.getByRole('textbox',{name:label}),{target:{value}});check();correct();});
it('draws two lines and selects their intersection',()=>{const q=open(11,2,1),[first,second,intersection]=q.answer.split('|');for(const line of [first,second]){for(const p of line!.split(';'))point(p);check();}point(intersection!);check();correct();});
it('checks the operation, equivalent intermediate equation, and final system pair',()=>{const q=open(11,3,2),[op,equation,x,y]=q.answer.split('|'),[left,right]=equation!.split('=');fireEvent.change(screen.getByRole('combobox',{name:'მოქმედება:'}),{target:{value:op}});for(const [label,value] of [['შუალედური განტოლება:',`${right}=${left}`],['x:',x],['y:',y]])fireEvent.change(screen.getByRole('textbox',{name:label}),{target:{value}});check();correct();});
it('accepts equivalent ticket equations in either order',()=>{const q=open(11,7,4),[e1,e2]=q.answer.split('|');fireEvent.change(screen.getByRole('textbox',{name:'პირველი განტოლება:'}),{target:{value:e2}});fireEvent.change(screen.getByRole('textbox',{name:'მეორე განტოლება:'}),{target:{value:e1}});check();correct();});
it('accepts any different intercept in the no-solution slider',()=>{const q=open(11,6,5);const spec=q.interaction!;if(spec.kind!=='linear-slider')throw Error();const value=spec.interceptNotEqual===-6?-5:-6;fireEvent.change(screen.getByRole('slider',{name:'გადაკვეთა b'}),{target:{value:String(value)}});check();correct();expect(screen.getByText(q.explanation)).toBeTruthy();});
it('checks ordered solution steps and both final values',()=>{const q=open(11,4,3);const spec=q.interaction!;if(spec.kind!=='order-cards')throw Error();const [order,x,y]=q.answer.split('|');for(const i of order!.split(',').map(Number))fireEvent.click(screen.getByRole('button',{name:spec.items[i]}));fireEvent.change(screen.getByRole('textbox',{name:'x:'}),{target:{value:x}});fireEvent.change(screen.getByRole('textbox',{name:'y:'}),{target:{value:y}});check();correct();});
it('connects two points before entering the distance',()=>{const q=open(10,3,4),[points,distance]=q.answer.split('|');for(const p of points!.split(';'))point(p);check();fireEvent.change(screen.getByRole('textbox',{name:'მანძილი:'}),{target:{value:distance}});check();correct();});
it('plots both endpoints before selecting their midpoint',()=>{const q=open(10,4,5),[ends,mid]=q.answer.split('|');for(const p of ends!.split(';'))point(p);check();point(mid!);check();correct();});
