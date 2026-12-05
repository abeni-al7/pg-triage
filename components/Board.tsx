"use client";

import { useEffect, useState } from "react";
import { MiniStrip } from "./Strip";
import { listLocal } from "@/lib/localTickets";
import { STATUSES } from "@/lib/statuses";
import { fromLocal, type Strip } from "@/lib/strip";

const BAY_NAME = { open: "Open", escalated: "Escalated", solved: "Solved" } as const;

export default function Board({ examples }: { examples: Strip[] }) {
  const [mine, setMine] = useState<Strip[]>([]);
  useEffect(() => setMine(listLocal().map(fromLocal)), []);
  const all = [...mine, ...examples];

  return (
    <div className="board">
      {STATUSES.map((status) => {
        const strips = all.filter((s) => s.status === status);
        return (
          <section className="bay" key={status} aria-label={`${BAY_NAME[status]} bay`}>
            <div className="bayhead">
              <span>{BAY_NAME[status]}</span>
              <span className="count">{strips.length}</span>
            </div>
            {strips.length === 0 ? (
              <p className="emptybay">No strips in this bay.</p>
            ) : (
              strips.map((s) => <MiniStrip key={`${s.source}-${s.id}`} s={s} />)
            )}
          </section>
        );
      })}
    </div>
  );
}
