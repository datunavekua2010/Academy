// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Diagnostic } from '../src/learning-path/Diagnostic';

afterEach(cleanup);
it('resumes a server diagnostic, submits one answer and freezes the path on finish', async () => {
 const question={status:'in_progress',runId:'run',answered:0,total:1,question:{id:'q1',prompt:'2 + 2 = ?',options:['3','4']}};
 const rpc=vi.fn(async (_name: string, args: {p_op: string}) => {
  if(args.p_op==='read') return { data: question, error:null };
  if(args.p_op==='answer') return { data: {...question,answered:1,question:null}, error:null };
  return { data:{status:'finished',cycleId:'cycle'},error:null };
 });
 const done=vi.fn();
 render(<Diagnostic client={{ rpc } as never} onFinished={done} />);
 expect(await screen.findByText('2 + 2 = ?')).toBeTruthy();
 fireEvent.click(screen.getByRole('radio',{name:'4'}));
 fireEvent.click(screen.getByRole('button',{name:'პასუხის შენახვა'}));
 expect(await screen.findByText(/ყველა პასუხი შენახულია/)).toBeTruthy();
 expect(rpc).toHaveBeenCalledWith('student_diagnostic',{p_op:'answer',p_question:'q1',p_choice:'4'});
 fireEvent.click(screen.getByRole('button',{name:'გზის შექმნა'}));
 await waitFor(() => expect(done).toHaveBeenCalledOnce());
});
