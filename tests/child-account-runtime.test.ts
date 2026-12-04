import {expect,it,vi} from 'vitest';
import type {SupabaseClient} from '@supabase/supabase-js';
import {childAccountRateLimiter,verifiedChildParent} from '../server/child-account-runtime';
const parent='00000000-0000-4000-8000-000000000001',now=1700000000000;
const base=()=>{
 const getUser=vi.fn().mockResolvedValue({data:{user:{id:parent,email_confirmed_at:'yes',is_anonymous:false}},error:null});
 const getClaims=vi.fn().mockResolvedValue({data:{claims:{sub:parent,amr:[{method:'password',timestamp:now/1000-60}]}},error:null});
 const rpc=vi.fn().mockResolvedValue({data:true,error:null});
 const client={auth:{getUser,getClaims},rpc} as unknown as SupabaseClient;
 return {getUser,getClaims,rpc,parent:verifiedChildParent(client,()=>now),consume:childAccountRateLimiter(client)};
};
it('verifies both Auth user and signed claims, and uses authentication time rather than token refresh',async()=>{
 const x=base();expect(await x.parent('token')).toEqual({id:parent,emailVerified:true,recentAuth:true});
 x.getClaims.mockResolvedValueOnce({data:{claims:{sub:parent,iat:now/1000,amr:[{method:'password',timestamp:now/1000-901}]}},error:null});expect((await x.parent('token'))?.recentAuth).toBe(false);
 expect(x.getUser).toHaveBeenCalledWith('token');expect(x.getClaims).toHaveBeenCalledWith('token');
});
it('fails closed for forged or mismatched claims and ineligible accounts',async()=>{
 const x=base();x.getClaims.mockResolvedValueOnce({data:{claims:{sub:'other'}},error:null});expect(await x.parent('token')).toBeNull();
 x.getClaims.mockResolvedValueOnce({data:null,error:new Error('invalid')});expect(await x.parent('token')).toBeNull();
 x.getUser.mockResolvedValueOnce({data:{user:{id:parent,email_confirmed_at:null}},error:null});expect(await x.parent('token')).toBeNull();
 x.getUser.mockResolvedValueOnce({data:{user:{id:parent,email_confirmed_at:'yes',banned_until:'not-a-date'}},error:null});expect(await x.parent('token')).toBeNull();
 x.getUser.mockRejectedValueOnce(new Error('network'));expect(await x.parent('token')).toBeNull();
});
it('rejects future, missing and unsupported authentication timestamps',async()=>{
 const x=base();for(const amr of [[],[{method:'password',timestamp:now/1000+1}],[{method:'oauth',timestamp:now/1000}],[{method:'password',timestamp:'1700000000'}]]){
  x.getClaims.mockResolvedValueOnce({data:{claims:{sub:parent,amr}},error:null});expect((await x.parent('token'))?.recentAuth).toBe(false);
 }
});
it('uses only a keyed digest and requires a boolean rate-limit result',async()=>{
 const x=base(),hash='a'.repeat(64);expect(await x.consume('identity',hash,'login')).toBe(true);
 expect(x.rpc).toHaveBeenCalledWith('child_account_consume_rate',{p_scope:'identity',p_hash:hash,p_action:'login'});
 await expect(x.consume('identity','raw-username','login')).rejects.toThrow();
 x.rpc.mockResolvedValueOnce({data:null,error:null});await expect(x.consume('network',hash,'create')).rejects.toThrow();
});
