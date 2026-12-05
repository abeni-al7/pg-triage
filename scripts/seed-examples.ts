// Adds read-only example tickets to Neon. Runs on a developer machine with the developer's own key;
// production has no model key and no write path.
// Usage: npx tsx --env-file=.env.local scripts/seed-examples.ts
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import { insertTicket } from "../lib/db.ts";
import { triage } from "../lib/triage.ts";

type Case = { id: string; title: string; body: string };
const cases: Case[] = JSON.parse(readFileSync(new URL("../evals/cases.json", import.meta.url), "utf8"));
const sql = neon(process.env.DATABASE_URL!);

const WANT: { id: string; status?: "solved" }[] = [
  { id: "rls-insert", status: "solved" },
  { id: "pooler-prepared" },
  { id: "billing-charge" },
  { id: "storage-upload" },
];

const existing = new Set((await sql`SELECT title FROM tickets`).map((r) => r.title as string));
// Remove the duplicate strip left by an earlier demo recording.
await sql`DELETE FROM tickets WHERE id = 3 AND title = 'Orders page takes 3 seconds'`;

for (const w of WANT) {
  const c = cases.find((x) => x.id === w.id)!;
  if (existing.has(c.title)) continue;
  const t = await triage(c.title, c.body, process.env.GEMINI_API_KEY ?? "");
  const row = await insertTicket(c.title, c.body, t);
  if (w.status) await sql`UPDATE tickets SET status = ${w.status} WHERE id = ${row.id}`;
  console.log(`#${row.id} ${c.title} -> ${t.category}${t.escalateTo ? " (escalated)" : ""}`);
  await new Promise((r) => setTimeout(r, 4000));
}
