import { NextResponse } from "next/server";
import { z } from "zod";
import { STATUSES, setStatus } from "@/lib/db";

const Body = z.object({ status: z.enum(STATUSES) });

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = Number((await ctx.params).id);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!Number.isInteger(id) || !parsed.success) {
    return NextResponse.json({ error: "Invalid id or status" }, { status: 400 });
  }
  const ticket = await setStatus(id, parsed.data.status);
  if (!ticket) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ticket });
}
