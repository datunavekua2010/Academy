// Synthetic, disposable PostgreSQL only. No Supabase connection or Auth API.
// Two transactions deliberately overlap; a third observes actual lock waits.
import EmbeddedPostgres from '../.scratch/postgres/node_modules/embedded-postgres/dist/index.js';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import assert from 'node:assert/strict';

const port = await new Promise((resolve, reject) => {
  const server = createServer();
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => {
    const value = server.address().port;
    server.close(error => error ? reject(error) : resolve(value));
  });
});
const dir = await mkdtemp('.scratch/postgres/child-provisioning-');
const pg = new EmbeddedPostgres({
  databaseDir: dir, port, user: 'localtest', password: 'temporary-local-test',
  persistent: false, postgresFlags: ['-h', '127.0.0.1'], onLog: () => {}, onError: () => {},
});
let started = false;
const clients = [];
try {
  await pg.initialise();
  await pg.start();
  started = true;
  for (let i = 0; i < 3; i++) {
    const client = pg.getPgClient('postgres', '127.0.0.1');
    await client.connect();
    await client.query("set statement_timeout='8s'");
    clients.push(client);
  }
  const [admin, service, monitor] = clients;
  await admin.query(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key,email text,email_change text,phone text,phone_change text,
      email_confirmed_at timestamptz,banned_until timestamptz,deleted_at timestamptz,is_anonymous boolean default false);
    create table auth.identities(id uuid primary key,user_id uuid references auth.users,provider text,identity_data jsonb);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon;
  `);
  for (const file of [
    'supabase/migrations/20261120154717_initial_academy.sql',
    'supabase/review/parent-consent-candidate.sql',
    'supabase/review/child-auth-boundary-candidate.sql',
    'supabase/review/child-provisioning-candidate.sql',
  ]) await admin.query(await readFile(file, 'utf8'));

  const id = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
  const parent = id(1);
  await admin.query("insert into auth.users(id,email,email_confirmed_at) values($1,'adult@example.test',now())", [parent]);
  await admin.query("insert into public.profiles(id,display_name,first_name) values($1,'Parent','Parent')", [parent]);
  await admin.query("insert into public.user_roles values($1,'parent')", [parent]);
  await admin.query('update academy_private.child_provisioning_policy set enabled=true');
  await service.query('set role service_role');
  const reserve = (request, username) => service.query(
    "select * from public.review_child_reserve($1,$2,$3,'Child','parent',true)", [request, parent, username]);
  const claim = request => service.query('select public.review_child_claim($1,$2)', [request, parent]);
  const waitForLock = async client => {
    for (let i = 0; i < 150; i++) {
      const result = await monitor.query('select wait_event_type from pg_stat_activity where pid=$1', [client.processID]);
      if (result.rows[0]?.wait_event_type === 'Lock') return;
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    throw new Error('Expected a database lock wait');
  };

  // Disabling first prevents a late reservation after the switch commits.
  await admin.query('begin');
  await admin.query('update academy_private.child_provisioning_policy set enabled=false');
  const disabledFirst = reserve(id(10), 'child_10').then(() => false, () => true);
  await waitForLock(service);
  await admin.query('commit');
  assert.equal(await disabledFirst, true);
  assert.equal((await admin.query('select count(*)::int as n from academy_private.child_provisioning_requests')).rows[0].n, 0);
  await admin.query('update academy_private.child_provisioning_policy set enabled=true');

  // When reservation wins, disabling waits; later retries still fail closed.
  await service.query('begin');
  const reserved = (await reserve(id(11), 'child_11')).rows[0];
  const disable = admin.query('update academy_private.child_provisioning_policy set enabled=false');
  await waitForLock(admin);
  await service.query('commit');
  await disable;
  await assert.rejects(() => reserve(id(11), 'child_11'));
  await assert.rejects(() => claim(id(11)));
  assert.equal((await admin.query('select state from academy_private.child_provisioning_requests where request_id=$1', [id(11)])).rows[0].state, 'reserved');
  await admin.query('update academy_private.child_provisioning_policy set enabled=true');

  // Revocation first means the pending claim is denied, without an identity.
  await reserve(id(12), 'child_12');
  await admin.query('begin');
  await admin.query("delete from public.user_roles where user_id=$1 and role='parent'", [parent]);
  const revokedFirst = claim(id(12)).then(() => false, () => true);
  await waitForLock(service);
  await admin.query('commit');
  assert.equal(await revokedFirst, true);
  assert.equal((await admin.query('select state from academy_private.child_provisioning_requests where request_id=$1', [id(12)])).rows[0].state, 'reserved');
  await admin.query("insert into public.user_roles values($1,'parent')", [parent]);

  // A successful claim commits first; revocation waits, then prevents finishing.
  await service.query('begin');
  await claim(id(12));
  const revoke = admin.query("delete from public.user_roles where user_id=$1 and role='parent'", [parent]);
  await waitForLock(admin);
  await service.query('commit');
  await revoke;
  await assert.rejects(() => service.query('select public.review_child_finish_pending($1,$2)', [id(12), parent]));
  assert.equal((await admin.query('select state from academy_private.child_provisioning_requests where request_id=$1', [id(12)])).rows[0].state, 'claimed');
  await admin.query("insert into public.user_roles values($1,'parent')", [parent]);

  // A parent ban committed first also blocks the subsequent claim.
  await reserve(id(13), 'child_13');
  await admin.query('begin');
  await admin.query("update auth.users set banned_until=now()+interval '1 day' where id=$1", [parent]);
  const bannedFirst = claim(id(13)).then(() => false, () => true);
  await waitForLock(service);
  await admin.query('commit');
  assert.equal(await bannedFirst, true);
  await admin.query('update auth.users set banned_until=null where id=$1', [parent]);

  // An aborted reservation releases its locks and leaves no ledger entry.
  await service.query('begin');
  await reserve(id(20), 'child_20');
  const disableAfterAbort = admin.query('update academy_private.child_provisioning_policy set enabled=false');
  await waitForLock(admin);
  await service.query('rollback');
  await disableAfterAbort;
  assert.equal((await admin.query('select count(*)::int as n from academy_private.child_provisioning_requests where request_id=$1', [id(20)])).rows[0].n, 0);
  await admin.query('update academy_private.child_provisioning_policy set enabled=true');

  // An in-flight identical retry gets the same reservation, not a second child.
  await service.query('begin');
  const first = (await reserve(id(15), 'child_15')).rows[0];
  await admin.query('begin');
  await admin.query('set local role service_role');
  const retry = admin.query("select * from public.review_child_reserve($1,$2,'child_15','Child','parent',true)", [id(15), parent]);
  await waitForLock(admin);
  await service.query('commit');
  assert.equal((await retry).rows[0].child_id, first.child_id);
  await admin.query('commit');
  assert.equal((await admin.query('select count(*)::int as n from academy_private.child_provisioning_requests where request_id=$1', [id(15)])).rows[0].n, 1);

  // A different request cannot reserve the same username concurrently.
  await service.query('begin');
  await reserve(id(16), 'child_16');
  await admin.query('begin');
  await admin.query('set local role service_role');
  const duplicate = admin.query("select * from public.review_child_reserve($1,$2,'child_16','Child','parent',true)", [id(17), parent]).then(() => false, () => true);
  await waitForLock(admin);
  await service.query('commit');
  assert.equal(await duplicate, true);
  await admin.query('rollback');
  assert.equal((await admin.query("select count(*)::int as n from academy_private.child_provisioning_requests where username='child_16'")).rows[0].n, 1);

  // Even a prepared, banned synthetic identity cannot be finished after role loss.
  const pending = (await reserve(id(18), 'child_18')).rows[0];
  await claim(id(18));
  await admin.query("insert into auth.users(id,email,email_confirmed_at,banned_until) values($1,$2,now(),now()+interval '1 day')", [pending.child_id, pending.internal_email]);
  await admin.query('begin');
  await admin.query("delete from public.user_roles where user_id=$1 and role='parent'", [parent]);
  const deniedFinish = service.query('select public.review_child_finish_pending($1,$2)', [id(18), parent]).then(() => false, () => true);
  await waitForLock(service);
  await admin.query('commit');
  assert.equal(await deniedFinish, true);
  assert.equal((await admin.query('select count(*)::int as n from public.profiles where id=$1', [pending.child_id])).rows[0].n, 0);
  await admin.query("insert into public.user_roles values($1,'parent')", [parent]);

  // A rolled-back policy disable must not deny or leave a partial reservation.
  await admin.query('begin');
  await admin.query('update academy_private.child_provisioning_policy set enabled=false');
  const afterRollback = reserve(id(19), 'child_19');
  await waitForLock(service);
  await admin.query('rollback');
  assert.equal((await afterRollback).rows[0].state, 'reserved');

  // Claim winning over a ban holds the parent row only until commit.
  await service.query('begin');
  await claim(id(19));
  const banAfterClaim = admin.query("update auth.users set banned_until=now()+interval '1 day' where id=$1", [parent]);
  await waitForLock(admin);
  await service.query('commit');
  await banAfterClaim;
  await assert.rejects(() => service.query('select public.review_child_finish_pending($1,$2)', [id(19), parent]));
  await admin.query('update auth.users set banned_until=null where id=$1', [parent]);

  // Finishing first holds the parent role; a later revocation does not undo the
  // pending declaration; the role-loss trigger revokes it, and exact retries fail.
  await service.query('begin');
  assert.equal((await service.query('select public.review_child_finish_pending($1,$2) as status', [id(18), parent])).rows[0].status, 'pending_review');
  const revokeAfterFinish = admin.query("delete from public.user_roles where user_id=$1 and role='parent'", [parent]);
  await waitForLock(admin);
  await service.query('commit');
  await revokeAfterFinish;
  await assert.rejects(() => service.query('select public.review_child_finish_pending($1,$2)', [id(18), parent]));
  assert.equal((await admin.query('select state from academy_private.guardian_authority where parent_id=$1 and student_id=$2', [parent, pending.child_id])).rows[0].state, 'revoked');
  await admin.query("insert into public.user_roles values($1,'parent')", [parent]);
  await admin.query('update academy_private.child_provisioning_policy set enabled=false');
  await assert.rejects(() => service.query('select public.review_child_finish_pending($1,$2)', [id(18), parent]));
  await admin.query('update academy_private.child_provisioning_policy set enabled=true');

  // Unsupported snapshot levels fail closed, rather than relying on stale reads.
  await service.query('begin isolation level repeatable read');
  await assert.rejects(() => reserve(id(14), 'child_14'));
  await service.query('rollback');
  await service.query('begin isolation level serializable');
  await assert.rejects(() => claim(id(13)));
  await service.query('rollback');
  assert.equal((await admin.query('select count(*)::int as n from auth.users where id=$1', [reserved.child_id])).rows[0].n, 0);
  console.log('Synthetic child provisioning: switch, role, ban and duplicate-request lock orderings passed; no real Auth account was created.');
} finally {
  for (const client of clients) await client.end().catch(() => {});
  if (started) await pg.stop();
  await rm(dir, { recursive: true, force: true });
}
