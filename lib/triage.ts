import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { DOCS, DOC_IDS, isDocId, type DocId } from "./docs";
import { CATEGORIES, runRules, type Category, type RuleHint } from "./rules";

export const SEVERITIES = ["low", "medium", "high", "urgent"] as const;
export type Severity = (typeof SEVERITIES)[number];

const MODELS = (process.env.GEMINI_MODELS || "gemini-3.5-flash,gemini-3.5-flash-lite").split(",").map((m) => m.trim()).filter(Boolean);

export type Triage = {
  category: Category;
  severity: Severity;
  likelyCause: string;
  reproSteps: string[];
  fixSql: string | null;
  docIds: DocId[];
  draftReply: string;
  escalateTo: string | null;
  ruleHints: RuleHint[];
  model: string;
  latencyMs: number;
};

const ModelOutput = z.object({
  category: z.enum(CATEGORIES),
  severity: z.enum(SEVERITIES),
  likely_cause: z.string().min(1),
  repro_steps: z.array(z.string()).max(8),
  fix_sql: z.string().nullable().optional(),
  doc_ids: z.array(z.string()).max(4),
  draft_reply: z.string().min(1),
  escalate_to: z.string().nullable().optional(),
});

// JSON schema passed to Gemini so the output is structured, with enums for the
// fields we filter on. doc_ids is an enum too: the model cannot invent links.
const responseJsonSchema = {
  type: "object",
  properties: {
    category: { type: "string", enum: [...CATEGORIES] },
    severity: { type: "string", enum: [...SEVERITIES] },
    likely_cause: { type: "string", description: "One or two sentences. The most likely root cause." },
    repro_steps: { type: "array", items: { type: "string" }, description: "Short steps to reproduce or confirm the cause." },
    fix_sql: { type: ["string", "null"], description: "SQL the user can run, or null if SQL is not the fix." },
    doc_ids: { type: "array", items: { type: "string", enum: DOC_IDS }, description: "1 to 3 most relevant docs." },
    draft_reply: { type: "string", description: "Reply to the customer. Friendly, short, concrete steps, no filler." },
    escalate_to: {
      type: ["string", "null"],
      description: "Team to escalate to (e.g. 'Auth team', 'Billing', 'Infrastructure') only if support cannot fix it; else null.",
    },
  },
  required: ["category", "severity", "likely_cause", "repro_steps", "doc_ids", "draft_reply"],
};

const SYSTEM = `You are a support engineer for a hosted Postgres platform (Supabase-style: Postgres, Auth, Storage, Realtime, Edge Functions, PostgREST API).
Triage the customer's issue.
Rules:
- Base the cause on evidence in the message. If evidence is missing, say what to check instead of guessing.
- Deterministic rule hints are given when known error patterns match. Trust them unless the message clearly contradicts them.
- Only suggest SQL that is safe to run. Prefer CREATE INDEX CONCURRENTLY. Never suggest disabling RLS as the fix.
- Severity: urgent = production down or data loss; high = a core feature broken for many users; medium = one feature or performance; low = questions.
- Escalate only for platform-side problems (outage, billing changes, account access), not for user code.
- Doc ids must come from this list: ${DOC_IDS.map((id) => `${id} (${DOCS[id].title})`).join(", ")}.`;

let client: GoogleGenAI | null = null;
function gemini(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

export async function triage(title: string, body: string): Promise<Triage> {
  const text = `${title}\n\n${body}`;
  const ruleHints = runRules(text);
  const prompt = [
    `Title: ${title}`,
    `Message:\n${body}`,
    ruleHints.length
      ? `Rule hints:\n${ruleHints.map((h) => `- [${h.rule}] ${h.category}: ${h.message}${h.fixSql ? ` Suggested SQL: ${h.fixSql}` : ""}`).join("\n")}`
      : "Rule hints: none matched.",
  ].join("\n\n");

  const started = Date.now();
  let res;
  let model = MODELS[0];
  let lastError: unknown;
  // Try models in order; fall back on overload/unavailable errors.
  for (const m of MODELS) {
    try {
      model = m;
      res = await gemini().models.generateContent({
        model: m,
        contents: prompt,
        config: { systemInstruction: SYSTEM, temperature: 0.2, responseMimeType: "application/json", responseJsonSchema },
      });
      break;
    } catch (err) {
      lastError = err;
    }
  }
  if (!res) throw lastError;
  const latencyMs = Date.now() - started;

  const parsed = ModelOutput.parse(JSON.parse(res.text ?? "{}"));
  const docIds = [...new Set([...parsed.doc_ids, ...ruleHints.flatMap((h) => h.docIds)])].filter(isDocId).slice(0, 4);

  return {
    category: parsed.category,
    severity: parsed.severity,
    likelyCause: parsed.likely_cause,
    reproSteps: parsed.repro_steps,
    // Prefer the deterministic SQL from a rule when the model gave none.
    fixSql: parsed.fix_sql?.trim() || ruleHints.find((h) => h.fixSql)?.fixSql || null,
    docIds,
    draftReply: parsed.draft_reply,
    escalateTo: parsed.escalate_to?.trim() || null,
    ruleHints,
    model,
    latencyMs,
  };
}
