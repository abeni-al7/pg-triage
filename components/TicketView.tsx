import { DOCS, isDocId } from "@/lib/docs";
import type { Ticket } from "@/lib/db";
import CopyButton from "./CopyButton";

export function SeverityBadge({ severity }: { severity: string }) {
  return <span className={`badge sev-${severity}`}>{severity}</span>;
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge st-${status}`}>{status}</span>;
}

export default function TicketView({ ticket }: { ticket: Ticket }) {
  return (
    <div className="stack">
      <div className="row">
        <span className="badge">{ticket.category.replace(/_/g, " ")}</span>
        <SeverityBadge severity={ticket.severity} />
        <StatusBadge status={ticket.status} />
        {ticket.escalate_to && <span className="badge st-escalated">escalate: {ticket.escalate_to}</span>}
        <span className="muted" style={{ fontSize: 12 }}>
          {ticket.model} · {(ticket.latency_ms / 1000).toFixed(1)}s
        </span>
      </div>

      <div className="panel">
        <h2 style={{ marginTop: 0 }}>Likely cause</h2>
        <p style={{ margin: 0 }}>{ticket.likely_cause}</p>
      </div>

      {ticket.rule_hints.length > 0 && (
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Rule hints (deterministic)</h2>
          <ul className="hints">
            {ticket.rule_hints.map((h) => (
              <li key={h.rule}>
                <code>{h.rule}</code>: {h.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {ticket.fix_sql && (
        <div className="panel">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h2 style={{ margin: 0 }}>Suggested SQL</h2>
            <CopyButton text={ticket.fix_sql} />
          </div>
          <pre style={{ marginTop: 10 }}>{ticket.fix_sql}</pre>
        </div>
      )}

      {ticket.repro_steps.length > 0 && (
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Reproduce / confirm</h2>
          <ol style={{ margin: 0, paddingLeft: 20 }}>
            {ticket.repro_steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
      )}

      <div className="panel">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2 style={{ margin: 0 }}>Draft reply</h2>
          <CopyButton text={ticket.draft_reply} />
        </div>
        <p style={{ whiteSpace: "pre-wrap", marginBottom: 0 }}>{ticket.draft_reply}</p>
        {ticket.doc_ids.length > 0 && (
          <p className="muted" style={{ marginBottom: 0 }}>
            Docs:{" "}
            {ticket.doc_ids.filter(isDocId).map((id, i) => (
              <span key={id}>
                {i > 0 && " · "}
                <a href={DOCS[id].url} target="_blank" rel="noreferrer">{DOCS[id].title}</a>
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}
