# Codex handoff checklist — beta launch

**Revision:** `2bb88fb` on `arena/f9570f51-academy`, 96 migrations.
**Scope:** the work that is mine to hand over, not the whole launch.

Every item names a command and the output that proves it. Where an item cannot be
proven from this sandbox, it says so and names who can. Nothing here is approved
by passing — a green run means the specific thing it tests is true, not that the
feature is safe to sell.

---

## 0. Read this before touching anything

Three constraints that have already caused damage when ignored:

1. **Never pass an actor id to a security-definer function.** `beta_grant_record`
   did, and any signed-in user could name an admin and act as one, with the
   ledger blaming the admin. Fixed in `2bb88fb`. If you find another function
   taking `p_actor` / `p_admin` / `p_user` and checking it against a role table,
   it has the same bug. Search first:
   ```bash
   grep -rn "p_actor\|p_admin" supabase/migrations/*.sql
   ```
   Expected: only `academy_private.beta_require_admin()` has no parameter at all.
   Anything else needs reading.
2. **The full test suite does not fit in this sandbox.** 424 files, OOMs at
   ~386s. Run by directory or file list. This is a sandbox limit, not a signal.
3. **`tests/landing-redesign.test.tsx` has 2 failures that predate all of this.**
   They assert the three-plan pricing (14.99 / 22.99 / 32.99) that was
   deliberately replaced with one 19.99 ₾ plan. Only update them if asked.

---

## 1. Gates on the branch

| # | Check | Command | Expected |
|---|---|---|---|
| 1.1 | Types | `npx tsc --noEmit` | no output |
| 1.2 | Build | `npm run build` | `✓ built in ~20s`; chunk-size warning is fine |
| 1.3 | Signup + terms | `npx vitest run tests/account-signup.test.tsx` | 6 passed |
| 1.4 | Pricing surfaces | `npx vitest run tests/merchant-policies.test.tsx tests/picture-book-landing.test.ts tests/modern-landing-main.test.tsx` | 9 passed |
| 1.5 | Child accounts | `npx vitest run tests/child-account-gateway.test.ts tests/child-account-worker.test.ts tests/child-account-review.test.tsx tests/child-account-service.test.ts tests/child-consent-records.test.tsx` | 20 passed |
| 1.6 | Baselines | `git stash list` then `git log --oneline -1` | no stash; `2bb88fb` |

Use `NODE_OPTIONS=--max-old-space-size=3072` on every vitest command.

---

## 2. Migrations — the part most likely to be wrong

Seven migrations are **unapplied anywhere but a local throwaway Postgres**:
`202702180001` (grants), `202702190001` (deletion), `202702200001` (export),
`202702210001` (terms), `202702220001` (reset release), plus the two already in
the chain that this work depends on (`202702160001`, `202702170001`).

| # | Check | How | Expected |
|---|---|---|---|
| 2.1 | Chain applies clean | Recreate a scratch mode and run the harness pattern in §7 | 96 files, no error |
| 2.2 | Applied order on the real project | Supabase dashboard → migration history | compare against `ls supabase/migrations/*.sql \| sort` |
| 2.3 | Nothing applied twice | above | no duplicate versions |
| 2.4 | Rollback decided | — | **No rollback exists for any of the 5.** Not built. Say so, do not imply otherwise. |

**2.2 is the gate that matters.** The local chain is not evidence about the live
project. If the live project's history diverges from the file list, stop.

---

## 3. Item 22 — admin RPC grants (fixed, needs a real test)

`202702180001_beta_manual_grants.sql`

| # | Check | Expected |
|---|---|---|
| 3.1 | Admin grants | returns a uuid |
| 3.2 | Duplicate active grant | `Already active` |
| 3.3 | Revoke, then regrant | both succeed |
| 3.4 | Non-admin calling as themselves | `Unavailable` |
| 3.5 | **Non-admin posting an admin's uuid** | `Unavailable` — the fix from `2bb88fb` |
| 3.6 | Ledger rows | 3, and `granted_by` names the real admin |
| 3.7 | Ledger UPDATE/DELETE | `Immutable` |

3.5 is the one to keep. It was the hole. Both the fixed and unfixed versions pass
3.1–3.4 and 3.6–3.7, so only 3.5 distinguishes them.

**Signature changed.** Callers must drop the actor argument:
```sql
-- before (do not use)
select beta_grant_record(request, actor, parent, amount, days, ref, note);
-- now
select beta_grant_record(request, parent, amount, days, ref, note);
```

---

## 4. Item 18 — child deletion

`202702190001_child_account_deletion.sql`, function `public.child_account_delete`

| # | Check | Expected |
|---|---|---|
| 4.1 | Stranger calls | `Unavailable` |
| 4.2 | Guardian calls | `true` |
| 4.3 | Progress, attempts, link, roles rows | `0` |
| 4.4 | Profile | `display_name = 'Deleted account'` |
| 4.5 | Auth row | email scrambled to `deleted+<id>@invalid.local`, `banned_until = 'infinity'` |
| 4.6 | Parent's own account | intact |
| 4.7 | Same request id again | `true`, no second write |
| 4.8 | Audit table UPDATE | `Immutable` |

**Not built:** no UI, no Worker route, no confirmation screen. The RPC exists and
is granted to `authenticated`, but nothing calls it. A parent cannot delete a
child through the product today. Do not report this as a shipped feature.

**Design limit worth stating:** the profile is anonymised, not deleted. 51
`on delete restrict` FKs make a hard delete impossible without destroying the
audit history that makes the deletion answerable. If a reviewer asks "is the data
gone", the honest answer is: learning data yes, identity no, and there is a record
proving it happened.

