# pg-triage

Support triage for Postgres and Supabase issues. Paste an error, a slow query with its `EXPLAIN` output, or an RLS
policy. You get a category, severity, the likely cause, steps to confirm it, safe fix SQL, links to the right docs, and
a draft reply to the customer. Tickets go into a queue where you can solve or escalate them.

Live demo: https://pg-triage.vercel.app

## How it works

1. **Rule engine first** (`lib/rules.ts`). Known error patterns are matched without any AI: RLS violations (`42501`),
   missing grants, storage policies on `storage.objects`, sequential scans that throw away many rows (it suggests the
   `CREATE INDEX CONCURRENTLY` statement), `auth.uid()` in a policy without the `(select auth.uid())` wrapper,
   connection limits, prepared statements behind a transaction pooler, statement timeouts, deadlocks, PostgREST errors
   like `PGRST116` and the schema cache, sequences out of sync after an import, Realtime publications and Edge Function
   limits.
2. **Gemini second** (`lib/triage.ts`). The message and the rule hints go to Gemini with a JSON schema, so the answer is
   structured. Categories, severities and doc ids are enums. The model can only cite docs from a checked list
   (`lib/docs.ts`), so the reply never has an invented link. If the first model fails, it tries the next one.
3. **Postgres for the queue** (`lib/db.ts`). Tickets are stored in Neon Postgres with an index on
   `(status, created_at desc)` for the queue view.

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
cp .env.example .env.local   # set DATABASE_URL and GEMINI_API_KEY
psql "$DATABASE_URL" -f db/schema.sql
npm install
npm test        # rule engine unit tests
npm run dev
```

## Stack

Next.js (App Router, TypeScript), Neon Postgres (`@neondatabase/serverless`), Gemini (`@google/genai`), Zod, deployed
on Vercel.

## Limits

- The demo has no login, so anyone can see the queue. Do not paste secrets.
- There is a small rate limit per IP and an hourly cap to protect the API key.
