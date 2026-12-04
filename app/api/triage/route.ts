import { NextResponse } from "next/server";
import { z } from "zod";
import { insertTicket, recentCount } from "@/lib/db";
import { triage } from "@/lib/triage";

export const runtime = "nodejs";
export const maxDuration = 60;

const Input = z.object({
  title: z.string().trim().min(3).max(140),
  body: z.string().trim().min(10).max(8000),
});

// Small per-instance limiter plus a global hourly cap stored in Postgres.
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (limited(ip)) return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });

  const parsed = Input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Title (3-140 chars) and message (10-8000 chars) are required." }, { status: 400 });
  }
  if ((await recentCount()) >= 120) {
    return NextResponse.json({ error: "Demo limit reached for this hour. Please try later." }, { status: 429 });
  }

  try {
    const result = await triage(parsed.data.title, parsed.data.body);
    const ticket = await insertTicket(parsed.data.title, parsed.data.body, result);
    return NextResponse.json({ ticket });
  } catch (err) {
    console.error("triage failed", err);
    return NextResponse.json({ error: "Triage failed. Please try again." }, { status: 502 });
  }
}
