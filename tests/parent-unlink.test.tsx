// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import type {SupabaseClient} from '@supabase/supabase-js';
import {ParentUnlink} from '../src/parent/ParentUnlink';
const parent='00000000-0000-4000-8000-000000000001',student='00000000-0000-4000-8000-000000000002';
afterEach(cleanup);
it('asks for confirmation and calls the real parent unlink RPC, then refreshes the list',async()=>{
 const rpc=vi.fn().mockResolvedValue({data:'unlinked',error:null}),getUser=vi.fn().mockResolvedValue({data:{user:{id:parent}},error:null}),onUnlinked=vi.fn();
 const client={rpc,auth:{getUser}} as unknown as SupabaseClient;
 render(<ParentUnlink client={client} parentId={parent} child={{studentId:student,name:'Child',grade:3}} onUnlinked={onUnlinked}/>);
 fireEvent.click(screen.getByRole('button',{name:'კავშირის გაუქმება'}));expect(screen.getByText(/ეს არ შლის/)).toBeTruthy();expect(rpc).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole('button',{name:'კავშირის გაუქმების დადასტურება'}));await waitFor(()=>expect(onUnlinked).toHaveBeenCalledOnce());
 expect(rpc).toHaveBeenCalledWith('parent_unlink_child',{p_request:expect.any(String),p_student:student});expect(getUser).toHaveBeenCalledTimes(2);
});
it('reuses the exact request after an uncertain result',async()=>{
 const rpc=vi.fn().mockResolvedValueOnce({data:null,error:{message:'network'}}).mockResolvedValueOnce({data:'unlinked',error:null}),onUnlinked=vi.fn();
 const client={rpc,auth:{getUser:vi.fn().mockResolvedValue({data:{user:{id:parent}},error:null})}} as unknown as SupabaseClient;
 render(<ParentUnlink client={client} parentId={parent} child={{studentId:student,name:'Child',grade:null}} onUnlinked={onUnlinked}/>);
 fireEvent.click(screen.getByRole('button',{name:'კავშირის გაუქმება'}));fireEvent.click(screen.getByRole('button',{name:'კავშირის გაუქმების დადასტურება'}));
 await screen.findByRole('alert');fireEvent.click(screen.getByRole('button',{name:'იგივე მოთხოვნის გამეორება'}));await waitFor(()=>expect(onUnlinked).toHaveBeenCalledOnce());
 expect(rpc.mock.calls[1]).toEqual(rpc.mock.calls[0]);
});
it('does not invoke the RPC if the current user changed',async()=>{
 const rpc=vi.fn(),onUnlinked=vi.fn();const client={rpc,auth:{getUser:vi.fn().mockResolvedValue({data:{user:{id:student}},error:null})}} as unknown as SupabaseClient;
 render(<ParentUnlink client={client} parentId={parent} child={{studentId:student,name:'Child',grade:null}} onUnlinked={onUnlinked}/>);
 fireEvent.click(screen.getByRole('button',{name:'კავშირის გაუქმება'}));fireEvent.click(screen.getByRole('button',{name:'კავშირის გაუქმების დადასტურება'}));await screen.findByRole('alert');expect(rpc).not.toHaveBeenCalled();expect(onUnlinked).not.toHaveBeenCalled();
});
