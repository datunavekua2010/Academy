// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import {ChildAccountManager, ChildSignIn, type ChildAccountService} from '../src/child-accounts/ChildAccountReview';
afterEach(cleanup);

it('ships disabled and never collects credentials without an explicitly supplied service',()=>{
 render(<><ChildAccountManager/><ChildSignIn/></>);
 expect(screen.queryByLabelText(/პაროლი/)).toBeNull();
 expect(screen.queryByRole('button',{name:'ანგარიშის შექმნა'})).toBeNull();
 expect(screen.getAllByText(/ჯერ მიუწვდომელია/).length).toBeGreaterThan(0);
 expect(screen.getByText(/ბავშვი საკუთარი ელფოსტის გარეშე შევა/)).toBeTruthy();
 expect(screen.getByText(/პაროლის ნახვა შეუძლებელი იქნება/)).toBeTruthy();
});
it('review form normalizes usernames, avoids exposing passwords, and prevents duplicate submits',async()=>{
 let release!:()=>void;const wait=new Promise<void>(r=>{release=r;});
 const create=vi.fn(async()=>{await wait;});
 const service:ChildAccountService={create,reset:vi.fn(),pendingReset:vi.fn().mockResolvedValue(null),releaseReset:vi.fn().mockResolvedValue(true),list:vi.fn().mockResolvedValue([]),notice:vi.fn().mockResolvedValue({version:'v1',notice:'test '.repeat(25)})};
 render(<ChildAccountManager service={service}/>);
 await screen.findByText(/შეტყობინების ვერსია: v1/);
 fireEvent.click(screen.getByLabelText(/ვაცხადებ, რომ ვარ/));fireEvent.click(screen.getByLabelText(/ვეთანხმები ამ შეტყობინებაში/));
 fireEvent.change(screen.getByLabelText('მოსწავლის სახელი'),{target:{value:'Child'}});
 fireEvent.change(screen.getByLabelText('მომხმარებლის სახელი'),{target:{value:'Child_1'}});
 fireEvent.change(screen.getByLabelText('საწყისი პაროლი'),{target:{value:'long-password'}});
 fireEvent.click(screen.getByRole('button',{name:'ანგარიშის შექმნა'}));
 fireEvent.submit(screen.getByRole('button',{name:'ანგარიშის შექმნა'}).closest('form')!);
 expect(create).toHaveBeenCalledTimes(1);
 expect(create).toHaveBeenCalledWith({name:'Child',username:'child_1',password:'long-password',relationship:'parent',noticeVersion:'v1',declared:true,consented:true});
 expect((screen.getByLabelText('საწყისი პაროლი') as HTMLInputElement).value).toBe('');
 release();await screen.findByText('მოსწავლის ანგარიში შეიქმნა.');
 expect(screen.queryByText('long-password')).toBeNull();
});
it('reset only selects a returned child, and masks and clears the new password',async()=>{
 const reset=vi.fn().mockResolvedValue(undefined);
 const service:ChildAccountService={create:vi.fn(),reset,list:vi.fn().mockResolvedValue([{id:'child-1',name:'Child',username:'child_1'}]),notice:vi.fn().mockResolvedValue({version:'v1',notice:'test '.repeat(25)}),pendingReset:vi.fn().mockResolvedValue(null),releaseReset:vi.fn().mockResolvedValue(true)};
 render(<ChildAccountManager service={service}/>);
 await screen.findByRole('option',{name:'Child · child_1'});
 fireEvent.change(screen.getByLabelText('მოსწავლე'),{target:{value:'child-1'}});
 const input=screen.getByLabelText('ახალი პაროლი') as HTMLInputElement;
 expect(input.type).toBe('password');fireEvent.change(input,{target:{value:'new-password'}});
 fireEvent.click(screen.getByRole('button',{name:'პაროლის განახლება'}));
 await screen.findByText('პაროლი განახლდა.');
 expect(reset).toHaveBeenCalledWith({childId:'child-1',password:'new-password'});expect(input.value).toBe('');
});
it('offers to release a reset that never finished instead of leaving the child locked out',async()=>{
 const reset=vi.fn().mockRejectedValue(new Error('Unavailable'));
 const releaseReset=vi.fn().mockResolvedValue(true);
 const service:ChildAccountService={create:vi.fn(),reset,list:vi.fn().mockResolvedValue([{id:'child-1',name:'Child',username:'child_1'}]),notice:vi.fn().mockResolvedValue({version:'v1',notice:'test '.repeat(25)}),pendingReset:vi.fn().mockResolvedValue({requestId:'22222222-2222-4222-8222-222222222222',releasableAfter:'2026-01-01T00:15:00Z'}),releaseReset};
 render(<ChildAccountManager service={service}/>);
 await screen.findByRole('option',{name:'Child · child_1'});
 fireEvent.change(screen.getByLabelText('მოსწავლე'),{target:{value:'child-1'}});
 fireEvent.change(screen.getByLabelText('ახალი პაროლი'),{target:{value:'new-password'}});
 fireEvent.click(screen.getByRole('button',{name:'პაროლის განახლება'}));
 await screen.findByText('პაროლის შეცვლა ვერ დადასტურდა.');
 const release=await screen.findByRole('button',{name:'დაუსრულებელი შეცვლის გაუქმება'});
 fireEvent.click(release);
 await screen.findByText('დაუსრულებელი შეცვლა გაუქმდა. ბავშვს ისევ შეუძლია შესვლა.');
 expect(releaseReset).toHaveBeenCalledWith('child-1');
});
it('sign-in uses generic errors and clears credentials after failure',async()=>{
 const signIn=vi.fn().mockRejectedValue(new Error('private details'));
 render(<ChildSignIn service={{signIn}}/>);
 fireEvent.change(screen.getByLabelText('მომხმარებლის სახელი'),{target:{value:'Child_1'}});
 const password=screen.getByLabelText('მოსწავლის პაროლი') as HTMLInputElement;
 fireEvent.change(password,{target:{value:'long-password'}});
 fireEvent.click(screen.getByRole('button',{name:'მოსწავლის შესვლა'}));
 await screen.findByRole('alert');
 expect(signIn).toHaveBeenCalledWith({username:'child_1',password:'long-password'});
 expect(password.value).toBe('');expect(screen.queryByText('private details')).toBeNull();
});
it('discards stale child listings after the service is removed',async()=>{
 let release!:(rows:{id:string;name:string;username:string}[])=>void;
 const list=vi.fn(()=>new Promise<{id:string;name:string;username:string}[]>(r=>{release=r;}));
 const {rerender}=render(<ChildAccountManager service={{list,create:vi.fn(),reset:vi.fn(),pendingReset:vi.fn().mockResolvedValue(null),releaseReset:vi.fn().mockResolvedValue(true),notice:vi.fn().mockResolvedValue({version:'v1',notice:'test '.repeat(25)})}}/>);
 rerender(<ChildAccountManager/>);release([{id:'child',name:'Sensitive',username:'child_1'}]);
 await waitFor(()=>expect(screen.queryByText(/Sensitive/)).toBeNull());
});
