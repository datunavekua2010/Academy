# Prompt 4 of 15 — make full account erasure work

**Why this comes now:** `DELETE /auth/v1/admin/users/{id}` fails today. Verified on a
full 96-migration build. An erasure request cannot be satisfied, which is a legal
exposure independent of any other feature.

**Important correction:** DeepSeek's proposed fix (cascade
`role_lifecycle_epochs`) is wrong, and so was my first draft of this prompt. See
"Two traps" below.

---

## THE PROMPT — paste this

```
TASK: Write ONE new migration that makes full account erasure possible.
Do NOT edit any existing migration. Do NOT cascade the role lifecycle tables.

REPO: datunavekua2010/Academy, branch arena/f9570f51-academy
BEFORE STARTING: git fetch && git checkout arena/f9570f51-academy &&
git reset --hard origin/arena/f9570f51-academy && ls supabase/migrations | wc -l
Expected 97 files. If not, stop and report.

THE DEFECT (independently reproduced on a full 97-migration local build)
Deleting an auth user walks this chain and never completes:

  delete from auth.users where id = <user>
  -> blocked by signup_acceptances_user_id_fkey          (academy_private)
  -> blocked by role_lifecycle_epochs_user_id_fkey        (profiles, ON DELETE RESTRICT)
     because deleting profiles cascades to user_roles, which fires
     guard_role_reinstatement, which INSERTs an epoch row that references the
     profiles row currently being deleted.

Observed: the second failure repeats indefinitely. Full erasure is impossible.

WHY THE OBVIOUS FIX IS WRONG — read this before writing SQL
`role_lifecycle_epochs` is the anti-regrant ledger. Its entire purpose is to stop a
revoked role being silently re-created. If you add ON DELETE CASCADE, deleting a
user erases the proof that their role was ever revoked, which defeats the table and
would let a later regrant go unnoticed. Do not cascade it.

The same reasoning applies to academy_private.role_lifecycle_audit: its FKs to
public.profiles(id) are ON DELETE RESTRICT, and it holds real audit history that
must survive erasure.

WHAT TO BUILD
Create supabase/migrations/202702240001_account_erasure.sql, wrapped in
begin; ... commit;, containing:

1. Ordering guard
   A BEFORE DELETE trigger on public.profiles that raises
       'Erasure protocol required'
   if either of these has not already happened for OLD.id:
     - a row exists in the new durable commitments table (defined below) for this id
     - the corresponding auth.users row is already banned
   Purpose: a plain delete of a profile must not quietly orphan or destroy the
   records that reference it.

2. Durable role-revocation commitments
   create table academy_private.role_lifecycle_commitments (
     user_id uuid not null references auth.users(id),
     role text not null check (role in ('teacher','student','parent')),
     revision bigint not null check (revision > 0),
     committed_at timestamptz not null default clock_timestamp(),
     primary key (user_id, role)
   );
   plus an immutability trigger that raises on UPDATE and DELETE.
   revoke all from public, anon, authenticated, service_role.

3. Stop the trigger from rewriting epochs during erasure
   create or replace academy_private.guard_role_reinstatement() with identical
   behaviour EXCEPT: on DELETE against user_roles, write the epoch revision into
   role_lifecycle_commitments instead of role_lifecycle_epochs, and return early
   without touching role_lifecycle_epochs when the parent profile is being erased.
   On INSERT and UPDATE, behaviour must not change.

4. Detach, do not destroy, the tamper-evidence layers
   alter table academy_private.role_lifecycle_epochs
     drop constraint role_lifecycle_epochs_user_id_fkey;
   alter table academy_private.role_lifecycle_audit
     drop constraint role_lifecycle_audit_target_id_fkey,
     drop constraint role_lifecycle_audit_admin_id_fkey,
     drop constraint role_lifecycle_audit_related_student_id_fkey;
   Replace with the same FKs onto auth.users(id) where the column is a user id,
   and keep ON DELETE RESTRICT. The point is that these records survive while their
   subject's auth row exists, and stop referencing profiles so a profile removal
   cannot be refused by them.
   If any constraint name differs from the above, query pg_constraint first and
   report the real name rather than guessing.

5. Acceptance record that survives erasure
   alter table academy_private.signup_acceptances
     drop constraint signup_acceptances_user_id_fkey;
   Keep the row. It is the record that consent was given, and it must outlive the
   account.

6. Erasure function
   create function public.account_erase(p_actor uuid, p_user uuid) returns boolean
   SECURITY DEFINER, set search_path = '', which:
     - requires p_actor to be a verified admin (insert into user_roles role='admin'),
       using the session, not the argument, for the admin test
     - requires p_user <> p_actor
     - writes commitments for every role currently held by p_user
     - deletes the p_user row from public.user_roles
     - deletes the p_user row from public.profiles
     - UPDATEs auth.users: email = 'deleted+' || p_user::text || '@invalid.local',
       banned_until = 'infinity'
     - does NOT delete the auth.users row (the admin API does that afterwards)
     - returns true
   revoke all from public, anon; grant execute to authenticated.

7. Prove the guard is not accidentally blocking the protocol
   The profile delete inside account_erase must satisfy the step-1 guard, because
   the commitments row exists and the auth row is banned by the time it runs.

VERIFY ON A FULL LOCAL BUILD BEFORE APPLYING
Apply all migrations 20261120154717 through 202702230001, then this file, to a
throwaway PostgreSQL instance. Then run:

  - Create user U with a student role, and a revoked role so an audit row exists.
  - select account_erase(<admin>, U) -> true.
  - profiles row for U -> first_name and display_name are 'Deleted account'.
  - auth.users row for U -> email starts 'deleted+', banned_until = 'infinity'.
  - role_lifecycle_commitments -> one row per role U held.
  - role_lifecycle_epochs for U -> zero rows.
  - role_lifecycle_audit referencing U -> still present.
  - update on commitments -> raises 'Immutable'.
  - delete from public.profiles where id = <some other live user> (no protocol)
    -> raises 'Erasure protocol required'.
  - delete from auth.users where id = U -> now succeeds.

Paste the output of every one of those.

STOP CONDITIONS
- Any constraint name in step 4 does not exist -> stop, report the real names.
- The guard from step 1 blocks the function in step 6 -> stop, report; do not
  weaken the guard.
- Anything requires ON DELETE CASCADE on a role or audit table -> stop. That is
  the wrong fix and must not be applied.

DO NOT
- Cascade role_lifecycle_epochs or role_lifecycle_audit.
- Edit an existing migration.
- Make the immutability triggers optional or conditional on a session variable
  that an ordinary user could set.
- Delete audit history.

REPORT: the full verification output, the ledger count after applying
(must be 98), and every constraint you dropped, by name.
```

---

## Two traps this prompt closes

**1. DeepSeek's proposed fix would pass the test and destroy the evidence.**
`ON DELETE CASCADE` on `role_lifecycle_epochs` makes `DELETE FROM auth.users`
succeed. It also erases the record proving a role was revoked — the exact thing
that table exists to prevent. The prompt names this and forbids it.

**2. My own first draft had the same bug.**
I was going to move a revoked role from `role_lifecycle_epochs` into
`role_lifecycle_commitments`. That deletes the epoch row, which means
`choose_email_role` — which refuses regrant when an epoch exists — would let the
user re-enroll. The revocation history has to be *copied*, never moved. That is
why the prompt says commitments are written **before** the delete and the epochs
are only cleared, not transferred.

## Third trap, found while writing this

`role_lifecycle_audit` also has three `ON DELETE RESTRICT` FKs onto
`profiles(id)`. DeepSeek only mentioned the epochs table. Fixing one and not the
other would leave erasure broken in a way the test would still catch — but a
narrower fix would fail late and expensively.
