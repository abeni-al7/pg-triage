"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import FullStrip, { PrintedZone } from "@/components/Strip";
import KeyBox from "@/components/KeyBox";
import { useApiKey } from "@/lib/apiKey";
import { saveLocal } from "@/lib/localTickets";
import { runRules } from "@/lib/rules";
import { fromLocal, meta, type Strip } from "@/lib/strip";
import { explainError, triage } from "@/lib/triage";
import cases from "@/evals/cases.json";

const SAMPLE_IDS = ["rls-insert", "seq-scan", "pooler-prepared", "oauth-redirect", "realtime-silent", "billing-charge"];
const SAMPLES = SAMPLE_IDS.map((id) => cases.find((c) => c.id === id)!).filter(Boolean);

export default function NewTicket() {
  const key = useApiKey();
  // Open with a sample loaded so the rule engine has already printed its findings in the first viewport.
  const [title, setTitle] = useState(SAMPLES[0].title);
  const [body, setBody] = useState(SAMPLES[0].body);
  const [sample, setSample] = useState<string | null>(SAMPLES[0].id);
  const keyRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (key) setError(null);
  }, [key]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [strip, setStrip] = useState<Strip | null>(null);

  // The rule engine is free and deterministic, so it runs on every keystroke.
  const hints = useMemo(() => (body.trim().length >= 10 ? runRules(`${title}\n\n${body}`) : []), [title, body]);
  const ready = title.trim().length >= 3 && body.trim().length >= 10;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    if (!key) {
      setError("Add your Gemini key below first. It stays in this browser.");
      keyRef.current?.focus();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const t = await triage(title.trim(), body.trim(), key);
      setStrip(fromLocal(saveLocal(title.trim(), body.trim(), t)));
    } catch (err) {
      setError(explainError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="pagehead">
        <h1>Triage a Postgres or Supabase ticket</h1>
        <p>
          Rules check 16 known error patterns first and print what they find. Then Gemini writes the cause, safe SQL and
          a draft reply in blue ink, with doc links only from a checked list.
        </p>
      </div>

      <div className="desk">
        <div className="sheet">
          <form id="ticket" className="sheet-part" onSubmit={submit} aria-label="New ticket">
          <div>
            <span className="fieldhead">Start from a real-looking sample</span>
            <div className="chips">
              {SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="chip"
                  aria-pressed={sample === s.id}
                  onClick={() => {
                    setSample(s.id);
                    setTitle(s.title);
                    setBody(s.body);
                    setStrip(null);
                  }}
                >
                  <span className="dot" style={{ background: `var(--stock-${meta(s.expected).stock})` }} aria-hidden />
                  {s.title}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              value={title}
              maxLength={140}
              onChange={(e) => {
                setTitle(e.target.value);
                setSample(null);
              }}
              placeholder="Inserts fail for logged-in users"
            />
          </div>
          <div>
            <label htmlFor="body">What happened</label>
            <textarea
              id="body"
              value={body}
              maxLength={8000}
              onChange={(e) => {
                setBody(e.target.value);
                setSample(null);
              }}
              placeholder="Paste the error, the SQL, EXPLAIN output or the code"
            />
          </div>
          </form>
          <div className="row">
            <button className="btn" type="submit" form="ticket" disabled={busy || !ready}>
              {busy ? "Gemini is writing" : "Triage"}
            </button>
            {!key && !error && <span className="muted">The rules already ran. Gemini needs your key.</span>}
            {busy && (
              <span className="writing" role="status">
                <i aria-hidden /> writing in blue ink
              </span>
            )}
          </div>
          {error && (
            <p className="errorline" role="alert">
              {error}
            </p>
          )}
          <KeyBox inputRef={keyRef} />
        </div>

        <section className="bay" aria-label="Open bay">
          <div className="bayhead">
            <span>Open bay</span>
            {strip && (
              <Link className="count" href="/queue">
                Saved in this browser · see queue
              </Link>
            )}
          </div>
          {strip ? (
            <FullStrip s={strip} landed key={strip.id} />
          ) : (
            <article className="strip blank" aria-label="Strip preview">
              <div className="cells">
                <div className="cell code">
                  <span className="k">Cat</span>
                  <span className="v">{hints[0] ? meta(hints[0].category).code : "?"}</span>
                </div>
                <div className="cell title">
                  <span className="k">Ticket</span>
                  <span className="v">{title || "No ticket yet"}</span>
                </div>
                <div className="cell sev">
                  <span className="k">Sev</span>
                  <span className="v">?</span>
                </div>
                <div className="cell rules">
                  <span className="k">Rules hit</span>
                  <span className="v">{hints.map((h) => h.rule).join(" · ") || "none yet"}</span>
                </div>
                <div className="cell status">
                  <span className="k">Status</span>
                  <span className="v">?</span>
                </div>
              </div>
              {body.trim().length >= 10 ? (
                <div className="zones">
                  <PrintedZone hints={hints} />
                  <div className="zone">
                    <div className="zonehead">
                      <span className="pen">Written by Gemini</span>
                    </div>
                    <p className="pen">
                      {key ? "Press Triage and Gemini writes the cause, SQL and reply here." : "Add your Gemini key, then press Triage."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="blanknote">
                  <p>Pick a sample or paste a ticket. The strip fills in two inks:</p>
                  <p>
                    <b>Black print</b> is what the rule engine found. It is exact, free and the same every time.
                  </p>
                  <p className="pen">Blue ink is what Gemini wrote. It reads the whole ticket and the rule hits.</p>
                </div>
              )}
            </article>
          )}
        </section>
      </div>
    </>
  );
}
