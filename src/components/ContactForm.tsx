"use client";
import { useEffect, useRef, useState } from "react";

type State = "idle" | "sending" | "ok" | "err";

export default function ContactForm() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const started = useRef(0);
  useEffect(() => { started.current = Date.now(); }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setState("sending");
    setError("");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: f.get("name"), email: f.get("email"), message: f.get("message"), website: f.get("website"), t: started.current }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { setState("ok"); form.reset(); }
      else { setState("err"); setError(j.error || "Something went wrong. Please try again."); }
    } catch {
      setState("err");
      setError("Network error. Please try again.");
    }
  }

  return (
    <form className="cf rv" onSubmit={submit} noValidate>
      <div className="cf-row">
        <label>Name<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required maxLength={200} /></label>
      </div>
      <label>Message<textarea name="message" required minLength={10} maxLength={3000} rows={5} /></label>
      <div className="cf-hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button className="btn p" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending..." : "Send message"}</button>
      <p className={`cf-msg ${state}`} role="status" aria-live="polite">
        {state === "ok" && "Thanks! Your message was sent. I will reply soon."}
        {state === "err" && error}
      </p>
    </form>
  );
}
