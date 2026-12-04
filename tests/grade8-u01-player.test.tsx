// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {G8_U01_TEMPLATES} from '../src/practice/templates/g8-u01-real-numbers';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {saveDraft} from '../src/practice/store';
import {startSession} from '../src/practice/session';
beforeEach(()=>{localStorage.clear();window.location.hash='#/student/practice';window.scrollTo=vi.fn()});
afterEach(()=>{cleanup();localStorage.clear();window.location.hash=''});
it.each([['g8-u01-01-q5','-3'],['g8-u01-08-q4','24']])('accepts the supplied numeric answer for %s in the real player',async(id,value)=>{
 const template=G8_U01_TEMPLATES.find(x=>x.id===id)!;const q=generateFromTemplate(template,{seed:11});const ref={grade:8 as const,topicId:q.topicId,subtopicId:q.subtopicId};saveDraft(startSession(ref,[q]),window.localStorage);render(<StudentApp/>);
 const input=screen.getByLabelText('ჩაწერე პასუხი') as HTMLInputElement;expect(input.getAttribute('pattern')).toBeNull();expect(input.getAttribute('inputmode')).toBe('text');fireEvent.change(input,{target:{value}});fireEvent.submit(input.closest('form')!);expect(input.disabled).toBe(true);expect(document.querySelector('.answer-entry-result')?.className).toContain('is-correct');
 if(id==='g8-u01-08-q4')expect(screen.getByText('17, 18, 19, 20, 21, 22, 23, 24')).toBeTruthy();
});
