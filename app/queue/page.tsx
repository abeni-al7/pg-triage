import Link from "next/link";
import { STATUSES, listTickets, stats, type Status } from "@/lib/db";
import { SeverityBadge, StatusBadge } from "@/components/TicketView";

export const dynamic = "force-dynamic";

export default async function Queue({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter = STATUSES.includes(status as Status) ? (status as Status) : undefined;
  const [tickets, byCategory] = await Promise.all([listTickets(filter), stats()]);

  return (
    <>
      <h1>Queue</h1>
      <p className="lead">Latest 100 tickets. Escalated tickets are the ones support cannot fix alone.</p>

      <div className="row" style={{ marginBottom: 14 }}>
        <Link href="/queue">all</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/queue?status=${s}`} style={{ fontWeight: filter === s ? 700 : 400 }}>
            {s}
          </Link>
        ))}
      </div>

      <div className="panel">
        {tickets.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>No tickets yet. <Link href="/">Create one</Link>.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Category</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id}>
                  <td><Link href={`/tickets/${t.id}`}>{t.id}</Link></td>
                  <td><Link href={`/tickets/${t.id}`}>{t.title}</Link></td>
                  <td className="muted">{t.category.replace(/_/g, " ")}</td>
                  <td><SeverityBadge severity={t.severity} /></td>
                  <td><StatusBadge status={t.status} /></td>
                  <td className="muted">{new Date(t.created_at).toISOString().slice(0, 16).replace("T", " ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {byCategory.length > 0 && (
        <>
          <h2>By category</h2>
          <div className="panel">
            <table>
              <thead>
                <tr><th>Category</th><th>Tickets</th><th>Avg triage time</th></tr>
              </thead>
              <tbody>
                {byCategory.map((r) => (
                  <tr key={r.category}>
                    <td>{r.category.replace(/_/g, " ")}</td>
                    <td>{r.n}</td>
                    <td className="muted">{(r.avg_ms / 1000).toFixed(1)}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
