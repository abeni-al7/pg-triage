import { neon } from "@neondatabase/serverless";
import type { Triage } from "./triage";

export const STATUSES = ["open", "escalated", "solved"] as const;
export type Status = (typeof STATUSES)[number];

export type Ticket = {
  id: number;
  created_at: string;
  title: string;
  body: string;
  category: string;
  severity: string;
  status: Status;
  likely_cause: string;
  repro_steps: string[];
  fix_sql: string | null;
  doc_ids: string[];
  draft_reply: string;
  escalate_to: string | null;
  rule_hints: Triage["ruleHints"];
  model: string;
  latency_ms: number;
};

function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

export async function insertTicket(title: string, body: string, t: Triage): Promise<Ticket> {
  const rows = await sql()`
    INSERT INTO tickets (title, body, category, severity, status, likely_cause, repro_steps, fix_sql,
                         doc_ids, draft_reply, escalate_to, rule_hints, model, latency_ms)
    VALUES (${title}, ${body}, ${t.category}, ${t.severity}, ${t.escalateTo ? "escalated" : "open"},
            ${t.likelyCause}, ${JSON.stringify(t.reproSteps)}, ${t.fixSql}, ${JSON.stringify(t.docIds)},
            ${t.draftReply}, ${t.escalateTo}, ${JSON.stringify(t.ruleHints)}, ${t.model}, ${t.latencyMs})
    RETURNING *`;
  return rows[0] as Ticket;
}

export async function listTickets(status?: Status): Promise<Ticket[]> {
  const q = sql();
  const rows = status
    ? await q`SELECT * FROM tickets WHERE status = ${status} ORDER BY created_at DESC LIMIT 100`
    : await q`SELECT * FROM tickets ORDER BY created_at DESC LIMIT 100`;
  return rows as Ticket[];
}

export async function getTicket(id: number): Promise<Ticket | null> {
  const rows = await sql()`SELECT * FROM tickets WHERE id = ${id}`;
  return (rows[0] as Ticket) ?? null;
}

export async function setStatus(id: number, status: Status): Promise<Ticket | null> {
  const rows = await sql()`UPDATE tickets SET status = ${status} WHERE id = ${id} RETURNING *`;
  return (rows[0] as Ticket) ?? null;
}

export async function stats() {
  const rows = await sql()`
    SELECT category, count(*)::int AS n, round(avg(latency_ms))::int AS avg_ms
    FROM tickets GROUP BY category ORDER BY n DESC`;
  return rows as { category: string; n: number; avg_ms: number }[];
}

/** Tickets created in the last hour, used as a global cap to protect the API key. */
export async function recentCount(): Promise<number> {
  const rows = await sql()`SELECT count(*)::int AS n FROM tickets WHERE created_at > now() - interval '1 hour'`;
  return rows[0].n as number;
}
