import {beforeEach,expect,it,vi} from 'vitest';
import {createClient} from '@supabase/supabase-js';
import {handleChildAccount} from '../server/child-account-worker';
vi.mock('@supabase/supabase-js',()=>({createClient:vi.fn()}));
const parent='00000000-0000-4000-8000-000000000001',child='00000000-0000-4000-8000-000000000002',requestId='00000000-0000-4000-8000-000000000003',email='a'.repeat(32)+'@child.invalid';
const env={CHILD_ACCOUNTS_ENABLED:'true',CHILD_ACCOUNT_ALLOWED_ORIGIN:'https://academy.test',CHILD_ACCOUNT_RATE_KEY:'k'.repeat(40),SUPABASE_URL:'https://example.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'private-service-key',SUPABASE_PUBLISHABLE_KEY:'public-key'};
const req=(body:object)=>{const request=new Request('https://academy.test/api/child/create',{method:'POST',headers:{origin:'https://academy.test','content-type':'application/json',authorization:'Bearer parent-token','cf-connecting-ip':'192.0.2.1'},body:JSON.stringify(body)});Object.defineProperty(request,'cf',{value:{}});return request;};
const body={requestId,name:'Child',username:'child_1',password:'long-password',relationship:'parent',noticeVersion:'v1',grade:3,declared:true,consented:true};
beforeEach(()=>vi.mocked(createClient).mockReset());
it('routes an actual Worker request through Supabase authentication, database checks and Auth operations',async()=>{
 const rpc=vi.fn(async(name:string)=>name==='child_account_reserve'?{data:[{child_id:child,internal_email:email,state:'reserved'}],error:null}:name==='child_account_finish'?{data:'ready',error:null}:{data:true,error:null});
 const createUser=vi.fn().mockResolvedValue({data:{user:{id:child,email,email_confirmed_at:'yes',banned_until:new Date(Date.now()+86400000).toISOString()}},error:null});const updateUserById=vi.fn().mockImplementation(async(_id:string,values:Record<string,unknown>)=>({data:{user:{id:child,...(values.password?{banned_until:new Date(Date.now()+86400000).toISOString()}:{})}},error:null}));
 const privileged={rpc,auth:{getUser:vi.fn().mockResolvedValue({data:{user:{id:parent,email_confirmed_at:'yes'}},error:null}),getClaims:vi.fn().mockResolvedValue({data:{claims:{sub:parent,amr:[{method:'password',timestamp:Math.floor(Date.now()/1000)}]}},error:null}),admin:{createUser,updateUserById}}};
 vi.mocked(createClient).mockReturnValueOnce(privileged as never).mockReturnValueOnce({auth:{}} as never);
 const result=await handleChildAccount(req(body),env);expect(result.status).toBe(200);expect(await result.json()).toEqual({status:'completed'});
 expect(rpc.mock.calls.map(c=>c[0])).toEqual(['child_account_consume_rate','child_account_consume_rate','child_account_reserve','child_account_claim','child_account_finish','child_account_mark_active','child_account_reset_check','set_child_grade']);
 expect(createUser).toHaveBeenCalledOnce();expect(updateUserById).toHaveBeenCalledWith(child,{ban_duration:'none'});expect(JSON.stringify(rpc.mock.calls)).not.toContain(body.password);
});
it('fails closed when Worker configuration or trusted ingress is missing',async()=>{
 expect((await handleChildAccount(req(body),{...env,CHILD_ACCOUNTS_ENABLED:'false'})).status).toBe(503);
 expect((await handleChildAccount(new Request('https://academy.test/api/child/create',{method:'POST'}),env)).status).toBe(503);
 expect(createClient).not.toHaveBeenCalled();
});
