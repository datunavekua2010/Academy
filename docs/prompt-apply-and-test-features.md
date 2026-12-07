# Prompt: apply the 5 migrations and test the five features

Copy the block below into Codex. It is self-contained.

---

## What this fixes

`iywgnaltjjcgjzuccavj` (the project that serves axiacad.uk, now offline and acting as
staging) is at migration **91 of 96**. Five migrations have never been applied:

| Version | Name |
|---|---|
| `202702180001` | `beta_manual_grants` |
| `202702190001` | `child_account_deletion` |
| `202702200001` | `child_account_export` |
| `202702210001` | `signup_terms_acceptance` |
| `202702220001` | `child_reset_release` |

Until these land, there is no way to record a payment, delete or export a child's
data, accept terms at signup, or release a stuck password reset. Any test that
reports on those features is reporting on objects that do not exist.

---

# THE PROMPT

You are working on the Supabase project `iywgnaltjjcgjzuccavj`. It is a staging
database; the site is offline. The repository is `datunavekua2010/Academy`,
branch `arena/f9570f51-academy`.

## Step 1 — Apply the five migrations, in version order, one at a time

Files are in `supabase/migrations/`. Apply each in this exact order and do not
combine them:

```
202702180001_beta_manual_grants.sql
202702190001_child_account_deletion.sql
202702200001_child_account_export.sql
202702210001_signup_terms_acceptance.sql
202702220001_child_reset_release.sql
```

After each file, confirm the ledger has advanced by exactly one version. If any
file fails, **stop** — report the error text and do not continue to the next file
and do not retry the failed one.

Do not edit any migration file. If a file fails, the fix belongs in a new
migration, not in an applied one.

## Step 2 — Prove the objects exist

Run this and paste the output verbatim. Every row must be `true`.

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
union all select 'password_requests has released_at',
  exists(select 1 from information_schema.columns
          where table_schema='academy_private'
            and table_name='child_account_password_requests'
            and column_name='released_at')
union all select 'provision_signup_role enforces terms',
  (select pg_get_functiondef(p.oid) like '%Terms acceptance is required%'
   from pg_proc p join pg_namespace n on n.oid=p.pronamespace
   where n.nspname='academy_private' and p.proname='provision_signup_role')
union all select 'beta_require_admin takes no arguments',
  exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
         where n.nspname='academy_private' and p.proname='beta_require_admin'
           and pg_get_function_identity_arguments(p.oid)='')
union all select 'beta_grant_record has 6 params',
  exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
         where n.nspname='public' and p.proname='beta_grant_record'
           and (select count(*) from unnest(p.proargtypes)) = 6);
```

## Step 3 — Run the 33 feature checks

Create four throwaway accounts (parent A, parent B, child C, admin D) and, for
each check below, report **the raw output**, not "passed".

### Section 3 — beta grants (7 checks)

Call as signed-in users, never passing an actor id.

1. Admin D records a grant for parent A -> returns a uuid.
2. Admin D records a second active grant for parent A -> error `Already active`.
3. Admin D revokes parent A -> `true`; regrant -> succeeds.
4. Parent B calls `beta_grant_record` for themselves -> `Unavailable`.
5. **Parent B calls it while passing admin D's uuid as an argument** -> must fail
   because the function no longer *has* an actor parameter. A signature error is a
   pass; a grant is a critical failure.
6. `beta_grant_ledger()` as admin -> rows present, `granted_by` names D.
7. `update` then `delete` on `academy_private.beta_grant_events` -> both `Immutable`.

### Section 4 — child deletion (8 checks)

8. Parent B calls `child_account_delete` for child C (not theirs) -> `Unavailable`.
9. Parent A calls it for child C -> `true`.
10. `exercise_attempts`, `student_progress`, `parent_students`, `user_roles` for C -> 0 rows.
11. `profiles.display_name` for C -> `Deleted account`.
12. `auth.users` for C -> email starts `deleted+`, `banned_until = 'infinity'`.
13. Parent A's own profile -> unchanged.
14. Same request id again -> `true`, and no second audit row.
15. `update` on `academy_private.child_deletions` -> `Immutable`.

**If check 9 fails**, do not work around it. Report the exact error. It is
expected to fail until the deletion FK fix is written: `signup_acceptances` has
a non-cascading FK to `auth.users` and an unconditional immutability trigger.

### Section 5 — export (4 checks)

16. Parent B calls `child_account_export` for C -> `Unavailable`.
17. Parent A calls it before deletion -> profile, progress, attempts present.
18. Serialised export contains C's email address -> must be `false`.
19. Row caps -> progress <= 2000, attempts <= 2000, consents <= 200.

### Section 6 — terms (6 checks)

20. Signup carrying `terms_version` + `terms_accepted:'true'` -> `signup_acceptances` row, `accepted = true`, timestamp set.
21. Signup with `terms_accepted:'false'` -> refused, `Terms acceptance is required to create an account`.
22. Signup with no metadata -> same refusal.
23. `update` / `delete` on `academy_private.signup_acceptances` -> `Immutable`.
24. `my_signup_acceptance()` -> own row only.
25. **The Supabase dashboard "create user" button -> now fails.** Expected. Record it.

### Section 7 — reset release (8 checks)

26. Claim a reset for C, then read C's data -> blocked.
27. Release within 15 minutes -> `Too soon`.
28. A stranger releases -> `Unavailable`.
29. Age the claim 20 minutes, then release -> timestamp returned, state `abandoned`.
30. C's data access -> permitted again; `child_account_login_target` resolves.
31. Release again -> same timestamp, no error.
32. Release a `completed` reset -> `Unavailable`.
33. `update` an abandoned row -> `Immutable`.

## Step 4 — Report

Return a table: check number, expected, actual (raw), pass/fail. Then:

- The migration ledger count before and after.
- Any check that failed, with the exact error text.
- Whether check 5 was a signature error or a grant.
- Whether check 9 failed, and on which constraint.

Do not summarise failures as "issues found". Give the error text.

---

## Known-expected failures — do not "fix" these by weakening a check

- **Check 25** (dashboard create-user fails) is intended behaviour from
  `202702210001`.
- **Check 9** may fail on `signup_acceptances_user_id_fkey` or
  `role_lifecycle_epochs_user_id_fkey`. Both are real defects; a new migration is
  needed. Do not grant `ON DELETE CASCADE` on `role_lifecycle_epochs` — that table
  is tamper-evidence and cascading it destroys the record it exists to keep.

## Do not

- Apply anything to `wxxgwayrieasrzngpuul`. It is a dead copy; leave it.
- Edit an applied migration. Fix forward.
- Report a check as passing without its raw output.
- Disable a trigger or revoke a grant to make a test go green.
