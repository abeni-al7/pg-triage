import results from "@/evals/results.json";

export default function Evals() {
  const s = results.summary;
  return (
    <>
      <h1>Evals</h1>
      <p className="lead">
        {s.cases} hand-written support cases with a known category. The baseline uses only the rule engine; the
        pipeline adds Gemini. Run with <code>npm run eval</code>. Last run {s.ranAt.slice(0, 10)} on {s.model}.
      </p>

      <div className="grid2">
        <div className="panel">
          <div className="muted">Category accuracy, rules only</div>
          <div className="kpi">{s.baselineAccuracy}%</div>
        </div>
        <div className="panel">
          <div className="muted">Category accuracy, rules + Gemini</div>
          <div className="kpi">{s.pipelineAccuracy}%</div>
        </div>
        <div className="panel">
          <div className="muted">Escalation decision accuracy</div>
          <div className="kpi">{s.escalationAccuracy}%</div>
        </div>
        <div className="panel">
          <div className="muted">Median triage time</div>
          <div className="kpi">{(s.medianLatencyMs / 1000).toFixed(1)}s</div>
        </div>
      </div>

      <h2>Cases</h2>
      <div className="panel">
        <table>
          <thead>
            <tr><th>Case</th><th>Expected</th><th>Rules only</th><th>Pipeline</th><th>Escalate</th></tr>
          </thead>
          <tbody>
            {results.rows.map((r) => (
              <tr key={r.id}>
                <td><code>{r.id}</code></td>
                <td>{r.expected}</td>
                <td className={r.baseline === r.expected ? "" : "error"}>{r.baseline}</td>
                <td className={r.predicted === r.expected ? "" : "error"}>{r.predicted}</td>
                <td className="muted">{"escalatePredicted" in r ? String(r.escalatePredicted) : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">
        The set is small and written by hand, so treat the numbers as a regression check, not a benchmark.
      </p>
    </>
  );
}
