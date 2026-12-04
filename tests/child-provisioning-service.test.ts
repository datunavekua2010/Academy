import {describe,it,expect,vi} from 'vitest';
import type {SupabaseClient} from '@supabase/supabase-js';
import {createPendingChildProvisioner,type PendingChildRequest} from '../server/child-provisioning-service';
const parent='00000000-0000-4000-8000-000000000001',child='00000000-0000-4000-8000-000000000002',request='00000000-0000-4000-8000-000000000003',email='a'.repeat(32)+'@child.invalid';
const input:PendingChildRequest={token:'verified-token',requestId:request,username:'child_1',name:'Child',relationship:'parent',declared:true};
const base=()=>{
 const getUser=vi.fn().mockResolvedValue({data:{user:{id:parent,email_confirmed_at:'2025-01-01T00:00:00Z',is_anonymous:false}},error:null});
 const rpc=vi.fn().mockImplementation((name:string)=>name==='review_child_reserve'?{data:[{child_id:child,internal_email:email,state:'reserved'}],error:null}:name==='review_child_claim'?{data:true,error:null}:{data:'pending_review',error:null});
 const createUser=vi.fn().mockResolvedValue({data:{user:{id:child,email,email_confirmed_at:'2025-01-01T00:00:00Z',banned_until:new Date(Date.now()+86400000).toISOString()}},error:null});
 const client={auth:{getUser,admin:{createUser}},rpc} as unknown as SupabaseClient;
 return {getUser,rpc,createUser,run:createPendingChildProvisioner(client)};
};
describe('pending child provisioning, no activation',()=>{
 it('verifies Auth, reserves, claims once, creates a banned identity with a random credential, then records pending review',async()=>{
  const {run,getUser,rpc,createUser}=base();expect(await run(input)).toEqual({status:'pending_review'});expect(getUser).toHaveBeenCalledWith(input.token);
  expect(rpc.mock.calls.map(c=>c[0])).toEqual(['review_child_reserve','review_child_claim','review_child_finish_pending']);
  expect(rpc.mock.calls[0][1]).toEqual({p_request:request,p_parent:parent,p_username:'child_1',p_name:'Child',p_relationship:'parent',p_declared:true});
  const call=createUser.mock.calls[0][0];expect(call).toMatchObject({id:child,email,email_confirm:true,ban_duration:'8760h'});expect(call.password).toMatch(/^[a-f0-9]{64}$/);
  expect(JSON.stringify(rpc.mock.calls)).not.toContain(call.password);
 });
 it('requires explicit declaration, valid bounded data and verified eligible adult',async()=>{
  const x=base();await expect(x.run({...input,declared:false} as unknown as PendingChildRequest)).rejects.toThrow('Unavailable');await expect(x.run({...input,username:'Child_1'})).rejects.toThrow('Unavailable');expect(x.getUser).not.toHaveBeenCalled();
  for(const user of [null,{id:parent,email_confirmed_at:null},{id:parent,email_confirmed_at:'ok',is_anonymous:true},{id:parent,email_confirmed_at:'ok',banned_until:new Date(Date.now()+3600000).toISOString()}]){x.getUser.mockResolvedValueOnce({data:{user},error:null});await expect(x.run(input)).rejects.toThrow('Unavailable');}
  expect(x.rpc).not.toHaveBeenCalled();expect(x.createUser).not.toHaveBeenCalled();
 });
 it('rejects malformed reservations and never invokes Auth',async()=>{
  const x=base();x.rpc.mockResolvedValueOnce({data:[{child_id:child,internal_email:'external@example.com',state:'reserved'}],error:null});await expect(x.run(input)).rejects.toThrow('Unavailable');expect(x.createUser).not.toHaveBeenCalled();
 });
 it('never repeats an uncertain claim or a completed provider operation',async()=>{
  const x=base();x.rpc.mockResolvedValueOnce({data:[{child_id:child,internal_email:email,state:'claimed'}],error:null});expect(await x.run(input)).toEqual({status:'reconciliation_required'});expect(x.createUser).not.toHaveBeenCalled();expect(x.rpc).toHaveBeenCalledTimes(1);
  x.rpc.mockResolvedValueOnce({data:[{child_id:child,internal_email:email,state:'pending_review'}],error:null});expect(await x.run(input)).toEqual({status:'pending_review'});expect(x.createUser).not.toHaveBeenCalled();
 });
 it('does not call Auth if claim fails, throws, or gives an ambiguous response',async()=>{
  for(const outcome of [{data:false,error:null},{data:null,error:{message:'secret'}},new Error('network')]){const x=base();if(outcome instanceof Error)x.rpc.mockResolvedValueOnce({data:[{child_id:child,internal_email:email,state:'reserved'}],error:null}).mockRejectedValueOnce(outcome);else x.rpc.mockResolvedValueOnce({data:[{child_id:child,internal_email:email,state:'reserved'}],error:null}).mockResolvedValueOnce(outcome);expect(await x.run(input)).toEqual({status:'reconciliation_required'});expect(x.createUser).not.toHaveBeenCalled();}
 });
 it('never finishes when provider response is lost, malformed, mismatched or not banned',async()=>{
  for(const outcome of [new Error('network'),{data:{user:null},error:{message:'private'}},{data:{user:{id:child,email,email_confirmed_at:'yes',banned_until:null}},error:null},{data:{user:{id:parent,email,email_confirmed_at:'yes',banned_until:new Date(Date.now()+86400000).toISOString()}},error:null}]){const x=base();if(outcome instanceof Error)x.createUser.mockRejectedValueOnce(outcome);else x.createUser.mockResolvedValueOnce(outcome);expect(await x.run(input)).toEqual({status:'reconciliation_required'});expect(x.rpc.mock.calls.map(c=>c[0])).toEqual(['review_child_reserve','review_child_claim']);}
 });
 it('rejects an unexpected caller-supplied password instead of silently discarding it',async()=>{
  const x=base();await expect(x.run({...input,password:'do-not-ignore'} as PendingChildRequest)).rejects.toThrow('Unavailable');expect(x.getUser).not.toHaveBeenCalled();
 });
 it('only one of two competing claims can invoke the provider',async()=>{
  const x=base();let claimed=false;
  x.rpc.mockImplementation((name:string)=>{
   if(name==='review_child_reserve')return {data:[{child_id:child,internal_email:email,state:'reserved'}],error:null};
   if(name==='review_child_claim'){if(claimed)return {data:false,error:null};claimed=true;return {data:true,error:null};}
   return {data:'pending_review',error:null};
  });
  const outcomes=await Promise.all([x.run(input),x.run(input)]);
  expect(outcomes.map(r=>r.status).sort()).toEqual(['pending_review','reconciliation_required']);
  expect(x.createUser).toHaveBeenCalledTimes(1);
 });
 it('returns reconciliation when finish outcome is uncertain and never retries provider',async()=>{
  const x=base();x.rpc.mockImplementation((name:string)=>name==='review_child_reserve'?{data:[{child_id:child,internal_email:email,state:'reserved'}],error:null}:name==='review_child_claim'?{data:true,error:null}:Promise.reject(new Error('lost response')));
  expect(await x.run(input)).toEqual({status:'reconciliation_required'});expect(x.createUser).toHaveBeenCalledTimes(1);
 });
});
