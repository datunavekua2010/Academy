# Prompt 1 of 15 — apply the five migrations

Paste the block below to DeepSeek verbatim. Expected outcome: ledger 91 → 96.

---

```
TASK: Apply five migrations to Supabase project iywgnaltjjcgjzuccavj.

CONTEXT
- Project `iywgnaltjjcgjzuccavj` served axiacad.uk. The site is offline; this is
  now a staging database and is safe to change.
- Repo: datunavekua2010/Academy, branch arena/f9570f51-academy.
- The project is at migration 91 of 96. Five files have never been applied.

DO NOT TOUCH: `wxxgwayrieasrzngpuul`. It is a dead copy. Leave it alone.

STEP 1 — Confirm state before changing anything
Run: `supabase migration list --project-ref iywgnaltjjcgjzuccavj`
Expected: 91 applied, latest version 202702170001.
If the count is not 91, STOP and report what you see. Do not proceed.

STEP 2 — Apply in this exact order, ONE FILE AT A TIME
  supabase/migrations/202702180001_beta_manual_grants.sql
  supabase/migrations/202702190001_child_account_deletion.sql
  supabase/migrations/202702200001_child_account_export.sql
  supabase/migrations/202702210001_signup_terms_acceptance.sql
  supabase/migrations/202702220001_child_reset_release.sql

After each file, re-run `supabase migration list` and confirm the applied count
incremented by exactly one: 92, 93, 94, 95, 96.

CRITICAL — the ledger must record the versions
If you apply SQL through the dashboard SQL editor instead of the CLI, the
`supabase_migrations.schema_migrations` table will NOT be updated, and a later
`db push` will try to apply the same files again and fail. If you must apply raw
SQL, you must also insert the matching ledger row for each version, with the
correct `name`.

STOP CONDITIONS — do not work around these
- Any file fails to apply: STOP. Report the full error text and the file name.
  Do not continue to the next file. Do not retry the failed file.
- Any migration file appears modified in git: STOP and report.
- You are tempted to edit a migration file to make it apply: DO NOT. Migrations
  already written are immutable; fixes go in a new file.

STEP 3 — Report back
Return exactly this, with raw output, not a summary:

1. The ledger count before you started.
2. For each of the 5 files: version applied, and the ledger count after.
3. The final ledger count (must be 96) and the latest version
   (must be 202702220001).
4. The output of:
   select version, name from supabase_migrations.schema_migrations
   where version >= '202702180001' order by version;
5. Any error text, verbatim, if something failed.

Do not report "successfully applied" without the query output that proves it.
```

---

## What I am looking for in the reply

- Ledger 91 → 96, incrementing by exactly one per file.
- Latest version `202702220001`.
- Five ledger rows whose `name` values are `beta_manual_grants`,
  `child_account_deletion`, `child_account_export`, `signup_terms_acceptance`,
  `child_reset_release`.
- No error text.

## If it fails

The most likely failure is `202702210001`, because it replaces
`provision_signup_role()` and re-creates the signup trigger. Send me the verbatim
error and I will write the follow-up. Do not let it edit the file.
