import Link from "next/link";
import { ArrowUpRight, Check, TriangleAlert } from "lucide-react";
import { DOCS, isDocId } from "@/lib/docs";
import type { RuleHint } from "@/lib/rules";
import { SEVERITY_CODE, meta, stamp, type Strip } from "@/lib/strip";
import CopyButton from "./CopyButton";

export function StatusPlate({ status, escalateTo }: { status: string; escalateTo?: string | null }) {
  if (status === "escalated")
    return (
      <span className="plate esc" title={escalateTo ? `Escalate to ${escalateTo}` : undefined}>
        <TriangleAlert size={13} aria-hidden /> Escalated
      </span>
    );
  if (status === "solved")
    return (
      <span className="plate solved">
        <Check size={13} aria-hidden /> Solved
      </span>
    );
  return <span className="plate open">Open</span>;
}

/** The printed header row of a strip: code, title, severity, rule hits, status. */
export function StripCells({ s, link = true }: { s: Strip; link?: boolean }) {
  const m = meta(s.category);
  const rules = s.ruleHints.map((h) => h.rule).join(" · ");
  return (
    <div className="cells">
      <div className="cell code" title={m.label}>
        <span className="k">Cat</span>
        <span className="v">{m.code}</span>
      </div>
      <div className="cell title">
        <span className="k">
          {s.source === "example" ? "Example" : "Yours"} · {stamp(s.createdAt)}
        </span>
        <span className="v">{link ? <Link href={s.href}>{s.title}</Link> : s.title}</span>
      </div>
      <div className="cell sev">
        <span className="k">Sev</span>
        <span className="v" data-sev={s.severity}>
          {SEVERITY_CODE[s.severity] ?? s.severity}
        </span>
      </div>
      <div className="cell rules">
        <span className="k">Rules hit</span>
        <span className="v" title={rules}>{rules || "none"}</span>
      </div>
      <div className="cell status">
        <span className="k">Status</span>
        <StatusPlate status={s.status} escalateTo={s.escalateTo} />
      </div>
    </div>
  );
}

export function PrintedZone({ hints }: { hints: RuleHint[] }) {
  return (
    <div className="zone">
      <div className="zonehead">
        <span>Printed by rules</span>
        <span className="meta">{hints.length} hit{hints.length === 1 ? "" : "s"}</span>
      </div>
      <div className="printed">
        {hints.length === 0 ? (
          <p className="nohint">No known error pattern matched. Gemini reads this ticket on its own.</p>
        ) : (
          hints.map((h) => (
            <div className="hint" key={h.rule}>
              <b>{h.rule}</b>
              <p>{h.message}</p>
              {h.fixSql && <pre className="sql">{h.fixSql}</pre>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/** A full strip: printed cells, then the rules zone (black print) beside the Gemini zone (blue ink). */
export default function FullStrip({ s, landed = false }: { s: Strip; landed?: boolean }) {
  const docs = s.docIds.filter(isDocId);
  return (
    <article className={`strip${landed ? " landed" : ""}`} data-stock={meta(s.category).stock} aria-label={`Ticket: ${s.title}`}>
      <StripCells s={s} link={false} />
      <div className="zones">
        <PrintedZone hints={s.ruleHints} />
        <div className="zone">
          <div className="zonehead">
            <span className="pen">Written by Gemini</span>
            <span className="meta">
              {s.model} · {(s.latencyMs / 1000).toFixed(1)} s
            </span>
          </div>
          <div className="written">
            <div>
              <div className="lbl">Likely cause</div>
              <p>{s.likelyCause}</p>
            </div>
            {s.escalateTo && (
              <div>
                <div className="lbl">Escalate to</div>
                <p>{s.escalateTo}</p>
              </div>
            )}
            {s.fixSql && (
              <div>
                <div className="lbl">
                  Safe SQL to try <CopyButton text={s.fixSql} />
                </div>
                <pre className="sql">{s.fixSql}</pre>
              </div>
            )}
            {s.reproSteps.length > 0 && (
              <div>
                <div className="lbl">Reproduce or confirm</div>
                <ol>
                  {s.reproSteps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
            <div>
              <div className="lbl">
                Draft reply <CopyButton text={s.draftReply} />
              </div>
              <p className="reply">{s.draftReply.replace(/```[a-z]*\n?/gi, "").trim()}</p>
            </div>
            {docs.length > 0 && (
              <div className="docs">
                {docs.map((id) => (
                  <a key={id} href={DOCS[id].url} target="_blank" rel="noreferrer">
                    {DOCS[id].title} <ArrowUpRight size={13} aria-hidden />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Compact strip for the queue board. */
export function MiniStrip({ s }: { s: Strip }) {
  return (
    <article className="strip" data-stock={meta(s.category).stock}>
      <StripCells s={s} />
      <div className="foot">
        <span className="tag">{s.ruleHints.length ? s.ruleHints.map((h) => h.rule).join(" · ") : "no rule hit"}</span>
        <span className="tag">{s.escalateTo ? `to ${s.escalateTo}` : `${(s.latencyMs / 1000).toFixed(1)} s`}</span>
      </div>
    </article>
  );
}
