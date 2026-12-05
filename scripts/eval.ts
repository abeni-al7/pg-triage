// Runs every case in evals/cases.json through (a) the rules-only baseline and
// (b) the full pipeline (rules + Gemini), then writes evals/results.json.
// Usage: GEMINI_API_KEY=... npm run eval
import { readFileSync, writeFileSync } from "node:fs";
import { rulesOnlyCategory } from "../lib/rules.ts";
import { triage } from "../lib/triage.ts";
import { isDocId } from "../lib/docs.ts";

type Case = { id: string; title: string; body: string; expected: string; escalate: boolean };
const cases: Case[] = JSON.parse(readFileSync(new URL("../evals/cases.json", import.meta.url), "utf8"));

const rows = [];
for (const c of cases) {
  const baseline = rulesOnlyCategory(`${c.title}\n\n${c.body}`);
  let row;
  try {
    const t = await triage(c.title, c.body, process.env.GEMINI_API_KEY ?? "");
    row = {
      id: c.id,
      expected: c.expected,
      baseline,
      predicted: t.category,
      escalateExpected: c.escalate,
      escalatePredicted: t.escalateTo !== null,
      severity: t.severity,
      docsValid: t.docIds.every(isDocId),
      hasFixSql: t.fixSql !== null,
      latencyMs: t.latencyMs,
      model: t.model,
    };
  } catch (err) {
    row = { id: c.id, expected: c.expected, baseline, predicted: "error", error: String(err) };
  }
  rows.push(row);
  console.log(`${row.predicted === c.expected ? "PASS" : "FAIL"}  ${c.id.padEnd(24)} expected=${c.expected} baseline=${baseline} llm=${row.predicted}`);
}

const ok = rows.filter((r) => "latencyMs" in r) as Extract<(typeof rows)[number], { latencyMs: number }>[];
const pct = (n: number, d: number) => (d ? Math.round((1000 * n) / d) / 10 : 0);
const latencies = ok.map((r) => r.latencyMs).sort((a, b) => a - b);
const summary = {
  ranAt: new Date().toISOString(),
  model: ok[0]?.model ?? "unknown",
  cases: rows.length,
  errors: rows.length - ok.length,
  baselineAccuracy: pct(rows.filter((r) => r.baseline === r.expected).length, rows.length),
  pipelineAccuracy: pct(rows.filter((r) => r.predicted === r.expected).length, rows.length),
  escalationAccuracy: pct(ok.filter((r) => r.escalatePredicted === r.escalateExpected).length, ok.length),
  docsValid: pct(ok.filter((r) => r.docsValid).length, ok.length),
  medianLatencyMs: latencies[Math.floor(latencies.length / 2)] ?? 0,
};
writeFileSync(new URL("../evals/results.json", import.meta.url), JSON.stringify({ summary, rows }, null, 2) + "\n");
console.log(summary);