---

## 5. Item 19 — data export

`202702200001_child_account_export.sql`

| # | Check | Expected |
|---|---|---|
| 5.1 | Non-guardian | `Unavailable` |
| 5.2 | Guardian | profile, ≥1 progress row, ≥1 attempt |
| 5.3 | Serialised output contains the child's email | **false** |
| 5.4 | Caps | ≤2000 progress, ≤2000 attempts, ≤200 consents |

**Not built:** no button, no route, no download. RPC only.

**Known gap:** export does not include rows from tables added after it was
written. Run 5.2 against a real child with achievements and homework present and
compare against the deletion list in §4.3 — if a table is deleted but not
exported, the export is incomplete and that is a finding.

---

## 6. Item 26 — terms acceptance

`202702210001_signup_terms_acceptance.sql`

| # | Check | Expected |
|---|---|---|
| 6.1 | Signup carrying version + accepted | row with `accepted = true`, timestamp set |
| 6.2 | Signup with `terms_accepted` false | refused, `Terms acceptance is required to create an account` |
| 6.3 | Signup with no metadata at all | same refusal |
| 6.4 | Table UPDATE / DELETE | `Immutable` |
| 6.5 | `my_signup_acceptance()` | own row only |
| 6.6 | Form refuses to submit unticked | no network call |

**Blocking interaction — do this before applying:** the trigger now **refuses any
signup that does not carry acceptance**. That includes:
- the Supabase dashboard's "create user" button,
- any seeded test account,
- any script calling the Admin API directly.

All of those will start failing with a 500 the moment this migration is applied.
That is intended, but it will look like a broken project. Create accounts via the
signup form, or insert acceptance metadata explicitly.

**Version string is permanent.** Acceptance records `POLICY_VERSION`, currently
`draft-2026-11-16.3`. Bump `src/legal/policies.ts` **before** real users sign up,
or every recorded acceptance points at a version you no longer show.

---

## 7. Item 20 — stuck reset release

`202702220001_child_reset_release.sql`

| # | Check | Expected |
|---|---|---|
| 7.1 | Claim a reset, then read child data | blocked |
| 7.2 | Release within 15 min | `Too soon` |
| 7.3 | Stranger releases | `Unavailable` |
| 7.4 | Guardian releases after 15 min | timestamp; state `abandoned` |
| 7.5 | Child permitted again | `true`; login target resolves |
| 7.6 | Release twice | same timestamp, no error |
| 7.7 | Release a `completed` reset | `Unavailable` |
| 7.8 | UPDATE an abandoned row | `Immutable` |

**This is latent, not live.** The Worker's reset route returns 503 today
(`server/child-account-worker.ts` → `unavailable()`), so no claim can be made in
production. The lock becomes reachable the moment that route is wired. Test 7
before enabling child resets, not after.

**Six functions were replaced** to narrow `state='claimed'` to the in-flight
meaning. If any of them is later redefined from an older file, the release
silently stops working and the child is locked again. Diff against `202702220001`
after any role/link change.

---

## 8. What is still not built (do not let a checklist imply otherwise)

| Feature | State |
|---|---|
| Payments (Flitt / Payzee) | 0% runtime. Merchant KYC is external, 1–3 weeks, not ours. |
| Admin UI for grants | none — SQL only |
| UI for delete / export / release | none — RPCs only |
| Child create / reset routes | 503 |
| Durable attempt outbox | prototype, never opened by the app |
| Verified achievements & streaks | not built; client scores are not evidence |
| Email | **Staging `iywg` has Resend SMTP configured** (`noreply@axiacad.uk`, port 465, 60/hr). Not a blocker. Only the separate production copy lacks it. |
| Monitoring, backup/restore rehearsal | not built, not rehearsed |

---

## 9. Harness pattern (rebuild it, `.scratch/` is gitignored)

The local Postgres harness needs shims. These are the exact ones that were
missing and the errors they produced — expect them again on a fresh machine:

| Missing shim | Error you get |
|---|---|
| `auth.sessions.created_at` | `column a.created_at does not exist` in `202702170001` |
| `auth.users.raw_user_meta_data` | `record "new" has no field "raw_user_meta_data"` |
| `auth.users.encrypted_password` | `record "new" has no field "encrypted_password"` |
| `auth.users.phone`, `phone_change` | `record "new" has no field "phone"` |
| `curriculum_topics/units/subunits` seed rows | FK violation on `student_progress` |
| student role inserted **before** parent link | `Role reinstatement requires relationship review` |
| actor set via `set_config('request.jwt.claim.sub', …)` | `Not authorized` from `guard_student_attempt_role` |

Other required shims: roles `anon` / `authenticated` / `service_role`, schema
`academy_private`, `auth.uid()`, `auth.jwt()`, `auth.role()`. Strip top-level
`begin;` / `commit;` per file. Use `pg.getPgClient('postgres','127.0.0.1')` — not
`getClient()`.

**None of this is a substitute for the real project.** It proves SQL logic, not
Supabase ownership, grants, Auth behaviour or RLS as seen over PostgREST.

---

## 10. Order of work

1. §1 gates on `2bb88fb`.
2. §2.2 — compare live migration history against the file list. **Stop if it diverges.**
3. §6 first (terms), because it changes signup for everything else.
4. §3.5 — the impersonation check.
5. §4, §5, §7.
6. Report which of §8's "not built" rows changed, if any.
