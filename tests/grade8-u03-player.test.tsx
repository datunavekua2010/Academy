// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {G8_U03_TEMPLATES} from '../src/practice/templates/g8-u03-roots-scientific';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {saveDraft} from '../src/practice/store';
import {startSession} from '../src/practice/session';
beforeEach(()=>{localStorage.clear();window.location.hash='#/student/practice';window.scrollTo=vi.fn()});
afterEach(()=>{cleanup();localStorage.clear();window.location.hash=''});
function open(id:string){const t=G8_U03_TEMPLATES.find(x=>x.id===id)!;const q=generateFromTemplate(t,{seed:27});saveDraft(startSession({grade:8,topicId:q.topicId,subtopicId:q.subtopicId},[q]),localStorage);render(<StudentApp/>);return q;}
it('accepts normalized e-notation in the real practice player',()=>{const q=open('g8-u03-07-q1');const input=screen.getByLabelText('ჩაწერე პასუხი') as HTMLInputElement;expect(input.inputMode).toBe('text');expect(screen.getByText(/4.5e5/)).toBeTruthy();fireEvent.change(input,{target:{value:`${Number(q.vars.c)/10}e${q.vars.e}`}});fireEvent.submit(input.closest('form')!);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-correct');});
it('rejects an equivalent but non-normalized result and explains the answer',()=>{const q=open('g8-u03-07-q1');const input=screen.getByLabelText('ჩაწერე პასუხი') as HTMLInputElement;fireEvent.change(input,{target:{value:`${q.vars.c}e${Number(q.vars.e)-1}`}});fireEvent.submit(input.closest('form')!);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-wrong');expect(screen.getByText(q.explanation)).toBeTruthy();});
it('accepts a different valid integer inside root bounds',()=>{const q=open('g8-u03-05-q4');const input=screen.getByLabelText('ჩაწერე პასუხი') as HTMLInputElement;fireEvent.change(input,{target:{value:String((Number(q.vars.k)+1)**2-1)}});fireEvent.submit(input.closest('form')!);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-correct');});
