// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import {ChildAccountFailure, ChildAccountManager, ChildSignIn, type ChildAccountService} from '../src/child-accounts/ChildAccountReview';
afterEach(cleanup);

const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const base=(overrides:Partial<ChildAccountService>={}):ChildAccountService=>({
 create:vi.fn().mockResolvedValue(undefined),reset:vi.fn(),pendingReset:vi.fn().mockResolvedValue(null),releaseReset:vi.fn().mockResolvedValue(true),
 list:vi.fn().mockResolvedValue([]),notice:vi.fn().mockResolvedValue({version:'v1',notice:'test '.repeat(25)}),reauthenticate:vi.fn().mockResolvedValue(undefined),
 ...overrides
});
const fill=async()=>{
 await screen.findByText(/ვერსია: v1/);
 fireEvent.change(screen.getByLabelText('ბავშვის სახელი'),{target:{value:'Child'}});
 fireEvent.change(screen.getByLabelText('მომხმარებლის სახელი (არა ელფოსტა)'),{target:{value:'Child_1'}});
 fireEvent.change(screen.getByLabelText('პაროლი'),{target:{value:'long-password'}});
 fireEvent.change(screen.getByLabelText('პაროლის დადასტურება'),{target:{value:'long-password'}});
 fireEvent.change(screen.getByLabelText('ბავშვის კლასი'),{target:{value:'3'}});
 fireEvent.click(screen.getByLabelText('წავიკითხე და გავიგე თანხმობის შეტყობინება'));
 fireEvent.click(screen.getByLabelText('ვარ ბავშვის მშობელი ან კანონიერი მეურვე და ვაძლევ თანხმობას'));
};

it('ships without collecting credentials when no service is supplied',()=>{
 render(<><ChildAccountManager/><ChildSignIn/></>);
 expect(screen.queryByLabelText('პაროლი')).toBeNull();
 expect(screen.queryByRole('button',{name:'ანგარიშის შექმნა'})).toBeNull();
 expect(screen.getByText(/ბავშვის ანგარიშის შექმნა ამ გარემოში ჩართული არ არის/)).toBeTruthy();
 expect(screen.queryByText(/ეს ფუნქცია ჯერ მიუწვდომელია/)).toBeNull();
});

it('renders the database notice, starts both consent boxes unchecked, and submits one request uuid',async()=>{
 let release!:()=>void;const wait=new Promise<void>(r=>{release=r;});
 const create=vi.fn(async()=>{await wait;});
 const service=base({create});
 render(<ChildAccountManager service={service}/>);
 await screen.findByText(/ვერსია: v1/);
 const boxes=screen.getAllByRole('checkbox') as HTMLInputElement[];
 expect(boxes).toHaveLength(2);
 expect(boxes.every(box=>box.checked)).toBe(false);
 expect(screen.getByLabelText('მომხმარებლის სახელი (არა ელფოსტა)')).toBeTruthy();
 expect(screen.getByText(/ელფოსტის მისამართი არ არის/)).toBeTruthy();
 await fill();
 fireEvent.click(screen.getByRole('button',{name:'ანგარიშის შექმნა'}));
 expect(create).toHaveBeenCalledTimes(1);
 const input=create.mock.calls[0][0];
 expect(input).toMatchObject({name:'Child',username:'child_1',password:'long-password',relationship:'parent',noticeVersion:'v1',grade:3,declared:true,consented:true});
 expect(input.requestId).toMatch(UUID);
 fireEvent.submit(screen.getByRole('button',{name:'ანგარიშის შექმნა'}).closest('form')!);
 expect(create).toHaveBeenCalledTimes(1);
 release();await screen.findByText(/ბავშვის ანგარიში შეიქმნა/);
 expect(screen.getByText('child_1')).toBeTruthy();
 expect(screen.queryByText('long-password')).toBeNull();
 expect((screen.getByLabelText('პაროლი') as HTMLInputElement).value).toBe('');
});

it('keeps the form and reuses the same uuid after a network failure, and starts a new attempt after an edit',async()=>{
 const create=vi.fn().mockRejectedValueOnce(new ChildAccountFailure('network')).mockResolvedValueOnce(undefined).mockResolvedValueOnce(undefined);
 const service=base({create});
 render(<ChildAccountManager service={service}/>);
 await fill();
 fireEvent.click(screen.getByRole('button',{name:'ანგარიშის შექმნა'}));
 await screen.findByText(/სერვერთან დაკავშირება ვერ მოხერხდა/);
 expect((screen.getByLabelText('ბავშვის სახელი') as HTMLInputElement).value).toBe('Child');
 expect((screen.getByLabelText('პაროლი') as HTMLInputElement).value).toBe('long-password');
 const first=create.mock.calls[0][0].requestId;
 expect(first).toMatch(UUID);
 fireEvent.click(screen.getByRole('button',{name:'ანგარიშის შექმნა'}));
 await waitFor(()=>expect(create).toHaveBeenCalledTimes(2));
 expect(create.mock.calls[1][0].requestId).toBe(first);
 await screen.findByText(/ბავშვის ანგარიში შეიქმნა/);
 // A new form after success is a new attempt.
 fireEvent.change(screen.getByLabelText('ბავშვის სახელი'),{target:{value:'Second'}});
 fireEvent.change(screen.getByLabelText('მომხმარებლის სახელი (არა ელფოსტა)'),{target:{value:'second_1'}});
 fireEvent.change(screen.getByLabelText('პაროლი'),{target:{value:'long-password'}});
 fireEvent.change(screen.getByLabelText('პაროლის დადასტურება'),{target:{value:'long-password'}});
 fireEvent.change(screen.getByLabelText('ბავშვის კლასი'),{target:{value:'3'}});
 fireEvent.click(screen.getByLabelText('წავიკითხე და გავიგე თანხმობის შეტყობინება'));
 fireEvent.click(screen.getByLabelText('ვარ ბავშვის მშობელი ან კანონიერი მეურვე და ვაძლევ თანხმობას'));
 fireEvent.click(screen.getByRole('button',{name:'ანგარიშის შექმნა'}));
 await waitFor(()=>expect(create).toHaveBeenCalledTimes(3));
 expect(create.mock.calls[2][0].requestId).not.toBe(first);
});

