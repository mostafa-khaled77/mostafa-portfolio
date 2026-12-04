import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin, sameOrigin } from "@/lib/auth";
import { hasDb } from "@/lib/db";
import { getContent, sanitize, saveContent } from "@/lib/content";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await getContent());
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!req.headers.get("content-type")?.includes("application/json")) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  if (!hasDb) return NextResponse.json({ error: "MONGODB_URI is not set, so nothing can be saved." }, { status: 503 });
  const data = sanitize(await req.json().catch(() => null));
  await saveContent(data);
  revalidatePath("/");
  revalidatePath("/projects/[slug]", "page");
  return NextResponse.json({ ok: true, content: data });
}
