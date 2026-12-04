// Synthetic Auth/provider and PGlite only. No Supabase project is contacted.
import {it,expect,vi} from 'vitest';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import type {SupabaseClient} from '@supabase/supabase-js';
import {createPendingChildProvisioner} from '../server/child-provisioning-service';
it('orchestrates the real candidate SQL with a synthetic provider, without a link or usable credential',async()=>{
 const db=new PGlite();
 try{
  await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;
   create table auth.users(id uuid primary key,email text,email_change text,phone text,phone_change text,email_confirmed_at timestamptz,banned_until timestamptz,deleted_at timestamptz,is_anonymous boolean default false);
   create table auth.identities(id uuid primary key,user_id uuid references auth.users,provider text,identity_data jsonb);
   create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
   grant usage on schema auth to authenticated,anon;grant execute on function auth.uid() to authenticated,anon;`);
  for(const path of ['supabase/migrations/20261120154717_initial_academy.sql','supabase/review/parent-consent-candidate.sql','supabase/review/child-auth-boundary-candidate.sql','supabase/review/child-provisioning-candidate.sql'])await db.exec(readFileSync(path,'utf8'));
  const parent='00000000-0000-4000-8000-000000000001',requestId='00000000-0000-4000-8000-000000000002';
  await db.query("insert into auth.users(id,email,email_confirmed_at) values($1,'parent@example.test',now())",[parent]);
  await db.query("insert into public.profiles(id,display_name,first_name) values($1,'Parent','Parent')",[parent]);
  await db.query("insert into public.user_roles values($1,'parent')",[parent]);await db.exec('update academy_private.child_provisioning_policy set enabled=true;set role service_role');
  const rpc=vi.fn(async(name:string,params:Record<string,unknown>)=>{
   try {
    if(name==='review_child_reserve')return {data:(await db.query('select * from public.review_child_reserve($1,$2,$3,$4,$5,$6)',[params.p_request,params.p_parent,params.p_username,params.p_name,params.p_relationship,params.p_declared])).rows,error:null};
    if(name==='review_child_claim')return {data:(await db.query<{result:boolean}>('select public.review_child_claim($1,$2) as result',[params.p_request,params.p_parent])).rows[0].result,error:null};
    if(name==='review_child_finish_pending')return {data:(await db.query<{result:string}>('select public.review_child_finish_pending($1,$2) as result',[params.p_request,params.p_parent])).rows[0].result,error:null};
    throw new Error('unexpected RPC');
   }catch{return {data:null,error:{message:'Unavailable'}};}
  });
  const createUser=vi.fn(async(args:{id:string;email:string;password:string;ban_duration:string})=>{
   expect(args.ban_duration).toBe('8760h');expect(args.password).toMatch(/^[a-f0-9]{64}$/);
   await db.exec('reset role');
   try{await db.query("insert into auth.users(id,email,email_confirmed_at,banned_until) values($1,$2,now(),now()+interval '1 day')",[args.id,args.email]);}
   finally{await db.exec('set role service_role');}
   return {data:{user:{id:args.id,email:args.email,email_confirmed_at:new Date().toISOString(),banned_until:new Date(Date.now()+86400000).toISOString()}},error:null};
  });
  const client={rpc,auth:{getUser:vi.fn().mockResolvedValue({data:{user:{id:parent,email_confirmed_at:new Date().toISOString()}},error:null}),admin:{createUser}}} as unknown as SupabaseClient;
  const run=createPendingChildProvisioner(client),input={token:'test-token',requestId,username:'child_1',name:'Child',relationship:'legal_guardian' as const,declared:true as const};
  expect(await run(input)).toEqual({status:'pending_review'});expect(await run(input)).toEqual({status:'pending_review'});expect(createUser).toHaveBeenCalledTimes(1);
  await db.exec('reset role');
  const ledger=(await db.query<{child_id:string;state:string}>('select child_id,state from academy_private.child_provisioning_requests')).rows[0];
  expect(ledger.state).toBe('pending_review');
  expect((await db.query<{state:string}>('select state from academy_private.guardian_authority where student_id=$1',[ledger.child_id])).rows[0].state).toBe('pending');
  expect((await db.query('select * from public.parent_students where student_id=$1',[ledger.child_id])).rows).toHaveLength(0);
  expect((await db.query<{role:string}>('select role from public.user_roles where user_id=$1',[ledger.child_id])).rows.map(row=>row.role)).toEqual(['student']);
  expect((await db.query('select * from auth.users where id=$1 and banned_until>now()',[ledger.child_id])).rows).toHaveLength(1);
 }finally{await db.close();}
});
