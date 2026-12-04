// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {G8_U04_TEMPLATES} from '../src/practice/templates/g8-u04-polynomials';
import {G8_U05_TEMPLATES} from '../src/practice/templates/g8-u05-identities';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {saveDraft} from '../src/practice/store';
import {startSession} from '../src/practice/session';
beforeEach(()=>{localStorage.clear();window.location.hash='#/student/practice';window.scrollTo=vi.fn()});
afterEach(()=>{cleanup();localStorage.clear();window.location.hash=''});
function open(id:string){const t=[...G8_U04_TEMPLATES,...G8_U05_TEMPLATES].find(x=>x.id===id)!;const q=generateFromTemplate(t,{seed:27});saveDraft(startSession({grade:8,topicId:q.topicId,subtopicId:q.subtopicId},[q]),localStorage);render(<StudentApp/>);return q;}
function submit(value:string){const input=screen.getByLabelText('ჩაწერე პასუხი') as HTMLInputElement;expect(input.inputMode).toBe('text');fireEvent.change(input,{target:{value}});fireEvent.submit(input.closest('form')!);}
it('accepts reordered equivalent polynomial terms',()=>{const q=open('g8-u04-03-q2');submit(`${Number(q.vars.b)-Number(q.vars.d)}y+${Number(q.vars.a)+Number(q.vars.c)}x`);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-correct');});
it('accepts swapped factors',()=>{const q=open('g8-u05-07-q1');expect(screen.getByText(/ჩაწერე ნამრავლის სახით/)).toBeTruthy();submit(`(x+${q.vars.b})(x+${q.vars.a})`);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-correct');});
it('rejects an expanded response to a factorization question with an explanation',()=>{const q=open('g8-u05-07-q1');submit(`x^2+${Number(q.vars.a)+Number(q.vars.b)}x+${Number(q.vars.a)*Number(q.vars.b)}`);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-wrong');expect(screen.getByText(q.explanation)).toBeTruthy();});
