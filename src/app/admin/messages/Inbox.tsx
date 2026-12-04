"use client";
import { useState } from "react";
import type { Msg } from "@/lib/messages";

export default function Inbox({ initial, error }: { initial: Msg[]; error: string }) {
  const [items, setItems] = useState(initial);
  const call = (method: "PATCH" | "DELETE", body: object) =>
    fetch("/api/admin/messages", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

  async function toggle(m: Msg) {
    const r = await call("PATCH", { id: m.id, read: !m.read });
    if (r.ok) setItems((a) => a.map((x) => (x.id === m.id ? { ...x, read: !x.read } : x)));
  }
  async function del(m: Msg) {
    if (!confirm(`Delete the message from ${m.name}?`)) return;
    const r = await call("DELETE", { id: m.id });
    if (r.ok) setItems((a) => a.filter((x) => x.id !== m.id));
  }
  const unread = items.filter((m) => !m.read).length;

  return (
    <main className="wrap adm">
      <div className="adm-top">
        <h1>Inbox{unread > 0 ? ` (${unread} new)` : ""}</h1>
        <div className="btns"><a className="btn small" href="/admin">← Dashboard</a></div>
      </div>
      {error && <div className="msg err">{error}</div>}
      {!error && items.length === 0 && <p className="hint">No messages yet. They appear here when someone uses the contact form.</p>}
      {items.map((m) => (
        <div className="box" key={m.id} style={{ borderColor: m.read ? undefined : "var(--acc)" }}>
          <div className="row">
            <div><b>{m.name}</b> · <a href={`mailto:${m.email}`}>{m.email}</a></div>
            <div className="hint" style={{ margin: 0 }}>{new Date(m.createdAt).toLocaleString()}</div>
          </div>
          <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{m.message}</p>
          <div className="btns">
            <a className="btn small primary" target="_blank" rel="noreferrer" href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(m.email)}&su=${encodeURIComponent("Re: your message")}`}>Reply</a>
            <button className="btn small" onClick={() => toggle(m)}>{m.read ? "Mark unread" : "Mark read"}</button>
            <button className="btn small danger" onClick={() => del(m)}>Delete</button>
          </div>
        </div>
      ))}
    </main>
  );
}
