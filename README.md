# pg-triage

Support triage for Postgres and Supabase issues. Paste an error, a slow query with its `EXPLAIN` output, or an RLS
policy. You get a category, severity, the likely cause, steps to confirm it, safe fix SQL, links to the right docs, and
a draft reply to the customer. Each ticket becomes a strip on a board: what the rules found is printed in black, what
Gemini wrote is in blue, so you always know which part is exact and which part is a model's reading.

Live demo: https://pg-triage.vercel.app (bring your own free Gemini key)

![New ticket page](docs/screenshot.png)

## Bring your own key

The live site has no AI key of its own. You paste your Gemini key, and the browser calls Google directly with
`@google/genai`. The key and your ticket never go to the pg-triage server. The key is kept in `sessionStorage` (or
`localStorage` if you tick "Remember on this device"), and "Forget key" deletes it. Your triaged tickets are saved in
your browser only. The shared queue in Postgres holds read-only example tickets.

`scripts/check-byok.mjs` checks this end to end: it triages a sample in a real browser and fails if any request other
than one to `generativelanguage.googleapis.com` carries the key.

## How it works

1. **Rule engine first** (`lib/rules.ts`). Known error patterns are matched without any AI: RLS violations (`42501`),
   missing grants, storage policies on `storage.objects`, sequential scans that throw away many rows (it suggests the
   `CREATE INDEX CONCURRENTLY` statement), `auth.uid()` in a policy without the `(select auth.uid())` wrapper,
   connection limits, prepared statements behind a transaction pooler, statement timeouts, deadlocks, PostgREST errors
   like `PGRST116` and the schema cache, sequences out of sync after an import, Realtime publications and Edge Function
   limits.
2. **Gemini second** (`lib/triage.ts`, runs in the browser). The message and the rule hints go to Gemini with a JSON
   schema, so the answer is
   structured. Categories, severities and doc ids are enums. The model can only cite docs from a checked list
   (`lib/docs.ts`), so the reply never has an invented link. If the first model fails, it tries the next one; a bad key stops at once with a plain message.
3. **Postgres for the example queue** (`lib/db.ts`). Example tickets are stored in Neon Postgres with an index on
   `(status, created_at desc)`. They were triaged once with my key by `scripts/seed-examples.ts`. Your own tickets
   are kept in `localStorage` and shown next to them.

## Evals

`npm run eval` runs 18 hand-written support cases (`evals/cases.json`) through the rules-only baseline and the full
pipeline and saves `evals/results.json`. The results are shown on the `/evals` page.

| Metric | Result |
|---|---|
| Category accuracy, rules only | 77.8% |
| Category accuracy, rules + Gemini | 100% |
| Escalation decision accuracy | 100% |
| Doc links from the checked list | 100% |
| Median triage time | 5.0 s |

The rules miss cases with no error code (an OAuth redirect problem, a billing question, a slow query described in
words). The model handles those. The set is small, so I use it as a regression check, not a benchmark.

## Run locally

```bash
cp .env.example .env.local   # DATABASE_URL; GEMINI_API_KEY only for evals, seeding and the BYOK check
psql "$DATABASE_URL" -f db/schema.sql
npm install
npm test        # rule engine unit tests
npm run dev     # then paste your key in the page
```

## Stack

Next.js (App Router, TypeScript), Neon Postgres (`@neondatabase/serverless`), Gemini (`@google/genai`, in the
browser), Zod, deployed on Vercel.

## Limits

- Free Gemini keys have low daily limits on `gemini-3.5-flash`. When it runs out, the app falls back to
  `gemini-3.5-flash-lite`.
- Do not paste real customer secrets into any AI tool, this one included.
