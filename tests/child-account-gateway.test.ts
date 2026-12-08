import {expect,it,vi} from 'vitest';
import {createChildAccountGateway,type ChildGatewayService} from '../server/child-account-gateway';
const parent='00000000-0000-4000-8000-000000000001',child='00000000-0000-4000-8000-000000000002',requestId='00000000-0000-4000-8000-000000000003',origin='https://academy.test';
const base=(overrides:Partial<ChildGatewayService>={})=>{const service:ChildGatewayService={parent:vi.fn().mockResolvedValue({id:parent,emailVerified:true,recentAuth:true}),consumeRate:vi.fn().mockResolvedValue(true),trustedNetwork:vi.fn().mockResolvedValue('trusted-runtime-id'),list:vi.fn().mockResolvedValue([]),create:vi.fn().mockResolvedValue(undefined),reset:vi.fn().mockResolvedValue(undefined),login:vi.fn().mockResolvedValue(null),...overrides};return {service,handle:createChildAccountGateway({origin,rateKey:'a'.repeat(40),service})};};
const extra={relationship:'parent',noticeVersion:'v1',grade:3,declared:true,consented:true} as const;
const req=(action:string,body:object,headers:Record<string,string>={})=>new Request(`${origin}/api/child/${action}`,{method:'POST',headers:{origin,'content-type':'application/json',authorization:'Bearer auth-token',...headers},body:JSON.stringify(body)});
it('requires confirmed parent and passes bounded data to the authorized backend',async()=>{const {handle,service}=base();const response=await handle(req('create',{requestId,name:' Kid ',username:'child_1',password:'secret-long-password',...extra}));expect(response.status).toBe(200);expect(service.create).toHaveBeenCalledWith(parent,{requestId,name:'Kid',username:'child_1',password:'secret-long-password',...extra});expect(response.headers.get('cache-control')).toBe('no-store');expect(JSON.stringify(await response.json())).not.toContain('secret');});
it('blocks wrong origin, unverified parent and password resets without recent authentication',async()=>{const {handle,service}=base({parent:vi.fn().mockResolvedValue({id:parent,emailVerified:false,recentAuth:true})});expect((await handle(req('list',{}, {origin:'https://evil.test'}))).status).toBe(403);expect((await handle(req('list',{}))).status).toBe(401);expect(service.list).not.toHaveBeenCalled();const other=base({parent:vi.fn().mockResolvedValue({id:parent,emailVerified:true,recentAuth:false})});expect((await other.handle(req('reset',{requestId,childId:child,password:'long-password'}))).status).toBe(403);expect(other.service.reset).not.toHaveBeenCalled();});
it('does not leak passwords, internal errors or extra list fields',async()=>{const {handle}=base({create:vi.fn().mockRejectedValue(new Error('private password')),list:vi.fn().mockResolvedValue([{id:child,name:'Child',username:'child_1',private:'do not send'}])});const result=await handle(req('create',{requestId,name:'Child',username:'child_1',password:'long-password',...extra}));expect(result.status).toBe(503);expect(JSON.stringify(await result.json())).not.toContain('private');const list=await (await handle(req('list',{}))).json();expect(list.children[0]).toEqual({id:child,name:'Child',username:'child_1'});});
it('rate limits login before invoking the provider and gives generic failure',async()=>{const {handle,service}=base({consumeRate:vi.fn().mockResolvedValueOnce(true).mockResolvedValueOnce(false)});expect((await handle(req('login',{username:'child_1',password:'long-password'}))).status).toBe(429);expect(service.login).not.toHaveBeenCalled();const miss=base();const response=await miss.handle(req('login',{username:'child_1',password:'long-password'}));expect(response.status).toBe(401);expect(await response.json()).toEqual({error:'unavailable'});});
it('never trusts a network header or proceeds when ingress context is missing',async()=>{const {handle,service}=base({trustedNetwork:vi.fn().mockResolvedValue(null)});expect((await handle(req('login',{username:'child_1',password:'long-password'},{'cf-connecting-ip':'1.2.3.4'}))).status).toBe(503);expect(service.login).not.toHaveBeenCalled();});

it('requires an integer grade from 1 to 8 and never creates without it',async()=>{
 for(const grade of [undefined,0,9,1.5,'3',null]){
  const {handle,service}=base();
  const body:Record<string,unknown>={requestId,name:'Child',username:'child_1',password:'long-password',...extra};
  if(grade===undefined)delete body.grade;else body.grade=grade;
  expect((await handle(req('create',body))).status).toBe(400);
  expect(service.create).not.toHaveBeenCalled();
 }
 const {handle,service}=base();
 expect((await handle(req('create',{requestId,name:'Child',username:'child_1',password:'long-password',...extra,grade:8}))).status).toBe(200);
 expect(service.create).toHaveBeenCalledOnce();
});
it('requires explicit recent authentication before creating or resetting child credentials, but not for listing',async()=>{
 const {handle,service}=base({parent:vi.fn().mockResolvedValue({id:parent,emailVerified:true,recentAuth:false})});
 expect((await handle(req('create',{requestId,name:'Child',username:'child_1',password:'long-password',...extra}))).status).toBe(403);
 expect((await handle(req('reset',{requestId,childId:child,password:'long-password'}))).status).toBe(403);
 expect((await handle(req('list',{}))).status).toBe(200);
 expect(service.create).not.toHaveBeenCalled(); expect(service.reset).not.toHaveBeenCalled(); expect(service.list).toHaveBeenCalledOnce();
 const malformed=base({parent:vi.fn().mockResolvedValue({id:parent,emailVerified:true,recentAuth:'yes'})});
 expect((await malformed.handle(req('create',{requestId,name:'Child',username:'child_1',password:'long-password',...extra}))).status).toBe(403);
 expect(malformed.service.create).not.toHaveBeenCalled();
});
