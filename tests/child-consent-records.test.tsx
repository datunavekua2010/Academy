// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';import type {SupabaseClient} from '@supabase/supabase-js';
import {ChildConsentRecords} from '../src/child-accounts/ChildConsentRecords';
const parent='00000000-0000-4000-8000-000000000001',child='00000000-0000-4000-8000-000000000002';
afterEach(cleanup);
it('lists own consent and requires explicit confirmation before withdrawal',async()=>{
 let withdrawn=false;const rpc=vi.fn(async(name:string)=>name==='child_account_my_consents'?{data:[{child_id:child,child_name:'Child',notice_version:'v1',state:withdrawn?'withdrawn':'granted',revision:withdrawn?2:1}],error:null}:(withdrawn=true,{data:2,error:null}));
 const client={rpc,auth:{getUser:vi.fn().mockResolvedValue({data:{user:{id:parent}},error:null})}} as unknown as SupabaseClient;
 render(<ChildConsentRecords client={client} parentId={parent}/>);await screen.findByText(/Child · v1/);fireEvent.click(screen.getByRole('button',{name:'თანხმობის მართვა'}));
 expect((screen.getByRole('button',{name:'თანხმობის გამოთხოვა'}) as HTMLButtonElement).disabled).toBe(true);fireEvent.click(screen.getByLabelText('ვადასტურებ თანხმობის გამოთხოვას.'));fireEvent.click(screen.getByRole('button',{name:'თანხმობის გამოთხოვა'}));
 await waitFor(()=>expect(screen.getByText(/თანხმობა გამოთხოვილია/)).toBeTruthy());expect(rpc).toHaveBeenCalledWith('child_account_withdraw',{p_request:expect.any(String),p_child:child,p_revision:1,p_confirmed:true});
});
it('does not load records for a different current account',async()=>{
 const rpc=vi.fn(),client={rpc,auth:{getUser:vi.fn().mockResolvedValue({data:{user:{id:child}},error:null})}} as unknown as SupabaseClient;
 render(<ChildConsentRecords client={client} parentId={parent}/>);await screen.findByRole('alert');expect(rpc).not.toHaveBeenCalled();
});
