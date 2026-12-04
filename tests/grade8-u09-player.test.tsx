// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {G8_U09_FUNCTIONS} from '../src/practice/templates/g8-u09-functions';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {startSession} from '../src/practice/session';
import {saveDraft} from '../src/practice/store';
beforeEach(()=>{localStorage.clear();window.location.hash='#/student/practice';window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();window.location.hash='';});
function open(s:number,t:number){const tpl=G8_U09_FUNCTIONS.find(q=>q.id===`G8_U09_0${s}_T${t}`)!;const q=generateFromTemplate(tpl,{seed:72});saveDraft(startSession({grade:8,topicId:q.topicId,subtopicId:q.subtopicId},[q]),localStorage);render(<StudentApp/>);return q;}
it('grades the function machine through the actual practice player',()=>{const q=open(1,2);fireEvent.change(screen.getByRole('textbox',{name:'გამოსავალი'}),{target:{value:q.answer}});fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(screen.getByText(q.explanation)).toBeTruthy();expect(document.querySelector('.ix-widget')?.textContent).toContain('სწორი პასუხი');});
it('matches all four values with accessible click controls in the actual player',()=>{const q=open(1,3),spec=q.interaction!;if(spec.kind!=='bins')throw Error();const answer=q.answer.split(',').map(Number);spec.items.forEach((item,i)=>{fireEvent.click(screen.getByRole('button',{name:item.label}));fireEvent.click(screen.getByRole('button',{name:spec.bins[answer[i]!] }));});fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(screen.getByText(q.explanation)).toBeTruthy();expect(document.querySelectorAll('.ix-item.is-correct')).toHaveLength(4);});
it('accepts both reordered sets in the actual player',()=>{const q=open(3,5),[domain,range]=q.answer.split('|');fireEvent.change(screen.getByRole('textbox',{name:'განსაზღვრის არე:'}),{target:{value:domain!.split(',').reverse().join(',')}});fireEvent.change(screen.getByRole('textbox',{name:'მნიშვნელობათა არე:'}),{target:{value:range!.split(',').reverse().join(',')}});fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(screen.getByText(q.explanation)).toBeTruthy();});
it('checks both fields of the error detection question',()=>{const q=open(4,4);fireEvent.change(screen.getByRole('combobox',{name:'მოსწავლე სწორია?'}),{target:{value:'no'}});fireEvent.change(screen.getByRole('textbox',{name:'სწორი მნიშვნელობა:'}),{target:{value:q.answer.split('|')[1]}});fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(screen.getByText(q.explanation)).toBeTruthy();});
it('uses the graph sliders in the real practice player',()=>{const q=open(5,2);const [m,b]=q.answer.split(',');fireEvent.change(screen.getByRole('slider',{name:'დახრილობა m'}),{target:{value:m}});fireEvent.change(screen.getByRole('slider',{name:'გადაკვეთა b'}),{target:{value:b}});fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(screen.getByText(q.explanation)).toBeTruthy();});
it('plots the function points using keyboard activation',()=>{const q=open(5,4);for(const p of q.answer.split(';')){const [x,y]=p.split(',');fireEvent.keyDown(screen.getByRole('button',{name:`(${x}; ${y})`}),{key:'Enter'});}fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));expect(screen.getByText(q.explanation)).toBeTruthy();});
