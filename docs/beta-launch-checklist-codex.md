# Beta launch checklist for Codex

**Verified state at time of writing:** `iywgnaltjjcgjzuccavj` ledger = **91 of 96**.
Migrations `202702180001` → `202702220001` have never been applied.

Every box has a command and the output that proves it. A tick without pasted
output is not a tick.

---

## Phase 0 — Confirm you are pointed at the right project

| # | Check | Command | Expected |
|---|---|---|---|
| 0.1 | Target is `iywgnaltjjcgjzuccavj` | `supabase projects list` | axiacad.uk's project |
| 0.2 | Ledger before starting | `supabase migration list --project-ref iywgnaltjjcgjzuccavj` | **91** rows, latest `202702170001` |
| 0.3 | Do **not** touch `wxxgwayrieasrzngpuul` | — | dead copy, leave it |

If 0.2 does not show 91, stop. Something has changed and every later number is wrong.

---

## Phase 1 — Apply the five migrations

One at a time, version order, stop on first failure.

| # | File | Ledger after |
|---|---|---|
| 1.1 | `202702180001_beta_manual_grants.sql` | 92 |
| 1.2 | `202702190001_child_account_deletion.sql` | 93 |
| 1.3 | `202702200001_child_account_export.sql` | 94 |
| 1.4 | `202702210001_signup_terms_acceptance.sql` | 95 |
| 1.5 | `202702220001_child_reset_release.sql` | 96 |

**Rule:** never edit an applied migration. Fix forward.

---

## Phase 2 — Prove the objects exist

Run this. Every `ok` must be `true`. Paste the output.

```sql
select 'beta_grants table' as check,
  exists(select 1 from pg_tables where schemaname='academy_private' and tablename='beta_grants') as ok
union all select 'child_deletions table',
  exists(select 1 from pg_tables where schemaname='academy_private' and tablename='child_deletions')
union all select 'signup_acceptances table',
  exists(select 1 from pg_tables where schemaname='academy_private' and tablename='signup_acceptances')
union all select 'password_requests has abandoned',
  exists(select 1 from pg_constraint where conname='child_account_password_requests_state_check'
          and pg_get_constraintdef(oid) like '%abandoned%')
union all select 'released_at column',
  exists(select 1 from information_schema.columns where table_schema='academy_private'
          and table_name='child_account_password_requests' and column_name='released_at')
union all select 'provision_signup_role enforces terms',
  (select pg_get_functiondef(p.oid) like '%Terms acceptance is required%'
   from pg_proc p join pg_namespace n on n.oid=p.pronamespace
   where n.nspname='academy_private' and p.proname='provision_signup_role')
union all select 'beta_require_admin has no args',
  exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
         where n.nspname='academy_private' and p.proname='beta_require_admin'
           and pg_get_function_identity_arguments(p.oid)='')
union all select 'beta_grant_record has 6 params',
  exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
         where n.nspname='public' and p.proname='beta_grant_record'
           and (select count(*) from unnest(p.proargtypes))=6);
```

---

## Phase 3 — The five features (33 checks)

Full detail in `docs/prompt-apply-and-test-features.md`. Summary:

| Section | Checks | Focus |
|---|---|---|
| Beta grants | 1–7 | **5 = impersonation** (must be a signature error, not a grant) |
| Deletion | 8–15 | **9 may fail on an FK defect — expected** |
| Export | 16–19 | 18 = no email in serialised output |
| Terms | 20–25 | **25 = dashboard create-user now fails — expected** |
| Reset release | 26–33 | 31 = release twice returns same timestamp |

### Known-expected failures — do not "fix" by weakening

- **Check 25** — the terms migration refuses every signup without acceptance,
  including the Supabase dashboard's create-user button. Intended.
- **Check 9** — may fail on `signup_acceptances_user_id_fkey` or
  `role_lifecycle_epochs_user_id_fkey`. Both real; both need a new migration.
  **Do not add `ON DELETE CASCADE` to `role_lifecycle_epochs`** — it is
  tamper-evidence and cascading it destroys the record it exists to keep.

---

## Phase 4 — Fix the deletion defect (expected work)

If check 9 fails, write **one new migration** (`202702230001_...`):

1. `academy_private.signup_acceptances` — give the erasure path a way through.
   The FK to `auth.users` blocks deletion, and the immutability trigger raises on
   every `DELETE`. Preserve the acceptance fact (version + timestamp) without an
   FK to a destroyed identity.
