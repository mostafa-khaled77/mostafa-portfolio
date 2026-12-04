import { NextResponse } from "next/server";
import { clearFails, createSession, passwordOk, recordFail, tooManyAttempts } from "@/lib/auth";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (tooManyAttempts(ip)) return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  if (!passwordOk(typeof body.password === "string" ? body.password : "")) {
    recordFail(ip);
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }
  clearFails(ip);
  await createSession();
  return NextResponse.json({ ok: true });
}
