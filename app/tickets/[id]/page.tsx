import Link from "next/link";
import { notFound } from "next/navigation";
import FullStrip from "@/components/Strip";
import { getTicket } from "@/lib/db";
import { fromDb } from "@/lib/strip";

export const dynamic = "force-dynamic";

export default async function ExampleTicket({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const t = await getTicket(id);
  if (!t) notFound();
  const s = fromDb(t);

  return (
    <>
      <div className="detailtop">
        <div className="pagehead" style={{ marginBottom: 0 }}>
          <h1>{s.title}</h1>
          <p>Example ticket, triaged once and stored read-only. Try your own on the <Link href="/">New</Link> page.</p>
        </div>
      </div>
      <FullStrip s={s} />
      <section className="customer">
        <h3>Customer message</h3>
        <pre style={{ marginTop: 8 }}>{s.body}</pre>
      </section>
    </>
  );
}
