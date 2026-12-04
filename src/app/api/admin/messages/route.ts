import { NextResponse } from "next/server";
import { isAdmin, sameOrigin } from "@/lib/auth";
import { hasDb } from "@/lib/db";
import { removeMessage, setRead } from "@/lib/messages";

async function guard(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!hasDb) return NextResponse.json({ error: "MONGODB_URI is not set." }, { status: 503 });
  if (!req.headers.get("content-type")?.includes("application/json")) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  return null;
}

export async function PATCH(req: Request) {
  const g = await guard(req);
  if (g) return g;
  const b = (await req.json().catch(() => ({}))) as { id?: unknown; read?: unknown };
  if (typeof b.id !== "string") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  await setRead(b.id, Boolean(b.read));
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const g = await guard(req);
  if (g) return g;
  const b = (await req.json().catch(() => ({}))) as { id?: unknown };
  if (typeof b.id !== "string") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  await removeMessage(b.id);
  return NextResponse.json({ ok: true });
}
