"use client";
import { useState } from "react";

export default function Login() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    if (r.ok) return location.reload();
    setErr((await r.json().catch(() => ({}))).error || "Login failed");
    setBusy(false);
  }

  return (
    <main className="login">
      <form onSubmit={submit} className="box">
        <h1 style={{ fontSize: "1.5rem", marginBottom: 16 }}>Admin</h1>
        {err && <div className="msg err" role="alert">{err}</div>}
        <label>
          Password
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" autoFocus required />
        </label>
        <button className="btn primary" disabled={busy} style={{ width: "100%", justifyContent: "center" }}>{busy ? "..." : "Sign in"}</button>
      </form>
    </main>
  );
}
