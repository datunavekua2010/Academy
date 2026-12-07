# Prompt 3 of 15 — child deletion must check who is calling

**Priority: this is a live security defect on `iywg`, not a latent one.**

`public.child_account_delete(p_request, p_parent, p_child, p_reason)` never reads
`auth.uid()`. Confirmed twice:

- repo, `supabase/migrations/202702190001_child_account_deletion.sql`: the word
  `actor` does not occur in the function body at all
- live, `pg_get_functiondef` on `iywgnaltjjcgjzuccavj`:
  `position('auth.uid()' in body) = 0`, `authenticated` may execute,
  `prosecdef = true`

Every sibling function in the family (export, claim, release, finish) resolves the
caller from the session. Only delete trusts an argument. A third party who knows a
real `(parent_id, child_id)` pair can wipe that child's learning data, scrub the
profile, ban the auth row, and write a `child_deletions` row attributing the
request to the victim parent.

---

## THE PROMPT — paste this

```
TASK: Fix a live authorization defect in public.child_account_delete and verify it
on a full local build before applying. Do NOT edit any existing migration.

REPO: datunavekua2010/Academy, branch arena/f9570f51-academy
BEFORE STARTING: git fetch && git checkout arena/f9570f51-academy &&
git reset --hard origin/arena/f9570f51-academy && ls supabase/migrations | wc -l
Report the count. Expect 97. If 98, prompt 4 (account erasure) already landed and
you must tell me before continuing.

THE DEFECT
public.child_account_delete(p_request uuid, p_parent uuid, p_child uuid, p_reason text)
is SECURITY DEFINER and granted to authenticated, but the string auth.uid() does not
appear anywhere in its body. It checks that p_parent and p_child are linked in
parent_students, and then acts as p_parent without ever checking that the caller IS
p_parent.

Compare with its siblings, which are correct:
  child_account_export(p_child)          -> actor := auth.uid(); filters on ps.parent_id = actor
  child_account_release_reset(...)       -> if actor <> p_parent then raise 'Unavailable'
  child_account_claim_reset(...)         -> filters on parent_id = actor

WHAT TO BUILD
Create supabase/migrations/202702240001_child_delete_caller.sql, wrapped in
begin; ... commit;

1. create or replace function public.child_account_delete(
     p_request uuid, p_parent uuid, p_child uuid, p_reason text
   ) returns boolean
   Keep the signature unchanged so no client call site breaks. Keep
   security definer set search_path = ''. Keep every existing branch, message and
   insert exactly as they are. Add only:

     declare actor uuid := (select auth.uid());
     ...
     if actor is null or actor <> p_parent then
       raise exception 'Unavailable';
     end if;

   Place this as the FIRST statement in the body, before the idempotent-replay
   branch, so a forged retry cannot read back another family's request id either.

   Also change the child_deletions insert to use actor rather than p_parent for
   both parent_id and requested_by. They are equal by the guard above, but the
   record should name the verified session, not the argument.

2. Do not change the row-level security settings on any table.
3. Do not touch profiles, auth.users, or any other function.
4. Re-issue the grants so they cannot have drifted:
     revoke all on function public.child_account_delete(uuid,uuid,uuid,text) from public, anon;
     grant execute on function public.child_account_delete(uuid,uuid,uuid,text) to authenticated;

VERIFY ON A FULL LOCAL BUILD BEFORE APPLYING
Apply every migration from 20261120154717 up to 202702230001, then this file, to a
throwaway PostgreSQL instance. Create two parents A and B, each with one managed
child (CHILD_A linked to A, CHILD_B linked to B), plus an admin. Then prove:

  1. As A: child_account_delete(<r1>, A, CHILD_A, 'request') -> true.
  2. As B: child_account_delete(<r2>, A, CHILD_A, 'attack')  -> raises 'Unavailable'.
     *** This is the defect. It must raise. ***
  3. As B: child_account_delete(<r3>, A, CHILD_B, 'attack')  -> raises 'Unavailable'.
  4. As B: child_account_delete(<r4>, B, CHILD_B, 'own')     -> true. B may erase
     their own child.
  5. After (2), the row counts for CHILD_A are unchanged: exercise_attempts,
     student_progress, parent_students, user_roles, and
     academy_private.child_deletions must all be identical to before the call.
  6. After (2), auth.users.email for CHILD_A is unchanged and banned_until is null.
  7. Anon cannot execute the function.
  8. pg_get_functiondef shows auth.uid() is now present, and position() > 0.

Paste the raw output of all eight.

STOP CONDITIONS
- If (2) returns true rather than raising, stop and report — the guard is misplaced.
- If the migration count is 98, stop: prompt 4 landed and the file must be renumbered.
- Do not widen any grant to anon to make a test pass.

DO NOT
- Rewrite the body from scratch. Use create or replace and preserve the existing
  logic byte for byte apart from the two changes listed.
- Remove the p_parent parameter.
- Touch the audit or role lifecycle tables.

REPORT: the verification output, the new migration's filename, and the ledger
count after applying.
```

---

## Why keep `p_parent` rather than drop it

Dropping it forces a client change for no benefit and risks a caller passing the
wrong argument silently. `beta_grant_record` dropped its actor parameter because
that was a *new* function; this one already has callers. Guard it in place.

## Why the guard goes first

The replay branch returns `true` for a repeated request id *before* any ownership
test. Put the actor check after it and a forged retry can confirm another
family's deletion request exists. First statement, or not at all.

## What this does not fix

`p_request` is still attacker-chosen, and the function still acts on a child whose
consent rows it deletes. Widening the guard is not the goal here — establishing
that the caller is the parent is. If you later add staff-initiated deletion, that
needs a separate admin-authorised path, not another argument.
