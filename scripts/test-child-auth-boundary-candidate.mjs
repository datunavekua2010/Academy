// Synthetic Auth tables, not a test of real Supabase Auth.
import {PGlite} from '@electric-sql/pglite';import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
const db=new PGlite();try{
 await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create schema academy_private;create table auth.users(id uuid primary key,email text,email_change text,phone text,phone_change text,is_anonymous boolean default false);create table auth.identities(id uuid primary key,user_id uuid references auth.users,provider text,identity_data jsonb);create table public.user_roles(user_id uuid references auth.users,role text,primary key(user_id,role));`);
 await db.exec(readFileSync('supabase/review/child-auth-boundary-candidate.sql','utf8'));
 const q=(s,a=[])=>db.query(s,a);const child='00000000-0000-4000-8000-000000000001',adult='00000000-0000-4000-8000-000000000002',identity='00000000-0000-4000-8000-000000000003';const alias='a'.repeat(32)+'@child.invalid';
 await q('insert into auth.users(id,email) values($1,$2),($3,$4)',[child,alias,adult,'adult@example.com']);
 await q("insert into public.user_roles values($1,'student')",[child]);
 for(const role of ['parent','teacher','admin'])await assert.rejects(()=>q('insert into public.user_roles values($1,$2)',[child,role]));
 await assert.rejects(()=>q("update public.user_roles set role='parent' where user_id=$1",[child]));
 await assert.rejects(()=>q("update auth.users set email='attacker@example.com' where id=$1",[child]));
 await assert.rejects(()=>q("update auth.users set email_change='attacker@example.com' where id=$1",[child]));
 await assert.rejects(()=>q("update auth.users set phone='5551234' where id=$1",[child]));
 await assert.rejects(()=>q('update auth.users set email=$1 where id=$2',[alias,adult]));
 await q("insert into auth.identities values($1,$2,'email','{}')",[identity,child]);
 await assert.rejects(()=>q("update auth.identities set provider='google' where id=$1",[identity]));
 await assert.rejects(()=>q("update auth.identities set identity_data='{\"email\":\"evil@example.com\"}' where id=$1",[identity]));
 await assert.rejects(()=>q("insert into auth.identities values(gen_random_uuid(),$1,'google','{}')",[child]));
 await q("insert into public.user_roles values($1,'parent')",[adult]);
 console.log('Synthetic child identity and role boundary tests passed.');
}finally{await db.close();}
