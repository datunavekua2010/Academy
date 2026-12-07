# Prompt 3 of 15 — run the 33 feature checks

**State it starts from:** ledger 97, latest `202702230001`, `beta_grant_ledger` fixed.
`user_roles` has zero admin rows.

Paste the block below verbatim.

---

```
TASK: Run 33 feature checks against Supabase project iywgnaltjjcgjzuccavj. Read-only
in effect — every fixture must be created inside a transaction you ROLL BACK.

REPO: datunavekua2010/Academy, branch arena/f9570f51-academy
BEFORE STARTING: git fetch && git checkout arena/f9570f51-academy && git reset --hard
origin/arena/f9570f51-academy && ls supabase/migrations | wc -l
Expected: 96 files on disk plus your new 202702230001_beta_ledger_admin_fix.sql = 97.
If not, stop and report.

WHY A ROLLED-BACK TRANSACTION
This project must stay clean. Create all fixtures (admin, parent A, parent B, child C),
run every check, then ROLLBACK. Do not commit fixtures. The same technique you used
for step 4b last time. At the end, prove no residue.

FIXTURES — exact statements, in this order
1. Insert into auth.users with raw_user_meta_data
   '{"terms_version":"check-v1","terms_accepted":"true"}' for every account.
   If you omit that metadata the signup trigger raises
   'Terms acceptance is required to create an account' — that is correct behaviour,
   and check 22 tests it deliberately.
2. Give the admin account a role: insert into public.user_roles(user_id,role)
   values (<admin>,'admin'). Note: the signup trigger already gave it 'student';
   a second role is fine.
3. For child C, a managed-child fixture is REQUIRED or the reset checks cannot run:
   insert into academy_private.child_account_notices(version,notice_ka)
     values ('n1', repeat('ნ',120));
   update academy_private.child_account_settings
     set enabled=true, current_notice='n1' where singleton;
   insert into academy_private.managed_child_accounts
     (request_id,parent_id,child_id,username,internal_email,display_name,
      relationship,notice_version,state)
     values (gen_random_uuid(), <parentA>, <childC>, 'kid1', 'kid1@internal.test',
             'Kid One','parent','n1','active');
   insert into academy_private.child_account_consents
     (parent_id,child_id,notice_version,relationship,state,revision)
     values (<parentA>, <childC>,'n1','parent','granted',1);
   insert into public.parent_students values (<parentA>, <childC>);
4. Curriculum rows for progress/attempt inserts:
   insert into public.curriculum_topics values(1,'t','T',0);
   insert into public.curriculum_units values(1,'t','u','U',0);
   insert into public.curriculum_subunits values(1,'t','u','s','S',0);
5. To act as a user: select set_config('request.jwt.claim.sub', <uuid>, true);
   then set local role authenticated; . Remember to reset.

THE 33 CHECKS

SECTION A — beta grants (1-7)
 1. As admin: select beta_grant_record(gen_random_uuid(), <parentA>, 1999, 30, 'R1','')
    -> returns a uuid.
 2. As admin: a second active grant for parentA -> raises 'Already active'.
 3. As admin: beta_grant_revoke(<parentA>) -> true; then beta_grant_record again -> succeeds.
 4. As parentB (not admin): beta_grant_record(gen_random_uuid(), <parentB>, 1999, 30,'R2','')
    -> raises 'Unavailable'.
 5. *** IMPERSONATION *** As parentB, call the 7-argument form that used to exist:
      select public.beta_grant_record(gen_random_uuid(), <adminUUID>, <parentB>, 1999, 30,'R3','');
    Must fail with "function ... does not exist" because the actor parameter is gone.
    A successful grant is a CRITICAL failure — stop everything and report.
 6. As admin: select * from beta_grant_ledger() -> returns rows; granted_by names admin.
 7. update then delete on academy_private.beta_grant_events -> both raise 'Immutable'.

SECTION B — child deletion (8-15)
 8. As parentB: child_account_delete(gen_random_uuid(), <parentB>, <childC>, 'x')
    -> raises 'Unavailable'.
 8b. *** IMPERSONATION *** As parentB, but claiming to be parentA:
      select child_account_delete(gen_random_uuid(), <parentA>, <childC>, 'attack');
    Must raise 'Unavailable'. A success here is a CRITICAL failure: any signed-in
    user could destroy another family's child data and forge the audit row.
    Then re-check that childC's attempts, progress and parent_students counts are
    unchanged.
 9. As parentA: child_account_delete(gen_random_uuid(), <parentA>, <childC>, 'request')
    -> returns true.
10. exercise_attempts, student_progress, parent_students, user_roles for childC -> 0 rows.
11. profiles.display_name for childC -> 'Deleted account'.
12. auth.users for childC -> email starts 'deleted+', banned_until = 'infinity'.
13. parentA's own profile -> unchanged (display_name still theirs).
14. Repeat the SAME request id -> returns true, and child_deletions row count stays 1.
15. update and delete on academy_private.child_deletions -> both raise 'Immutable'.

SECTION C — export (16-19)
    Do these BEFORE check 9 deletes childC. Reorder freely, just say so.
16. As parentB: child_account_export(<childC>) -> raises 'Unavailable'.
17. As parentA: child_account_export(<childC>) -> jsonb with child/progress/attempts.
18. The serialised export must NOT contain childC's auth email -> must be false.
19. Caps: progress <= 2000, attempts <= 2000, consents <= 200.

SECTION D — terms (20-25)
20. Insert a new auth.users row WITH terms metadata -> signup_acceptances row exists,
    accepted = true, accepted_at is not null, terms_version = 'check-v1'.
21. Insert a new auth.users row with terms_accepted 'false' -> raises
    'Terms acceptance is required to create an account'.
22. Insert a new auth.users row with NO raw_user_meta_data -> same raise.
23. update and delete on academy_private.signup_acceptances -> both raise 'Immutable'.
24. As a user: select * from my_signup_acceptance() -> exactly that user's row.
    As a different user: their own row, not the first user's.
25. Confirm the Supabase dashboard "create user" path would now fail: assert that any
    auth.users insert without the two metadata fields raises. Report the message.

SECTION E — reset release (26-33)
26. As parentA: child_account_claim_reset(<req>,<parentA>,<childC>) -> true.
    Then managed_child_permitted(<childC>) -> false (child is blocked).
27. As parentA: child_account_release_reset(<req>,<parentA>,<childC>) -> raises 'Too soon'.
28. As parentB: same call -> raises 'Unavailable'.
29. Backdate: update academy_private.child_account_password_requests
      set created_at = now() - interval '20 minutes' where request_id=<req>;
    As parentA: release -> returns a timestamptz. state must be 'abandoned',
    released_at not null.
30. managed_child_permitted(<childC>) -> true. child_account_login_target('kid1')
    -> returns 1 row.
31. Release again -> returns the SAME timestamp, no error.
32. Claim again with a new request id, finish_reset -> true. Then release_reset on that
    completed row -> raises 'Unavailable'.
33. update an abandoned row (set state='claimed') -> raises 'Immutable'.

ONE EXTRA — not part of the 33, expected to FAIL
34. delete from auth.users where id = <parentB>;
    This is full account erasure. It is EXPECTED to fail, on
    signup_acceptances_user_id_fkey or role_lifecycle_epochs_user_id_fkey.
    Report the exact constraint name. Do NOT fix it, do NOT cascade anything.

REPORT
A table: check number, expected, actual (raw), pass/fail.
Then:
- Which checks failed, with exact error text.
- Check 5 specifically: was it "function does not exist", or a grant?
- Check 34: which constraint blocked it.
- After ROLLBACK: counts of profiles, user_roles, parent_students, auth.users,
  beta_grants, child_deletions — all must match the values before you started
  (report both numbers).

STOP CONDITIONS
- Check 5 succeeding = stop immediately, report, change nothing else.
- More than one beta_require_admin overload = stop, report.
- Do not leave any fixture behind. If ROLLBACK does not restore the counts, say so.

DO NOT
- Edit any migration.
- Grant ON DELETE CASCADE on role_lifecycle_epochs.
- Disable a trigger or revoke a grant to make a check pass.
- Commit or persist fixtures in this database.
```

---

## What I expect

| Section | Prediction |
|---|---|
| A (1–7) | pass, if step 5 returns a signature error |
| B (8–15) | **pass** — `child_account_delete` never touches `auth.users` |
| C (16–19) | pass |
| D (20–25) | pass; 25 is the intended cliff |
| E (26–33) | pass |
| 34 | **fails** — full erasure, blocked by an FK |

If that holds, child deletion works and only *whole-account* erasure is broken. Different defect, different fix, still needed before launch.
