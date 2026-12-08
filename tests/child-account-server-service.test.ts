import {expect,it,vi} from 'vitest';
import type {SupabaseClient} from '@supabase/supabase-js';
import {createSupabaseChildService} from '../server/child-account-service';
const parent='00000000-0000-4000-8000-000000000001',child='00000000-0000-4000-8000-000000000002',requestId='00000000-0000-4000-8000-000000000003',email='a'.repeat(32)+'@child.invalid';
const input={requestId,name:'Child',username:'child_1',password:'long-password',relationship:'parent' as const,noticeVersion:'v1',grade:3,declared:true as const,consented:true as const};
const setup=()=>{
 const rpc=vi.fn(async(name:string)=>name==='child_account_reserve'?{data:[{child_id:child,internal_email:email,state:'reserved'}],error:null}:name==='child_account_finish'?{data:'ready',error:null}:name==='child_account_login_target'?{data:[{id:child,internal_email:email}],error:null}:name==='child_account_list'?{data:[],error:null}:{data:true,error:null});
 const createUser=vi.fn().mockResolvedValue({data:{user:{id:child,email,email_confirmed_at:'yes',banned_until:new Date(Date.now()+86400000).toISOString()}},error:null});
 const updateUserById=vi.fn().mockImplementation(async(_id:string,values:Record<string,unknown>)=>({data:{user:{id:child,...(values.password?{banned_until:new Date(Date.now()+86400000).toISOString()}:{})}},error:null}));
 const signInWithPassword=vi.fn().mockResolvedValue({data:{user:{id:child},session:{access_token:'access',refresh_token:'refresh'}},error:null});
 const privileged={rpc,auth:{admin:{createUser,updateUserById}}} as unknown as SupabaseClient;
 const publicClient={auth:{signInWithPassword}} as unknown as SupabaseClient;
 return {rpc,createUser,updateUserById,signInWithPassword,service:createSupabaseChildService(privileged,publicClient,async()=>null)};
};
it('creates through verified consent, single claim, banned Auth user, DB finish, then activation',async()=>{
 const x=setup();await x.service.create(parent,input);expect(x.rpc.mock.calls.map(c=>c[0])).toEqual(['child_account_reserve','child_account_claim','child_account_finish','child_account_mark_active','child_account_reset_check','set_child_grade']);
 expect(x.createUser).toHaveBeenCalledWith({id:child,email,password:expect.stringMatching(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])[A-Za-z0-9]{32,}$/),email_confirm:true,ban_duration:'8760h',user_metadata:{terms_accepted:'true',terms_version:input.noticeVersion,role:'student'}});expect(x.createUser.mock.calls[0][0].password).not.toBe(input.password);expect(x.updateUserById).toHaveBeenCalledWith(child,{password:input.password});
 expect(x.updateUserById).toHaveBeenCalledWith(child,{ban_duration:'none'});expect(JSON.stringify(x.rpc.mock.calls)).not.toContain(input.password);
});
it('fails closed on an uncertain claim and never calls the Auth provider',async()=>{
 const x=setup();x.rpc.mockImplementation(async(name:string)=>name==='child_account_reserve'?{data:[{child_id:child,internal_email:email,state:'claimed'}],error:null}:{data:true,error:null});
 await expect(x.service.create(parent,input)).rejects.toThrow('Unavailable');expect(x.createUser).not.toHaveBeenCalled();
});
it('never activates a user whose Auth identity is not confirmed and banned',async()=>{
 const x=setup();x.createUser.mockResolvedValueOnce({data:{user:{id:child,email,email_confirmed_at:'yes',banned_until:null}},error:null});
 await expect(x.service.create(parent,input)).rejects.toThrow('Unavailable');expect(x.updateUserById).not.toHaveBeenCalled();expect(x.rpc.mock.calls.map(c=>c[0])).toEqual(['child_account_reserve','child_account_claim']);
});
it('checks reset authorization before and after the password update',async()=>{
 const x=setup();await x.service.reset(parent,{requestId,childId:child,password:'new-password'});
 expect(x.rpc.mock.calls.map(c=>c[0])).toEqual(['child_account_claim_reset','child_account_finish_reset']);expect(x.updateUserById).toHaveBeenCalledWith(child,{password:'new-password'});
});
it('does not reset if the database refuses the claim',async()=>{
 const x=setup();x.rpc.mockResolvedValueOnce({data:false,error:null});await expect(x.service.reset(parent,{requestId,childId:child,password:'new-password'})).rejects.toThrow();expect(x.updateUserById).not.toHaveBeenCalled();
});
it('logs in only an authorized identity and rechecks it before returning the session',async()=>{
 const x=setup();expect(await x.service.login({username:'child_1',password:'long-password'})).toEqual({accessToken:'access',refreshToken:'refresh'});
 expect(x.signInWithPassword).toHaveBeenCalledWith({email,password:'long-password'});expect(x.rpc.mock.calls.filter(c=>c[0]==='child_account_login_target')).toHaveLength(2);
});
it('does not return a session if authorization changes during login',async()=>{
 const x=setup();x.rpc.mockResolvedValueOnce({data:[{id:child,internal_email:email}],error:null}).mockResolvedValueOnce({data:[],error:null});expect(await x.service.login({username:'child_1',password:'long-password'})).toBeNull();
});
