# Prompt 5 of 15 — account erasure, rewritten against live constraints

**Rewritten because my previous spec was wrong in three places and DeepSeek
correctly refused to apply it.** The corrections, sourced from `iywg`:

| My claim | Live reality |
|---|---|
| "delete the profile, anonymise as Deleted account" | Deleting the profile destroys the row you then describe. **Update in place**, as `child_account_delete` already does at line 98 |
| only two role-lifecycle FKs block erasure | **44** FKs reference `profiles(id)` as RESTRICT or NO ACTION. Deleting a profile is blocked 44 ways, not 2 |
| re-point audit FKs onto `auth.users` | 13 audit rows already reference **neither** `profiles` nor `auth.users`. A validated FK cannot be added over them (23503 on a proven-enforced constraint) |

On the `auth.users` deletion question, DeepSeek's second objection is **valid and I
was wrong**: re-pointing audit FKs onto `auth.users(id)` ON DELETE RESTRICT does
block `delete from auth.users`. But that deletion is a stated goal, so the FKs must
reference `profiles` and be cleared during erasure, OR the auth row must be row-stubbed
rather than deleted. This prompt chooses: **retain the profile row**, so FKs stay
satisfied and no FK surgery is needed at all.

---

## THE PROMPT — paste this

```
TASK: Write ONE migration that makes account erasure possible. The previous attempt
was correctly refused; this version is corrected against live constraints. Do NOT
edit an existing migration.

REPO: datunavekua2010/Academy, branch arena/f9570f51-academy
BEFORE STARTING: git fetch && git checkout arena/f9570f51-academy &&
git reset --hard origin/arena/f9570f51-academy && ls supabase/migrations | wc -l
Expected 99 (migrations 20261120154717 .. 202702240001). Report the count.

CONTEXT YOU MUST NOT RE-DERIVE
- academy_private.role_lifecycle_audit already has an action value 'role_restored'.
  The repo allowed it in 202612040001_role_regrant_review.sql. That is not a defect.
- 44 foreign keys reference public.profiles(id) with ON DELETE RESTRICT or NO ACTION.
  Deleting a profile row is therefore blocked in 44 ways. Do not try to delete it.
- 13 rows in academy_private.role_lifecycle_audit reference admin_id / target_id
  values that exist in neither public.profiles nor auth.users. The FK is enforced
  (a probe insert with random uuids raises 23503), so those rows predate enforcement
  and cannot be back-referenced. Do not re-point FKs onto auth.users for these.
- academy_private.signup_acceptances has a user_id FK onto auth.users with NO ACTION.
  It already blocks deleting an auth row. This is expected and must be handled.

DESIGN — RETAIN THE ROW
Erasure anonymises in place. It does NOT delete public.profiles and does NOT delete
the auth.users row. This is the same shape as public.child_account_delete, which
updates profiles at line 98 rather than removing it. Because the rows survive, no
foreign key has to be dropped, re-pointed or cascaded. Prefer this over FK surgery.

WHAT TO BUILD
Create supabase/migrations/202702250001_account_erasure.sql, wrapped in begin; ... commit;

1. Durable revocation receipt
   create table academy_private.role_lifecycle_commitments (
     user_id uuid not null,
     role text not null check (role in ('teacher','student','parent')),
     revision bigint not null check (revision > 0),
     committed_at timestamptz not null default clock_timestamp(),
     primary key (user_id, role)
   );
   No foreign key on user_id, deliberately: this receipt must outlive the account
   and must not be blocked by, or block, any row removal. Add an immutability
   trigger raising 'Immutable' on UPDATE and DELETE. Revoke all from public, anon,
   authenticated, service_role.

2. Erasure receipt
   create table academy_private.account_erasures (
     request_id uuid primary key,
     user_id uuid not null,
     actor_id uuid not null,
     roles_cleared text[] not null,
     erased_at timestamptz not null default clock_timestamp()
   );
   Immutability trigger raising 'Immutable' on UPDATE and DELETE.
   Revoke all from public, anon, authenticated, service_role.

3. Erasure function
   create function public.account_erase(p_request uuid, p_user uuid) returns boolean
   language plpgsql security definer set search_path = '' as $$
   declare actor uuid := (select auth.uid());
           live_roles text[];
   begin
     if actor is null or p_request is null or p_user is null then raise 'Unavailable'; end if;
     if actor = p_user then raise 'Unavailable'; end if;
     -- admin check from the SESSION, never an argument
     perform 1 from public.user_roles where user_id = actor and role = 'admin' for key share;
     if not found then raise 'Unavailable'; end if;
     -- idempotent replay
     if exists (select 1 from academy_private.account_erasures where request_id = p_request) then return true; end if;
     if not exists (select 1 from public.profiles where id = p_user) then raise 'Unavailable'; end if;

     -- (a) keep the revocation history, do not destroy it
     insert into academy_private.role_lifecycle_commitments(user_id, role, revision)
       select e.user_id, e.role, e.revision from academy_private.role_lifecycle_epochs e
       where e.user_id = p_user
       on conflict (user_id, role) do nothing;

     select array_agg(role) into live_roles from public.user_roles where user_id = p_user;
     insert into academy_private.role_lifecycle_commitments(user_id, role, revision)
       select distinct u.user_id, u.role,
              coalesce((select e.revision from academy_private.role_lifecycle_epochs e
                        where e.user_id = u.user_id and e.role = u.role), 1)
       from public.user_roles u where u.user_id = p_user
       on conflict (user_id, role) do nothing;

     -- (b) remove live authority. Revisions must NOT be bumped here: erasure is not
     -- an administrative revocation and the receipt preserves the count.
     delete from public.user_roles where user_id = p_user;

     -- (c) anonymise in place. Rows survive; every FK stays satisfied.
     update public.profiles
       set display_name = 'Deleted account', first_name = 'Deleted'
       where id = p_user;

     -- (d) make the auth identity unusable without claiming deletion
     update auth.users
       set email = 'deleted+' || p_user::text || '@invalid.local',
           phone = null,
           encrypted_password = null,
           raw_user_meta_data = '{}'::jsonb,
           raw_app_meta_data = '{}'::jsonb,
           banned_until = 'infinity'::timestamptz
       where id = p_user;

     insert into academy_private.account_erasures(request_id, user_id, actor_id, roles_cleared)
       values (p_request, p_user, actor, coalesce(live_roles, '{}'));
     return true;
   end $$;
   revoke all from public, anon; grant execute to authenticated;

   Note: the profiles UPDATE will fire any BEFORE UPDATE trigger on profiles. If one
   exists that rewrites display_name from auth.users metadata, report it rather than
   working around it.

4. Guard against silent erasure
   A BEFORE UPDATE trigger on public.profiles that raises
   'Erasure protocol required'
   when display_name is being set to 'Deleted account'
   AND no row exists in academy_private.account_erasures for NEW.id
   AND the caller is not the erasure function.
   Implement the exemption with current_setting('academy.erasure', true) set to
   'on' inside account_erase via set_config, and reset it afterwards. That setting
   is session-local and not settable by an authenticated user because the function
   is SECURITY DEFINER with an empty search_path.

VERIFY ON A FULL LOCAL BUILD BEFORE APPLYING
Apply 20261120154717 through 202702240001, then this file, to a throwaway
PostgreSQL instance. Then run and paste output for every line:

  1. Admin A, user U (student + parent), user V (plain).
  2. Revoke U's teacher role so a role_lifecycle_epochs row exists with revision >= 2.
  3. select account_erase(<req1>, U) -> true.
  4. profiles for U: display_name = 'Deleted account', first_name = 'Deleted',
     and the ROW STILL EXISTS (select count(*) = 1).
  5. auth.users for U: email starts 'deleted+', banned_until = 'infinity',
     encrypted_password is null, raw_user_meta_data = '{}'.
  6. user_roles for U: 0 rows.
  7. role_lifecycle_epochs for U: unchanged count and unchanged revisions.
  8. role_lifecycle_commitments for U: one row per role held, revision matching
     the epoch revision where one existed, else 1.
  9. role_lifecycle_audit rows referencing U: still present, count unchanged.
 10. select account_erase(<req1>, U) again -> true, and account_erasures count = 1.
 11. As V (not admin): account_erase(<req2>, V, U) -> raises 'Unavailable'.
 12. As A: account_erase(<req3>, A) -> raises 'Unavailable' (self-erasure).
 13. update on role_lifecycle_commitments -> raises 'Immutable'.
 14. update on account_erasures -> raises 'Immutable'.
 15. update public.profiles set display_name='Deleted account' where id = V
     -> raises 'Erasure protocol required'.
 16. select count(*) from public.profiles -> unchanged: erasure deletes no profiles.
 17. Anon cannot execute account_erase.

WHAT THIS DELIBERATELY DOES NOT DO — report, do not attempt
  - It does not delete the auth.users row. Deleting it is blocked by
    signup_acceptances_user_id_fkey (NO ACTION) and by the 44 profile FKs once the
    profile is gone. A separate decision is needed on whether erasure should
    hard-delete the auth row or leave it banned and anonymised. State your view, but
    do not implement a cascade.
  - It does not drop or re-point any foreign key.
  - It does not touch role_lifecycle_epochs or role_lifecycle_audit rows.

STOP CONDITIONS
- If step 4 shows the profile row was deleted rather than updated -> stop.
- If any solution requires ON DELETE CASCADE on an audit, epoch or acceptance
  table -> stop, that is forbidden.
- If a BEFORE UPDATE trigger on profiles rewrites display_name -> stop and report it.

DO NOT
- Cascade any role, audit or acceptance table.
- Delete audit history or epoch rows.
- Insert or modify rows in role_lifecycle_audit.
- Make the guard conditional on a session variable an authenticated user could set
  outside the SECURITY DEFINER function.

REPORT: the output of all 17 verification lines, the ledger count after applying
(must be 100), and the full text of any profiles trigger you had to work around.
```

---

## What changed and why

**The row is retained, not deleted.** My earlier spec asked for both "delete the
profile" and "the profile now says Deleted account". Those cannot both hold, which
is what DeepSeek caught. Retaining the row is also *far* cheaper: no FK is touched,
so the 44 RESTRICT references and the 13 orphaned audit rows stop being obstacles.

**No FK re-pointing at all.** That removes the 23503 failure and the auth-row
deletion conflict in one move.

**Commitments have no FK.** A receipt that must outlive the account cannot carry a
foreign key to the account. My earlier spec gave it one, which would have blocked
the very deletion it was meant to survive.

**Revisions are not bumped on erasure.** Erasure is not an administrative
revocation; the receipt preserves the epoch count instead of incrementing it.
Otherwise `choose_email_role` would see a fresh epoch and treat a normal erasure as
a suspicious regrant.
