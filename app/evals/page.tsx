import { Check, X } from "lucide-react";
import results from "@/evals/results.json";
import cases from "@/evals/cases.json";
import { meta } from "@/lib/strip";

const titles = new Map(cases.map((c) => [c.id, c.title]));

function Cat({ category }: { category: string }) {
  const m = meta(category);
  return (
    <span className="catchip" data-stock={m.stock} title={m.label}>
      {m.code}
    </span>
  );
}

function Tally({ label, note, hits }: { label: string; note: string; hits: boolean[] }) {
  const n = hits.filter(Boolean).length;
  return (
    <article className="strip" aria-label={`${label}: ${n} of ${hits.length} correct`}>
      <div className="cells">
        <div className="cell">
          <span className="k">{note}</span>
          <span className="v">{label}</span>
        </div>
        <div className="cell ticks-cell">
          <span className="k">One box per case, filled when the category was right</span>
          <div className="ticks">
            {hits.map((h, i) => (
              <span key={i} className={`tick ${h ? "hit" : "miss"}`} />
            ))}
          </div>
        </div>
        <div className="cell big">
          <span className="k">
            {n} of {hits.length}
          </span>
          <span className="v">{Math.round((1000 * n) / hits.length) / 10}%</span>
        </div>
      </div>
    </article>
  );
}

export default function Evals() {
  const s = results.summary;
  const rows = results.rows;
  return (
    <>
      <div className="pagehead">
        <h1>Evals</h1>
        <p>
          {s.cases} hand-written support tickets with a known category. The same tickets go through the rule engine alone
          and through rules plus Gemini ({s.model}, run {s.ranAt.slice(0, 10)}). The set is small, so I use it as a
          regression check, not a benchmark.
        </p>
      </div>

      <div className="tally">
        <Tally label="Rules only" note="Black print" hits={rows.map((r) => r.baseline === r.expected)} />
        <Tally label="Rules + Gemini" note="Black print + blue ink" hits={rows.map((r) => r.predicted === r.expected)} />
      </div>
      <p className="tallynote">
        Escalation decision right in {s.escalationAccuracy}% of cases. Every doc link came from the checked list (
        {s.docsValid}%). Median time with Gemini: {(s.medianLatencyMs / 1000).toFixed(1)} s. The rules miss tickets with no
        clear error code, like a double charge or a paused project; that is where Gemini adds the most.
      </p>

      <section className="section" aria-label="Cases">
        <h2>Every case</h2>
        <table>
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Expected</th>
              <th>Rules only</th>
              <th>Rules + Gemini</th>
              <th>Escalate</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  {titles.get(r.id)}
                  <div className="muted" style={{ fontSize: 12.5 }}>
                    <code>{r.id}</code>
                  </div>
                </td>
                <td>
                  <Cat category={r.expected} />
                </td>
                <td className={r.baseline === r.expected ? "" : "miss"}>
                  {r.baseline === r.expected ? <Check size={15} aria-label="right" /> : <><X size={15} aria-label="wrong" /> {meta(r.baseline).code}</>}
                </td>
                <td className={r.predicted === r.expected ? "" : "miss"}>
                  {r.predicted === r.expected ? <Check size={15} aria-label="right" /> : <><X size={15} aria-label="wrong" /> {meta(r.predicted).code}</>}
                </td>
                <td>{r.escalateExpected ? "yes" : "no"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
