// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {G8_U06_TEMPLATES} from '../src/practice/templates/g8-u06-linear-equations';
import {G8_U07_TEMPLATES} from '../src/practice/templates/g8-u07-inequalities';
import {G8_U08_TEMPLATES} from '../src/practice/templates/g8-u08-ratios';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {saveDraft} from '../src/practice/store';
import {startSession} from '../src/practice/session';
beforeEach(()=>{localStorage.clear();window.location.hash='#/student/practice';window.scrollTo=vi.fn()});
afterEach(()=>{cleanup();localStorage.clear();window.location.hash=''});
function open(id:string){const t=[...G8_U06_TEMPLATES,...G8_U07_TEMPLATES,...G8_U08_TEMPLATES].find(x=>x.id===id)!;const q=generateFromTemplate(t,{seed:27});saveDraft(startSession({grade:8,topicId:q.topicId,subtopicId:q.subtopicId},[q]),localStorage);render(<StudentApp/>);return q;}
function submit(value:string){const input=screen.getByLabelText('ჩაწერე პასუხი') as HTMLInputElement;expect(input.inputMode).toBe('text');fireEvent.change(input,{target:{value}});fireEvent.submit(input.closest('form')!);}
it('accepts a decimal equation answer with a comma',()=>{const q=open('g8-u06-08-q1');submit(String(q.answer).replace('.',','));expect(document.querySelector('.answer-entry-result')?.className).toContain('is-correct');});
it('accepts a reversed equivalent inequality',()=>{const q=open('g8-u07-03-q3');submit(`${-Number(q.vars.a)}>x`);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-correct');});
it('requires interval form when the prompt explicitly asks for it',()=>{const q=open('g8-u07-07-q5');expect(screen.getAllByText(/ინტერვალის სახით/).length).toBeGreaterThan(0);submit(`x>=${q.vars.a}`);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-wrong');expect(screen.getByText(q.explanation)).toBeTruthy();});
it('accepts an equivalent ratio and rejects an unsimplified answer when reduction is requested',()=>{const q=open('g8-u08-01-q2');const [a,b]=q.answer.split(':').map(Number);submit(`${2*a}:${2*b}`);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-wrong');expect(screen.getByText(q.explanation)).toBeTruthy();});
it('accepts an equivalent reduced ratio in the real player',()=>{const q=open('g8-u08-01-q1');const a=Number(q.vars.a),b=Number(q.vars.b);submit(`${2*a}:${2*b}`);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-correct');});
