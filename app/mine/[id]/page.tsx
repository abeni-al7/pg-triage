"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import FullStrip from "@/components/Strip";
import { deleteLocal, getLocal, setLocalStatus } from "@/lib/localTickets";
import { STATUSES, type Status } from "@/lib/statuses";
import { fromLocal, type Strip } from "@/lib/strip";

const MOVE_LABEL: Record<Status, string> = { open: "Reopen", escalated: "Escalate", solved: "Mark solved" };

export default function MyTicket() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [s, setS] = useState<Strip | null | undefined>(undefined);
  useEffect(() => {
    const t = getLocal(id);
    setS(t ? fromLocal(t) : null);
  }, [id]);

  if (s === undefined) return null;
  if (s === null)
    return (
      <div className="pagehead">
        <h1>Not in this browser</h1>
        <p>
          Your tickets are saved only in the browser that made them. <Link href="/">Triage a new one</Link>.
        </p>
      </div>
    );

  return (
    <>
      <div className="detailtop">
        <div className="pagehead" style={{ marginBottom: 0 }}>
          <h1>{s.title}</h1>
          <p>Saved only in this browser.</p>
        </div>
        <div className="actions">
          {STATUSES.filter((st) => st !== s.status).map((st) => (
            <button
              key={st}
              type="button"
              className="btn ghost small"
              onClick={() => {
                const t = setLocalStatus(s.id, st);
                if (t) setS(fromLocal(t));
              }}
            >
              {MOVE_LABEL[st]}
            </button>
          ))}
          <button
            type="button"
            className="btn ghost small"
            onClick={() => {
              deleteLocal(s.id);
              router.push("/queue");
            }}
          >
            Delete
          </button>
        </div>
      </div>
      <FullStrip s={s} key={s.status} landed />
      <section className="customer">
        <h3>Customer message</h3>
        <pre style={{ marginTop: 8 }}>{s.body}</pre>
      </section>
    </>
  );
}
