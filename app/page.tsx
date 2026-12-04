"use client";

import Link from "next/link";
import { useState } from "react";
import TicketView from "@/components/TicketView";
import type { Ticket } from "@/lib/db";
import cases from "@/evals/cases.json";

const SAMPLE_IDS = ["rls-insert", "seq-scan", "pooler-prepared", "oauth-redirect", "realtime-silent", "pk-import"];
const SAMPLES = cases.filter((c) => SAMPLE_IDS.includes(c.id));

export default function NewTicket() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setTicket(null);
    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title, body }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      setTicket(data.ticket);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Triage a Postgres / Supabase issue</h1>
      <p className="lead">
        Paste an error, a slow query with its EXPLAIN output, or an RLS policy. A rule engine checks known error patterns
        first, then Gemini writes the cause, fix SQL and a reply. Links come only from a checked list of docs.
      </p>

      <form className="panel stack" onSubmit={submit}>
        <div>
          <label>Try a sample</label>
          <div className="row">
            {SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                className="ghost chip"
                onClick={() => {
                  setTitle(s.title);
                  setBody(s.body);
                }}
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="title">Title</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} required />
        </div>
        <div>
          <label htmlFor="body">What happened (errors, SQL, EXPLAIN output, code)</label>
          <textarea id="body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={8000} required />
        </div>
        <div className="row">
          <button type="submit" disabled={busy || title.trim().length < 3 || body.trim().length < 10}>
            {busy ? "Triaging…" : "Triage"}
          </button>
          {error && <span className="error">{error}</span>}
        </div>
      </form>

      {ticket && (
        <>
          <h2>
            Ticket <Link href={`/tickets/${ticket.id}`}>#{ticket.id}</Link>
          </h2>
          <TicketView ticket={ticket} />
        </>
      )}
    </>
  );
}
