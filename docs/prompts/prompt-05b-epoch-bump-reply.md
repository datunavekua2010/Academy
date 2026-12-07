# Prompt 5b — reply to DeepSeek's question on the epoch bump

DeepSeek found an interaction I missed: `guard_role_reinstatement` bumps
`role_lifecycle_epochs.revision` in its DELETE branch (line 12-13 of
`202612020001`), before the `if tg_op='DELETE' then return old` at line 14. So
deleting a user's roles during erasure moves every epoch revision 1→2, which
breaks all three of: "epochs unchanged", "receipts match epochs", and "erasure is
not a revocation".

**Decision: deepseek's option 1 — authorise a narrow trigger exemption.** Option 2
(bump then decrement) was rejected because the decrement performs arithmetic on a
security counter outside the `lock_role_lifecycle` lock, so a concurrent revocation
would corrupt the revision number.

**A bug in my own spec is also fixed here**: my profile guard tested for a row in
`account_erasures`, but that row is inserted at the END of the erasure function, so
the guard would have raised during the profile UPDATE. Both guards must share the
one flag.

---

## THE REPLY — paste this

```
Decision: option 1, authorise the trigger exemption. Implement it exactly as below.
Two things you should know before you write it:

VERIFIED FACTS
- authenticated has no INSERT, UPDATE or DELETE privilege on public.user_roles.
  All three are false. authenticated also cannot UPDATE
  academy_private.role_lifecycle_epochs, and neither can service_role.
- No function in the schema takes a settings name or calls set_config with a
  caller-influenced key. I checked every migration.

So the flag is not attacker-settable today. It must stay that way, which is why the
constraints below are not optional.

CHANGE 1 — guard_role_reinstatement, DELETE branch only
create or replace academy_private.guard_role_reinstatement() keeping the INSERT and
UPDATE branches byte for byte. In the DELETE branch, insert the skip AFTER the
existing target_role filter and BEFORE the lock and the epoch insert:

  if tg_op='DELETE' then
    if current_setting('academy.erasure', true) = 'on' then return old; end if;
    ... existing lock_role_lifecycle and epoch insert ...
    return old;
  end if;

It must be `current_setting(..., true)` (missing_ok) so the function does not raise
when the setting is absent. Do not add the skip to the INSERT or UPDATE branches:
a role must still be blocked from silent reinstatement after erasure.

CHANGE 2 — fix my profile guard
My spec's guard tested for a row in academy_private.account_erasures. That is racy:
the row is inserted at the end of account_erase, so during the profiles UPDATE the
guard would raise on its own function. Use the SAME flag for both guards:

  BEFORE UPDATE on public.profiles, raise 'Erasure protocol required' when
    new.display_name = 'Deleted account'
    and old.display_name <> 'Deleted account'
    and coalesce(current_setting('academy.erasure', true), '') <> 'on'

Drop the account_erasures existence test entirely. One authority, not two.

CHANGE 3 — set and reset the flag safely
Inside account_erase, wrap the whole body so the flag cannot leak to the caller:

  perform set_config('academy.erasure', 'on', true);
  begin
    ... the body from step 3 ...
  exception when others then
    perform set_config('academy.erasure', '', true);
    raise;
  end;
  perform set_config('academy.erasure', '', true);
  return true;

is_local = true makes it transaction-scoped. The exception handler is required
because a caught exception would otherwise leave the tx continuing with the flag
set.

CONSTRAINT — the flag is never a parameter
account_erase must not accept a setting name, a flag value, or any boolean that
selects a bypass path. grep your migration for set_config: exactly three call
sites, all with the literal 'academy.erasure'. If you cannot keep it to literals,
stop and report rather than parameterising.

ADD TO THE VERIFICATION — three new lines
 18. After a successful account_erase, inside the same transaction:
     current_setting('academy.erasure', true) -> '' or null, never 'on'.
 19. In a transaction with NO erasure, as an ordinary authenticated user:
     select set_config('academy.erasure','on',true); then
     delete from public.user_roles where user_id = <self>;
     Expected: permission denied on the table, before any trigger runs.
     If it reaches the trigger, report that instead.
 20. After erasure, attempt to re-grant the erased user's student role directly:
     insert into public.user_roles(user_id,role) values(<U>,'student');
     as the service role. Expected: 'Role reinstatement requires relationship
     review'. This proves CHANGE 1 did not weaken the INSERT branch.

Everything else in the previous spec stands, including the retained-row design, the
17 existing verification lines, and the ban on cascading any audit, epoch or
acceptance table.

REPORT: all 20 verification lines, the ledger count (must be 100), and the output of
grep -n set_config on your migration.
```

---

## Why not its option 2

Bumping then decrementing looks like it avoids touching the trigger, but the
decrement is arithmetic on a security counter performed **outside** the
`lock_role_lifecycle` advisory lock that protects it. A concurrent revocation
interleaving between the bump and the decrement leaves the revision wrong — in the
direction that makes a regrant look older than it is. The exemption keeps the
counter append-only by construction.
