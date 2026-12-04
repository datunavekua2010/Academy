// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,render,screen,waitFor,within} from '@testing-library/react';
import {FoundationPractice} from '../src/lessons/FoundationPractice';
import {GRADE4_HOMEWORK,grade4FollowupId} from '../src/lessons/grade4Foundations';
vi.mock('../src/student/session',()=>({useStudentSession:()=>({mode:'test'})}));
vi.mock('../src/practice/PracticeProvider',()=>({usePractice:()=>({startPractice:vi.fn(),session:null})}));
beforeEach(()=>localStorage.clear());afterEach(()=>{cleanup();localStorage.clear()});
describe('Grade 4 continuation homework',()=>{it.each(['g4-u28-l1','g4-u28-l2','g4-u28-l3','g4-u28-l4'])('creates the exact bank followups in preview for %s',async id=>{render(<FoundationPractice lessonId={id} results={{}}/>);await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').map((row:{lessonId:string})=>row.lessonId)).toEqual(GRADE4_HOMEWORK[id].map(s=>grade4FollowupId(id,s))));expect(within(screen.getByRole('list')).getAllByRole('button')).toHaveLength(GRADE4_HOMEWORK[id].length);});});
