// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {G8_U02_TEMPLATES} from '../src/practice/templates/g8-u02-exponents';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {saveDraft} from '../src/practice/store';
import {startSession} from '../src/practice/session';
beforeEach(()=>{localStorage.clear();window.location.hash='#/student/practice';window.scrollTo=vi.fn()});
afterEach(()=>{cleanup();localStorage.clear();window.location.hash=''});
function open(id:string){const t=G8_U02_TEMPLATES.find(x=>x.id===id)!;const q=generateFromTemplate(t,{seed:27});saveDraft(startSession({grade:8,topicId:q.topicId,subtopicId:q.subtopicId},[q]),localStorage);render(<StudentApp/>);return q;}
it('accepts an equivalent symbolic form in the real player',()=>{const q=open('g8-u02-06-q3');const input=screen.getByLabelText('ჩაწერე პასუხი') as HTMLInputElement;expect(input.inputMode).toBe('text');expect(screen.getByText(/გამოიყენე \^ ხარისხისთვის/)).toBeTruthy();fireEvent.change(input,{target:{value:`a^${q.vars.n}*b^(-${q.vars.n})`}});fireEvent.submit(input.closest('form')!);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-correct');expect(screen.getByText('სწორია!')).toBeTruthy();});
it('shows the correct key and a Georgian explanation for an incorrect answer',()=>{const q=open('g8-u02-09-q2');const input=screen.getByLabelText('ჩაწერე პასუხი') as HTMLInputElement;fireEvent.change(input,{target:{value:'a^99'}});fireEvent.submit(input.closest('form')!);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-wrong');expect(screen.getByText(q.explanation)).toBeTruthy();});
it('enforces a positive-exponent rewrite in the player',()=>{const q=open('g8-u02-08-q1');const input=screen.getByLabelText('ჩაწერე პასუხი') as HTMLInputElement;fireEvent.change(input,{target:{value:`${q.vars.b}^-${q.vars.n}`}});fireEvent.submit(input.closest('form')!);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-wrong');});
