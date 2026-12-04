// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {G8_U16_TEMPLATES} from '../src/practice/templates/g8-u16-statistics';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {startSession} from '../src/practice/session';
import {saveDraft} from '../src/practice/store';
beforeEach(()=>{localStorage.clear();window.location.hash='#/student/practice';window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();window.location.hash='';});
function open(s:number,t:number){const q=generateFromTemplate(G8_U16_TEMPLATES.find(tpl=>tpl.id===`G8_U16_${String(s).padStart(2,'0')}_T${t}`)!,{seed:72});saveDraft(startSession({grade:8,topicId:q.topicId,subtopicId:q.subtopicId},[q]),localStorage);render(<StudentApp/>);return q;}
function check(){fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));}function correct(){expect(document.querySelector('.answer-feedback')?.className).toContain('is-correct');}
function change(name:string,value:string){fireEvent.change(screen.getByRole('textbox',{name}),{target:{value}});}
function point(p:string){const [x,y]=p.split(',');fireEvent.keyDown(screen.getByRole('button',{name:`(${x}; ${y})`}),{key:'Enter'});}
it('enters a data set and its range',()=>{const q=open(1,4),[data,r]=q.answer.split('|');change('მონაცემები:',data!);change('გაბნევის დიაპაზონი:',r!);check();correct();});
it('constructs the frequency table and answers the question',()=>{const q=open(2,4),spec=q.interaction;if(!spec||spec.kind!=='frequency-builder')throw Error();const values=q.answer.split('|');spec.categories.forEach((c,i)=>change(`${c}-ის სიხშირე`,values[i]!));change(`${spec.target}-ის სიხშირე:`,values.at(-1)!);check();correct();});
it.each([3,4,10])('plots and answers U16.%s',s=>{const q=open(s,4),[pts,value]=q.answer.split('|');pts!.split(';').forEach(point);check();if(s===3)change('y-ის მნიშვნელობა:',value!);else fireEvent.change(screen.getByRole('combobox',{name:'კორელაცია:'}),{target:{value}});check();correct();});
it('constructs the sample space and counts its outcomes',()=>{const q=open(5,4),spec=q.interaction;if(!spec||spec.kind!=='sample-builder')throw Error();fireEvent.click(screen.getByRole('button',{name:'დაატრიალე'}));spec.labels.forEach(l=>fireEvent.click(screen.getByRole('checkbox',{name:l})));change('შესაძლო შედეგების რაოდენობა:','4');check();correct();});
it('builds a probability bag and submits an equivalent fraction',()=>{const q=open(6,4),spec=q.interaction;if(!spec||spec.kind!=='probability-bag')throw Error();['მწვანე:','ყვითელი:','წითელი:'].forEach((name,i)=>fireEvent.change(screen.getByRole('spinbutton',{name}),{target:{value:spec.counts[i]}}));change('ყვითლის ალბათობა:',q.answer.split('|')[3]!);check();correct();});
it('runs the actual simulated trials and uses their result',()=>{const q=open(7,4);fireEvent.click(screen.getByRole('button',{name:'100 გაგორების სიმულაცია'}));change('ექსპერიმენტული ალბათობა:',q.answer.split('|')[1]!);check();correct();});
it('uses the probability tree and selects the two favourable paths',()=>{open(8,4);fireEvent.click(screen.getByRole('checkbox',{name:'გერბი → საფასური'}));fireEvent.click(screen.getByRole('checkbox',{name:'საფასური → გერბი'}));change('ალბათობა:','0.5');check();correct();});
it('enters two datasets and compares their ranges',()=>{const q=open(9,4),[a,b]=q.answer.split('|');change('მონაცემები A:',a!);change('მონაცემები B:',b!);fireEvent.change(screen.getByRole('combobox',{name:'მეტი დიაპაზონი აქვს:'}),{target:{value:'B'}});check();correct();});
it('accepts an equivalent decimal for probability',()=>{open(6,3);change('ჩაწერე პასუხი','0.5');check();correct();});
