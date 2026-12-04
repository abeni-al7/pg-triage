"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const ACTIONS = [
  { status: "solved", label: "Mark solved" },
  { status: "escalated", label: "Escalate" },
  { status: "open", label: "Reopen" },
] as const;

export default function StatusButtons({ id, current }: { id: number; current: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <div className="row">
      {ACTIONS.filter((a) => a.status !== current).map((a) => (
        <button
          key={a.status}
          type="button"
          className="ghost"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await fetch(`/api/tickets/${id}`, {
              method: "PATCH",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ status: a.status }),
            });
            setBusy(false);
            router.refresh();
          }}
        >
          {a.label}
        </button>
      ))}
    </div>
  );
}
