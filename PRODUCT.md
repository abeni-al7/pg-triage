# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: an engineer or support lead at a hiring company (for example a Postgres or Supabase support team) who opens
the live link from a job application and has one or two minutes to judge the idea, the result quality and the code.
Secondary: a support engineer who pastes a real customer ticket and wants a fast first read before replying.

## Product Purpose
pg-triage gives a first triage of a Postgres or Supabase support ticket: category, severity, likely cause, safe SQL to
try, repro steps and a draft reply with doc links. It shows that known errors can be caught by deterministic rules
before an LLM is used, and that the result is measured. Success: a reviewer understands the rules-then-Gemini idea
and sees a good triage of a realistic ticket within a minute.

## Positioning
Rules first, model second: 16 deterministic rules catch exact Postgres/PostgREST/Supabase error patterns (RLS 42501,
PGRST116, prepared statements behind a transaction pooler, sequential scans) and their hits are shown separately
from what Gemini says. Doc links come only from a checked list of 21 URLs. An eval page shows rules-only vs
rules+Gemini accuracy on 18 hand-written cases (77.8% vs 100%).

## Operating Context
Visitors bring their own Gemini API key. The key and the ticket go from the browser straight to Google; nothing the
visitor types is sent to the pg-triage server. Visitor tickets are kept only in their browser. A few seeded example
tickets live in Neon Postgres and are shown read-only. Six sample tickets can be loaded with one click.

## Capabilities and Constraints
- Next.js App Router on Vercel, TypeScript, Neon Postgres (read-only seeded data), Gemini via `@google/genai` in the
  browser with structured JSON output and a model fallback list.
- No server-side model key in production. The key is held in the browser only, masked, with a way to forget it.
- Rule engine and doc list are plain TypeScript that runs in the browser.
- Categories, severity, status workflow (open, escalated, solved) for tickets.

## Evidence on Hand
- Eval results: `evals/cases.json` (18 cases), rules-only 77.8%, pipeline 100%, escalation 100%, median 5.0 s.
- 12 unit tests for the rule engine. Demo video and README.
- No users, customers or testimonials exist; never imply them.

## Product Principles
1. Show the mechanism: what the rules found and what the model added are visibly separate.
2. Honest numbers: small hand-written eval set, stated as such.
3. The visitor's key and text are theirs: they never touch our server.
4. A reviewer gets to a real result in under a minute, with one click to a sample ticket.
