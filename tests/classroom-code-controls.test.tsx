// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { StudentCodeControls, TeacherCodeControls } from '../src/classrooms/ClassroomCodeControls';
import type { StudentJoinResult } from '../src/classrooms/codeService';
afterEach(() => cleanup());
it('does not pretend to create or join codes when the backend is not ready', () => {
  render(<><TeacherCodeControls classroomId="room" revision={1} service={null} /><StudentCodeControls service={null} /></>);
  expect(screen.getByRole('button',{name:'კოდის შექმნა'}).matches(':disabled')).toBe(true);
  expect(screen.getByRole('button',{name:'მოთხოვნის გაგზავნა'}).matches(':disabled')).toBe(true);
  expect(screen.queryByText(/მოთხოვნა გაიგზავნა/)).toBeNull();
  expect(screen.queryByText('გაწევრიანების მოთხოვნები')).toBeNull();
});
it('passes tutor expiry and capacity only to the connected service, and handles creation and revocation', async () => {
  const service={status:vi.fn(async()=>({capacity:15,activeStudents:2,needsReview:false,expiresAt:null})),create:vi.fn(async()=>({code:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'})),revoke:vi.fn(async()=>{}),requests:vi.fn(async()=>[]),decide:vi.fn(async()=>{})};
  render(<TeacherCodeControls classroomId="class-id" revision={4} service={service} />);
  expect(await screen.findByText(/მოსწავლეები: 2/)).toBeTruthy();
  expect(await screen.findByText('მოლოდინში მოთხოვნები არ არის.')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('კოდის მოქმედების ბოლო თარიღი'),{target:{value:'2027-01-01'}});
  fireEvent.change(screen.getByLabelText('მოსწავლეების მაქსიმალური რაოდენობა'),{target:{value:'15'}});
  fireEvent.click(screen.getByRole('button',{name:'კოდის შექმნა'}));
  expect(await screen.findByText('ABCDEFGHIJKLMNOPQRSTUVWXYZ')).toBeTruthy();
  expect(service.create).toHaveBeenCalledWith({classroomId:'class-id',revision:4,expiresOn:'2027-01-01',capacity:15});
  fireEvent.click(screen.getByRole('button',{name:'კოდის კოპირება'}));
  expect(await screen.findByText('მონიშნეთ კოდი და დააკოპირეთ ხელით.')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'კოდის გაუქმება'}));
  expect(await screen.findByText('კოდი გაუქმებულია.')).toBeTruthy(); expect(screen.queryByText('ABCDEFGHIJKLMNOPQRSTUVWXYZ')).toBeNull();
});
it('shows pending requests and approves or rejects them after service confirmation', async () => {
  const requests=vi.fn()
    .mockResolvedValueOnce([
      {id:'req-1',studentId:'s-1',name:'ნინო',requestedAt:'2027-03-05T10:00:00Z'},
      {id:'req-2',studentId:'s-2',name:'გიორგი',requestedAt:'2027-03-05T11:00:00Z'},
    ])
    .mockResolvedValueOnce([{id:'req-2',studentId:'s-2',name:'გიორგი',requestedAt:'2027-03-05T11:00:00Z'}])
    .mockResolvedValueOnce([]);
  const status=vi.fn(async()=>({capacity:15,activeStudents:2,needsReview:false,expiresAt:null}));
  const decide=vi.fn(async()=>{});
  const onChanged=vi.fn();
  render(<TeacherCodeControls classroomId="class-id" revision={4} service={{status,create:vi.fn(),revoke:vi.fn(),requests,decide}} onChanged={onChanged} />);
  const first = (await screen.findByText('ნინო')).closest('li')!;
  const second = screen.getByText('გიორგი').closest('li')!;
  fireEvent.click(within(first).getByRole('button',{name:'დადასტურება'}));
  await waitFor(()=>expect(decide).toHaveBeenCalledWith('req-1',true));
  expect(await screen.findByText('მოთხოვნა დადასტურებულია. მოსწავლე კლასში დაემატა.')).toBeTruthy();
  expect(onChanged).toHaveBeenCalledTimes(1);
  await waitFor(()=>expect(screen.queryByText('ნინო')).toBeNull());
  const remaining = screen.getByText('გიორგი').closest('li')!;
  fireEvent.click(within(remaining).getByRole('button',{name:'უარყოფა'}));
  await waitFor(()=>expect(decide).toHaveBeenCalledWith('req-2',false));
  expect(await screen.findByText('მოთხოვნა უარყოფილია.')).toBeTruthy();
  expect(await screen.findByText('მოლოდინში მოთხოვნები არ არის.')).toBeTruthy();
  expect(onChanged).toHaveBeenCalledTimes(2);
  expect(status.mock.calls.length).toBeGreaterThan(1);
});
it('submits a join request only after real service confirmation, normalizes code, and fails closed on errors', async () => {
  const join=vi.fn(async():Promise<StudentJoinResult>=>'requested'); render(<StudentCodeControls service={{join}} />);
  fireEvent.change(screen.getByLabelText('კლასის კოდი'),{target:{value:'abcde-fghij-klmno-pqrst-uvwxyz'}});
  fireEvent.click(screen.getByRole('button',{name:'მოთხოვნის გაგზავნა'}));
  await waitFor(()=>expect(join).toHaveBeenCalledWith('ABCDEFGHIJKLMNOPQRSTUVWXYZ'));
  expect(await screen.findByText('მოთხოვნა გაიგზავნა. მასწავლებელი უნდა დაადასტუროს.')).toBeTruthy();
  join.mockRejectedValueOnce(new Error('denied'));
  fireEvent.change(screen.getByLabelText('კლასის კოდი'),{target:{value:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'}});
  fireEvent.click(screen.getByRole('button',{name:'მოთხოვნის გაგზავნა'}));
  expect(await screen.findByRole('alert')).toBeTruthy(); expect(screen.queryByText('მოთხოვნა გაიგზავნა. მასწავლებელი უნდა დაადასტუროს.')).toBeNull();
  join.mockResolvedValueOnce('pending');
  fireEvent.change(screen.getByLabelText('კლასის კოდი'),{target:{value:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'}});
  fireEvent.click(screen.getByRole('button',{name:'მოთხოვნის გაგზავნა'}));
  expect(await screen.findByText('მოთხოვნა უკვე გაგზავნილია. დაელოდე მასწავლებლის დადასტურებას.')).toBeTruthy();
  join.mockResolvedValueOnce('member');
  fireEvent.change(screen.getByLabelText('კლასის კოდი'),{target:{value:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'}});
  fireEvent.click(screen.getByRole('button',{name:'მოთხოვნის გაგზავნა'}));
  expect(await screen.findByText('შენ უკვე ხარ ამ კლასში.')).toBeTruthy();
});
