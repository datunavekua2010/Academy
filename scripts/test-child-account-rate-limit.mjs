import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();try{
 await db.exec('create role anon;create role authenticated;create role service_role;create schema academy_private;revoke all on schema academy_private from public,anon,authenticated,service_role');
 await db.exec(readFileSync('supabase/migrations/202702160001_child_account_rate_limit.sql','utf8'));
 const q=(s,p=[])=>db.query(s,p),consume=(scope,hash,action)=>q('select public.child_account_consume_rate($1,$2,$3) as allowed',[scope,hash,action]),hash='a'.repeat(64);
 for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(()=>consume('identity',hash,'login'));await db.exec('reset role');}
 await db.exec('set role service_role');for(let i=0;i<10;i++)assert.equal((await consume('identity',hash,'login')).rows[0].allowed,true);assert.equal((await consume('identity',hash,'login')).rows[0].allowed,false);
 assert.equal((await consume('identity','b'.repeat(64),'login')).rows[0].allowed,true);assert.equal((await consume('identity',hash,'reset')).rows[0].allowed,true);assert.equal((await consume('network',hash,'login')).rows[0].allowed,true);
 await assert.rejects(()=>consume('identity','raw-username','login'));await assert.rejects(()=>consume('identity',hash,'anything'));await assert.rejects(()=>q('select * from academy_private.child_account_rate_windows'));
 await db.exec('reset role');await q("insert into academy_private.child_account_rate_windows values('network','login',$1,now()-interval '2 days',1)",['c'.repeat(64)]);await db.exec('set role service_role');assert.equal((await q('select public.child_account_prune_rate_windows() as n')).rows[0].n,1);await db.exec('reset role');assert.equal((await q("select attempts from academy_private.child_account_rate_windows where identifier_hash=$1 and scope='identity' and action='login'",[hash])).rows[0].attempts,11);
 console.log('Child account rate limits and grants passed on a synthetic database.');
}finally{await db.close();}
