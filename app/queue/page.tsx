import Board from "@/components/Board";
import { listTickets } from "@/lib/db";
import { STOCKS, fromDb } from "@/lib/strip";

export const dynamic = "force-dynamic";

export default async function Queue() {
  const examples = (await listTickets()).map(fromDb);
  return (
    <>
      <div className="pagehead">
        <h1>Queue</h1>
        <p>
          Every ticket is a strip in a bay. Examples are stored in Neon Postgres and are read-only. Your tickets live only
          in this browser.
        </p>
      </div>
      <div className="legend" aria-label="Strip colours">
        {STOCKS.map((s) => (
          <span key={s.id}>
            <i className="swatch" style={{ background: `var(--stock-${s.id})` }} aria-hidden />
            <b>{s.label}</b> {s.note}
          </span>
        ))}
      </div>
      <Board examples={examples} />
    </>
  );
}
