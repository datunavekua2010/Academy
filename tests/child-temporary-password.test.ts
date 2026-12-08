import {expect,it,vi} from 'vitest';
import type {SupabaseClient} from '@supabase/supabase-js';
import {createSupabaseChildService} from '../server/child-account-service';
const parent='00000000-0000-4000-8000-000000000001',child='00000000-0000-4000-8000-000000000002',requestId='00000000-0000-4000-8000-000000000003',email='a'.repeat(32)+'@child.invalid';
const input={requestId,name:'Child',username:'child_1',password:'long-password',relationship:'parent' as const,noticeVersion:'v1',grade:3,declared:true as const,consented:true as const};
// temporaryPassword() is module-private, so it is observed through the value
// handed to the privileged Auth create for each child.
const temporaryPasswords=async(count:number)=>{const seen:string[]=[];
 for(let i=0;i<count;i+=1){
  const rpc=vi.fn(async(name:string)=>name==='child_account_reserve'?{data:[{child_id:child,internal_email:email,state:'reserved'}],error:null}:name==='child_account_finish'?{data:'ready',error:null}:{data:true,error:null});
  const createUser=vi.fn().mockResolvedValue({data:{user:{id:child,email,email_confirmed_at:'yes',banned_until:new Date(Date.now()+86400000).toISOString()}},error:null});
  const updateUserById=vi.fn().mockImplementation(async(_id:string,values:Record<string,unknown>)=>({data:{user:{id:child,...(values.password?{banned_until:new Date(Date.now()+86400000).toISOString()}:{})}},error:null}));
  const privileged={rpc,auth:{admin:{createUser,updateUserById}}} as unknown as SupabaseClient;
  const publicClient={auth:{signInWithPassword:vi.fn()}} as unknown as SupabaseClient;
  await createSupabaseChildService(privileged,publicClient,async()=>null).create(parent,input);
  seen.push(createUser.mock.calls[0][0].password as string);
 }
 return seen;
};
it('generates 200 distinct temporary passwords meeting the required character classes',async()=>{
 const values=await temporaryPasswords(200);
 expect(values).toHaveLength(200);
 for(const value of values){
  expect(value).toMatch(/^[A-Za-z0-9]{32,}$/);
  expect(value).toMatch(/[a-z]/);
  expect(value).toMatch(/[A-Z]/);
  expect(value).toMatch(/[0-9]/);
  expect(value).not.toMatch(/[O0Il1]/);
 }
 expect(new Set(values).size).toBe(200);
});
