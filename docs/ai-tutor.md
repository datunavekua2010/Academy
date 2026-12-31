# AI tutor

The AI tutor is part of the paid plans. The child never sees a price or a buy button.

| Recorded plan (`beta_grants.amount_tetri`) | Tutor access |
| --- | --- |
| 1999 (19.99 GEL) | None (locked) |
| 2499 (24.99 GEL) | 15 messages per day |
| 2999 (29.99 GEL) | 45 messages per day |

Rules:

- The plan comes from the existing `academy_private.beta_grants` record. The
  service reads `amount_tetri` for one period; other amounts get no access.
- A student is covered when the student or a linked parent (with the parent
  role) has an active, unexpired grant.
- The daily limit applies per student per local day (`Asia/Tbilisi`).
- Teacher-assigned homework stays free to finish; the tutor is locked while the
  student works on assigned homework.
- The tutor gives hints first, then explains, and replies briefly in Georgian.

## Files

- `supabase/migrations/202703060001_ai_tutor.sql`: usage table and
  `ai_tutor_status()` / `ai_tutor_consume()`. Not applied yet.
- `server/ai-tutor-gateway.ts`: request checks, plan/limit handling, safe
  responses.
- `server/ai-tutor-worker.ts`: OpenAI Chat Completions call and Worker wiring.
- `src/adaptive/AiTutor.tsx`: panel inside the help box.

## Runtime settings (Worker secrets and vars, not VITE_ variables)

All of these must be set, or the endpoint returns 503:

- `AI_TUTOR_ENABLED` = `true`
- `AI_TUTOR_ALLOWED_ORIGIN` = `https://axiacad.uk`
- `AI_TUTOR_API_KEY` = secret OpenAI key
- `AI_TUTOR_MODEL` = OpenAI model name (for example `gpt-5-mini` or `gpt-4o-mini`)
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`

Never put `AI_TUTOR_API_KEY` in `wrangler.toml` `[vars]` or in a `VITE_` build
variable.
