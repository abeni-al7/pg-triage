// One shape for every strip on the board: read-only examples from Neon and the visitor's own tickets from
// localStorage. Category colours are a fixed code used on every page.
import type { Ticket } from "./db";
import type { LocalTicket } from "./localTickets";
import type { RuleHint } from "./rules";
import type { Status } from "./statuses";

export type Strip = {
  id: string;
  href: string;
  source: "example" | "yours";
  createdAt: string;
  title: string;
  body: string;
  category: string;
  severity: string;
  status: Status;
  likelyCause: string;
  reproSteps: string[];
  fixSql: string | null;
  docIds: string[];
  draftReply: string;
  escalateTo: string | null;
  ruleHints: RuleHint[];
  model: string;
  latencyMs: number;
};

export type Stock = "access" | "database" | "services" | "account" | "plain";

export const STOCKS: { id: Stock; label: string; note: string }[] = [
  { id: "access", label: "Access", note: "RLS, grants, auth, PostgREST" },
  { id: "database", label: "Database", note: "queries, pooling, schema" },
  { id: "services", label: "Services", note: "storage, realtime, functions" },
  { id: "account", label: "Account", note: "billing, paused projects" },
];

export const CATEGORY_META: Record<string, { code: string; label: string; stock: Stock }> = {
  rls_permissions: { code: "RLS", label: "RLS and permissions", stock: "access" },
  auth: { code: "AUTH", label: "Auth", stock: "access" },
  api_postgrest: { code: "API", label: "PostgREST API", stock: "access" },
  performance: { code: "PERF", label: "Performance", stock: "database" },
  connections_pooling: { code: "POOL", label: "Connections and pooling", stock: "database" },
  schema_migrations: { code: "SCHEMA", label: "Schema and migrations", stock: "database" },
  storage: { code: "STOR", label: "Storage", stock: "services" },
  realtime: { code: "RT", label: "Realtime", stock: "services" },
  edge_functions: { code: "EDGE", label: "Edge Functions", stock: "services" },
  billing_account: { code: "BILL", label: "Billing and account", stock: "account" },
  other: { code: "OTHER", label: "Other", stock: "plain" },
};

export function meta(category: string) {
  return CATEGORY_META[category] ?? CATEGORY_META.other;
}

export const SEVERITY_CODE: Record<string, string> = { low: "LOW", medium: "MED", high: "HIGH", urgent: "URG" };

export function fromDb(t: Ticket): Strip {
  return {
    id: String(t.id),
    href: `/tickets/${t.id}`,
    source: "example",
    createdAt: new Date(t.created_at).toISOString(),
    title: t.title,
    body: t.body,
    category: t.category,
    severity: t.severity,
    status: t.status,
    likelyCause: t.likely_cause,
    reproSteps: t.repro_steps,
    fixSql: t.fix_sql,
    docIds: t.doc_ids,
    draftReply: t.draft_reply,
    escalateTo: t.escalate_to,
    ruleHints: t.rule_hints,
    model: t.model,
    latencyMs: t.latency_ms,
  };
}

export function fromLocal(t: LocalTicket): Strip {
  return { ...t, href: `/mine/${t.id}`, source: "yours" };
}

export function stamp(iso: string): string {
  return iso.slice(0, 16).replace("T", " ");
}