2. `academy_private.role_lifecycle_epochs` — `guard_role_reinstatement` must not
   rewrite epochs when the parent `profiles` row is being deleted. **Not** a
   cascade.

| # | Check | Expected |
|---|---|---|
| 4.1 | Delete an `auth.users` row with a profile + role | succeeds |
| 4.2 | `role_lifecycle_epochs` rows for that user | gone or retained, but delete did not fail |
| 4.3 | Re-run checks 8–15 | all pass |
| 4.4 | A normal role revoke still writes an epoch | unchanged behaviour |

---

## Phase 5 — Ship `choose_email_role`

The function exists on the live project and in no migration file. Without it a
database rebuilt from the repo cannot run role selection.

| # | Check | Expected |
|---|---|---|
| 5.1 | Copy `supabase/review/email-role-self-enrollment-candidate.sql` into `supabase/migrations/` | new file |
| 5.2 | Body matches production | earlier diff showed **identical, 195 lines** |
| 5.3 | Apply | function exists, same grants |
| 5.4 | `anon=false`, `authenticated=true`, `service_role=false` | as before |

---

## Phase 6 — Config and deploy

| # | Item | Value |
|---|---|---|
| 6.1 | `CHILD_ACCOUNTS_ENABLED` | `"true"` |
| 6.2 | `CHILD_ACCOUNT_ALLOWED_ORIGIN` | `https://axiacad.uk` |
| 6.3 | `CHILD_ACCOUNT_RATE_KEY` | 32+ chars, server-side secret |
| 6.4 | `VITE_PARENT_ENABLED` | `"true"` |
| 6.5 | `VITE_CHILD_ACCOUNTS_REVIEW` | `"true"` |
| 6.6 | `VITE_SUPABASE_PUBLISHABLE_KEY` | **not** `ANON_KEY` |
| 6.7 | `POLICY_VERSION` in `src/legal/policies.ts` | bump off `draft-2026-11-16.3` |
| 6.8 | Build | `npm run build` → `✓ built` |
| 6.9 | Deploy | record the Wrangler version ID |

**6.7 matters:** acceptance records the version string permanently. Bump it
before real users sign up, not after.

---

## Phase 7 — Production smoke test on axiacad.uk

| # | Step | Expected |
|---|---|---|
| 7.1 | Sign up with a real address | confirmation email arrives |
| 7.2 | Click the link | lands on `/#/account/confirmed` |
| 7.3 | Sign in, choose a role | `choose_email_role` returns `created` |
| 7.4 | `my_signup_acceptance()` | row with the **new** version, `accepted = true` |
| 7.5 | Parent area loads | no 403 on `/api/child/list` |
| 7.6 | Create a child | succeeds — **if 403, see note below** |
| 7.7 | Admin records a grant | `beta_grant_ledger()` shows it, attributed correctly |
| 7.8 | Student signs in and answers a question | attempt saved |

### If 7.6 returns 403

`child-account-gateway.ts:72` requires `recentAuth`: a **password or TOTP login
within 15 minutes** (`child-account-runtime.ts:17`). A Google session, or any
session older than 900s, gets 403 on create and reset with no way to refresh it.
Report which body you got:

- `{"error":"unavailable"}` → recentAuth
- `{"error":"origin_not_allowed"}` → origin config
- nothing / request never routed → Worker not deployed

---

## Phase 8 — Operations

| # | Item | Command |
|---|---|---|
| 8.1 | Schedule rate-window pruning | `select cron.schedule('child-prune','0 3 * * *','select public.child_account_prune_rate_windows()')` |
| 8.2 | Confirm it registered | `select jobname, schedule from cron.job` |
| 8.3 | Final ledger | **96**, latest `202702220001` |
| 8.4 | Merge branch to `main` | `gh pr list` shows it closed |

---

## Definition of done

All of these, with pasted output:

- [ ] Ledger 96/96, nothing extra
- [ ] Phase 2 query: 8/8 `true`
- [ ] 33 checks: 31+ pass, 2 known-expected documented
- [ ] Deletion works end to end (Phase 4)
- [ ] Real signup → email → role → child → grant, on axiacad.uk
- [ ] Cron job registered
- [ ] Branch merged

---

## Out of scope — no prompt changes these

| | Why |
|---|---|
| Taking payments | Flitt/Payzee KYC, 1–3 weeks, external. Beta runs on manual grants. |
| Lawyer sign-off | Policies still say `draft-`. A human signs this off. |
| Monitoring owner | Somebody has to be on call. That is a person, not a task. |

Beta launches on **manual grants**, not card payments. Say that plainly to any
family you onboard.
