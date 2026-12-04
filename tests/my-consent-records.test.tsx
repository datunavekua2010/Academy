// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import type {SupabaseClient} from '@supabase/supabase-js';
import {MyConsentRecords} from '../src/parent-consent/MyConsentRecords';
const parent='00000000-0000-4000-8000-000000000001',child='00000000-0000-4000-8000-000000000002';
afterEach(cleanup);
it('allows the original parent to view and explicitly withdraw a record even after link loss',async()=>{
 const getUser=vi.fn().mockResolvedValue({data:{user:{id:parent}},error:null});
 const rpc=vi.fn(async(name:string)=>name==='review_my_consent_records'?{data:[{student_id:child,purpose:'practice',version:'v1',state:'granted',revision:1,changed_at:'2026-01-01T00:00:00Z',withdrawn_at:null}],error:null}:{data:2,error:null});
 render(<MyConsentRecords client={{auth:{getUser},rpc} as unknown as SupabaseClient} parentId={parent}/>);
 await screen.findByText(`ბავშვის ანგარიშის ნომერი: ${child}`);const button=screen.getByRole('button',{name:'თანხმობის გამოთხოვა'}) as HTMLButtonElement;expect(button.disabled).toBe(true);
 fireEvent.click(screen.getByRole('checkbox'));fireEvent.click(button);
 await waitFor(()=>expect(rpc).toHaveBeenCalledWith('review_consent_change',expect.objectContaining({p_expected_parent:parent,p_student:child,p_action:'withdraw',p_expected_revision:1,p_confirmed:true})));
});
it('fails closed if the signed-in user changes',async()=>{
 const rpc=vi.fn();const getUser=vi.fn().mockResolvedValue({data:{user:{id:child}},error:null});
 render(<MyConsentRecords client={{auth:{getUser},rpc} as unknown as SupabaseClient} parentId={parent}/>);
 await screen.findByRole('alert');expect(rpc).not.toHaveBeenCalled();
});
