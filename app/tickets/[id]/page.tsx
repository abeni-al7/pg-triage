import { notFound } from "next/navigation";
import { getTicket } from "@/lib/db";
import TicketView from "@/components/TicketView";
import StatusButtons from "@/components/StatusButtons";

export const dynamic = "force-dynamic";

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const ticket = await getTicket(id);
  if (!ticket) notFound();

  return (
    <>
      <h1>#{ticket.id} {ticket.title}</h1>
      <p className="lead">{new Date(ticket.created_at).toUTCString()}</p>
      <div className="stack">
        <StatusButtons id={ticket.id} current={ticket.status} />
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Customer message</h2>
          <pre>{ticket.body}</pre>
        </div>
        <TicketView ticket={ticket} />
      </div>
    </>
  );
}