it('asks for a step-up sign-in on a stale attestation without discarding the form',async()=>{
 const create=vi.fn().mockRejectedValue(new ChildAccountFailure('recent-auth'));
 const reauthenticate=vi.fn().mockResolvedValue(undefined);
 render(<ChildAccountManager service={base({create,reauthenticate})}/>);
 await fill();
 fireEvent.click(screen.getByRole('button',{name:'ანგარიშის შექმნა'}));
 await screen.findByText(/უსაფრთხოებისთვის გთხოვთ ხელახლა შეხვიდეთ/);
 expect(screen.queryByText(/unavailable/i)).toBeNull();
 fireEvent.click(screen.getByRole('button',{name:'ხელახლა შესვლა'}));
 const reauthForm=screen.getByRole('button',{name:'შესვლა და გაგრძელება'}).closest('form')!;
 fireEvent.change(within(reauthForm).getByLabelText('ელფოსტა'),{target:{value:'parent@example.com'}});
 fireEvent.change(within(reauthForm).getByLabelText('პაროლი'),{target:{value:'parent-password'}});
 fireEvent.click(screen.getByRole('button',{name:'შესვლა და გაგრძელება'}));
 await waitFor(()=>expect(reauthenticate).toHaveBeenCalledWith({email:'parent@example.com',password:'parent-password'}));
 await screen.findByText(/ხელახლა შეხვედით სისტემაში/);
 expect((screen.getByLabelText('ბავშვის სახელი') as HTMLInputElement).value).toBe('Child');
 expect((screen.getByLabelText('მომხმარებლის სახელი (არა ელფოსტა)') as HTMLInputElement).value).toBe('Child_1');
});

it('reports an origin-style rejection without exposing the gateway body',async()=>{
 render(<ChildAccountManager service={base({create:vi.fn().mockRejectedValue(new ChildAccountFailure('unavailable'))})}/>);
 await fill();
 fireEvent.click(screen.getByRole('button',{name:'ანგარიშის შექმნა'}));
 await screen.findByText(/ეს მოქმედება ახლა ვერ შესრულდა/);
 expect(screen.queryByText(/unavailable/i)).toBeNull();
 expect(screen.queryByRole('button',{name:'ხელახლა შესვლა'})).toBeNull();
});

it('blocks submission for an unsupported relationship',async()=>{
 render(<ChildAccountManager service={base()}/>);
 await fill();
 fireEvent.change(screen.getByLabelText('თქვენი კავშირი ბავშვთან'),{target:{value:'other'}});
 await screen.findByText(/მხოლოდ მშობლის ან კანონიერი მეურვის მიერ/);
 expect((screen.getByRole('button',{name:'ანგარიშის შექმნა'}) as HTMLButtonElement).disabled).toBe(true);
});

it('reset only selects a returned child, and masks and clears the new password',async()=>{
 const reset=vi.fn().mockResolvedValue(undefined);
 render(<ChildAccountManager service={base({reset,list:vi.fn().mockResolvedValue([{id:'child-1',name:'Child',username:'child_1'}])})}/>);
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
 render(<ChildAccountManager service={base({reset,releaseReset,list:vi.fn().mockResolvedValue([{id:'child-1',name:'Child',username:'child_1'}]),pendingReset:vi.fn().mockResolvedValue({requestId:'22222222-2222-4222-8222-222222222222',releasableAfter:'2026-01-01T00:15:00Z'})})}/>);
 await screen.findByRole('option',{name:'Child · child_1'});
 fireEvent.change(screen.getByLabelText('მოსწავლე'),{target:{value:'child-1'}});
 fireEvent.change(screen.getByLabelText('ახალი პაროლი'),{target:{value:'new-password'}});
 fireEvent.click(screen.getByRole('button',{name:'პაროლის განახლება'}));
 await screen.findByText('პაროლის შეცვლა ვერ დადასტურდა.');
 fireEvent.click(await screen.findByRole('button',{name:'დაუსრულებელი შეცვლის გაუქმება'}));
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
 const {rerender}=render(<ChildAccountManager service={base({list})}/>);
 rerender(<ChildAccountManager/>);release([{id:'child',name:'Sensitive',username:'child_1'}]);
 await waitFor(()=>expect(screen.queryByText(/Sensitive/)).toBeNull());
});
