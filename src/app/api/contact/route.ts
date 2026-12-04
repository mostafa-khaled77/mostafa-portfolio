import { NextResponse } from "next/server";
import { hasDb } from "@/lib/db";
import { hashIp, notifyByEmail, recentCount, saveMessage } from "@/lib/messages";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const hits = new Map<string, number[]>(); // fast in-memory limit per server instance: 3 per 10 minutes

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.includes("application/json")) return fail("Bad request.", 400);
  const origin = req.headers.get("origin"), host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return fail("Bad request.", 403);

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return fail("Bad request.", 400);

  // Honeypot (hidden field) and minimum fill time: bots get a fake success and nothing is stored.
  const started = Number(body.t);
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true });
  if (!Number.isFinite(started) || Date.now() - started < 2500) return NextResponse.json({ ok: true });

  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const name = str(body.name, 100), email = str(body.email, 200), message = str(body.message, 3000);
  if (!name) return fail("Please enter your name.", 400);
  if (!EMAIL.test(email)) return fail("Please enter a valid email.", 400);
  if (message.length < 10) return fail("Please write a few more words (at least 10 characters).", 400);

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const mine = (hits.get(ip) || []).filter((t) => now - t < 600_000);
  if (mine.length >= 3) return fail("Too many messages. Please try again in a few minutes.", 429);

  if (!hasDb) return fail("The contact form is not connected yet. Please email me directly.", 503);
  try {
    const ipHash = hashIp(ip);
    if ((await recentCount(ipHash)) >= 5) return fail("Too many messages. Please try again later.", 429);
    await saveMessage({ name, email, message, ipHash });
  } catch (e) {
    console.error("contact save failed", e);
    return fail("Could not send right now. Please email me directly.", 500);
  }
  hits.set(ip, [...mine, now]);
  await notifyByEmail({ name, email, message });
  return NextResponse.json({ ok: true });
}
