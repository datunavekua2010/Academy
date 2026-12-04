// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import {ProgressTrack} from '../src/ui/ProgressTrack';
import {learningStage} from '../src/ui/learningStage';
import {ScoreMeter} from '../src/practice/components/ScoreMeter';
import {ResponseInput} from '../src/lessons/exercises/ResponseInput';
import {Feedback} from '../src/lessons/exercises/Feedback';
import {initialAttempt,submitAnswer} from '../src/lessons/attempt';
import type {Question} from '../src/lessons/types';
import {DiagnosticDialog} from '../src/adaptive/DiagnosticDialog';
afterEach(cleanup);
it('exposes bounded, labelled continuous and segmented progress without inventing completion',()=>{
 const {rerender,container}=render(<ProgressTrack label="კითხვები" value={2} max={4} segments={4} />);
 let bar=screen.getByRole('progressbar',{name:'კითხვები'});expect(bar.getAttribute('aria-valuenow')).toBe('2');expect(bar.getAttribute('aria-valuemax')).toBe('4');expect(container.querySelectorAll('.axi-progress-segments > span')).toHaveLength(4);expect((container.querySelector('.axi-progress-fill') as HTMLElement).style.width).toBe('50%');
 rerender(<ProgressTrack label="კითხვები" value={99} max={4} />);bar=screen.getByRole('progressbar');expect(bar.getAttribute('aria-valuenow')).toBe('4');expect(container.querySelector('.axi-progress-segments')).toBeNull();
});
it('keeps the score meter accessible and truthful',()=>{render(<ScoreMeter score={42} />);const bar=screen.getByRole('progressbar');expect(bar.getAttribute('aria-valuenow')).toBe('42');expect(bar.getAttribute('aria-valuemax')).toBe('100');});
it('adapts presentation only by grade',()=>{expect([1,3,4,7,8].map(learningStage)).toEqual(['early','early','middle','middle','senior']);});
it('offers keyboard-accessible answer choices and marks only the selected verdict',()=>{
 const change=vi.fn();const options=[{id:'a',text:'ერთი'},{id:'b',text:'ორი'}];const {rerender}=render(<ResponseInput response={{type:'choice',options,answer:'b'}} value="" onChange={change} onSubmit={()=>{}} disabled={false} label="პასუხი" />);
 fireEvent.click(screen.getByRole('radio',{name:'ერთი'}));expect(change).toHaveBeenCalledWith('a');
 rerender(<ResponseInput response={{type:'choice',options,answer:'b'}} value="a" onChange={change} onSubmit={()=>{}} disabled={false} verdict="incorrect" label="პასუხი" />);
 expect((screen.getByRole('radio',{name:/ერთი/}) as HTMLInputElement).checked).toBe(true);expect(screen.getByText('არასწორია')).toBeTruthy();expect(screen.queryByText('სწორია')).toBeNull();
});
it('does not reveal a correct answer on an incorrect attempt when a retry remains',()=>{
 const question:Question={hints:[],response:{type:'choice',answer:'b',options:[{id:'a',text:'1'},{id:'b',text:'2'}]},explanation:'1 + 1 = 2',maxAttempts:2};
 const state=submitAnswer(initialAttempt(),question,'practice','a');render(<Feedback question={question} state={state}/>);
 expect(screen.getByText('ჯერ არ არის სწორი')).toBeTruthy();expect(screen.queryByText(/სწორი პასუხი:/)).toBeNull();
});

it('announces diagnostic progress as questions are processed, including skips',()=>{
 render(<DiagnosticDialog onClose={()=>{}} onPractise={()=>true} onSave={()=>true} storage="memory"/>);
 fireEvent.click(screen.getByRole('button',{name:'დაწყება'}));
 expect(screen.getByRole('progressbar',{name:'გავლილი კითხვები'}).getAttribute('aria-valuenow')).toBe('0');
 fireEvent.click(screen.getByRole('button',{name:'გამოტოვება'}));
 expect(screen.getByRole('progressbar',{name:'გავლილი კითხვები'}).getAttribute('aria-valuenow')).toBe('1');
});
