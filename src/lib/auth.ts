import { SignJWT, jwtVerify } from "jose";
import { scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "admin_session";
const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set (32+ characters)");
  return new TextEncoder().encode(s);
};

// Preferred: ADMIN_PASSWORD_HASH as "scrypt:<salt-hex>:<hash-hex>" (see scripts/hash-password.mjs).
// Fallback: plain ADMIN_PASSWORD, still compared in constant time.
export function passwordOk(input: string) {
  if (!input) return false;
  const stored = process.env.ADMIN_PASSWORD_HASH;
  if (stored) {
    const m = /^scrypt:([0-9a-f]+):([0-9a-f]+)$/.exec(stored);
    if (!m) return false;
    const hash = scryptSync(input, Buffer.from(m[1], "hex"), m[2].length / 2);
    return timingSafeEqual(hash, Buffer.from(m[2], "hex"));
  }
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Defense in depth on top of the SameSite=strict session cookie:
// state-changing admin calls must come from our own pages.
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return true; // same-origin browser fetches send Origin on POST; curl has neither
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function createSession() {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  try {
    const t = (await cookies()).get(COOKIE)?.value;
    if (!t) return false;
    const { payload } = await jwtVerify(t, secret());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

// Small in-memory limiter against password guessing (per server instance).
const fails = new Map<string, { n: number; until: number }>();
export function tooManyAttempts(ip: string) {
  const f = fails.get(ip);
  return Boolean(f && f.n >= 5 && f.until > Date.now());
}
export function recordFail(ip: string) {
  const f = fails.get(ip);
  const n = f && f.until > Date.now() ? f.n + 1 : 1;
  fails.set(ip, { n, until: Date.now() + 15 * 60 * 1000 });
}
export function clearFails(ip: string) {
  fails.delete(ip);
}
