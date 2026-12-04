"use client";
import { useState } from "react";
import type { Problem, Experience, Project, SiteContent, SkillGroup } from "@/lib/types";

const uid = () => `p-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const lines = (a: string[]) => a.join("\n");
const fromLines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const fromCsv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

function move<T>(arr: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const c = [...arr];
  [c[i], c[j]] = [c[j], c[i]];
  return c;
}

type Tab = "projects" | "problems" | "profile" | "skills" | "experience";

export default function Editor({ initial, canSave }: { initial: SiteContent; canSave: boolean }) {
  const [c, setC] = useState<SiteContent>(initial);
  const [tab, setTab] = useState<Tab>("projects");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);

  const set = (fn: (d: SiteContent) => SiteContent) => {
    setC((d) => fn(d));
    setDirty(true);
    setMsg(null);
  };

  async function save() {
    setBusy(true);
    const r = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(c) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) {
      setC(j.content);
      setDirty(false);
      setMsg({ ok: true, t: "Saved. The site is updated." });
    } else setMsg({ ok: false, t: j.error || "Save failed" });
    setBusy(false);
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    location.reload();
  }

  const upProject = (i: number, patch: Partial<Project>) => set((d) => ({ ...d, projects: d.projects.map((p, k) => (k === i ? { ...p, ...patch } : p)) }));
  const upSkill = (i: number, patch: Partial<SkillGroup>) => set((d) => ({ ...d, skills: d.skills.map((p, k) => (k === i ? { ...p, ...patch } : p)) }));
  const upExp = (i: number, patch: Partial<Experience>) => set((d) => ({ ...d, experience: d.experience.map((p, k) => (k === i ? { ...p, ...patch } : p)) }));

  const tabs: [Tab, string][] = [["projects", `Projects (${c.projects.length})`], ["profile", "Profile and links"], ["problems", `Problem solving (${c.problemSolving.problems.length})`], ["skills", "Skills"], ["experience", "Experience"]];

  return (
    <main className="wrap adm">
      <div className="adm-top">
        <h1>Dashboard</h1>
        <div className="btns">
          <a className="btn small" href="/admin/messages">Inbox</a>
          <a className="btn small" href="/" target="_blank" rel="noopener noreferrer">View site ↗</a>
          <button className="btn small" onClick={logout}>Sign out</button>
        </div>
      </div>
      {!canSave && <div className="msg err">MONGODB_URI is not set. You can edit here, but saving is disabled until the database is connected.</div>}
      {msg && <div className={`msg ${msg.ok ? "ok" : "err"}`} role="status">{msg.t}</div>}

      <div className="tabs" role="tablist">
        {tabs.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className="tab" onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === "projects" && (
        <>
          <button className="btn small primary" style={{ marginBottom: 16 }} onClick={() => set((d) => ({ ...d, projects: [{ id: uid(), title: "New project", kind: "", status: "in-progress", summary: "", problem: "", solution: "", highlights: [], stack: [], github: "", live: "", featured: false }, ...d.projects] }))}>+ Add project</button>
          {c.projects.map((p, i) => (
            <div className="box" key={p.id}>
              <div className="row">
                <label>Title<input value={p.title} onFocus={(e) => e.target.value.startsWith("New ") && e.target.select()} onChange={(e) => upProject(i, { title: e.target.value })} /></label>
                <label>Type (e.g. Back end, Next.js app)<input value={p.kind} onChange={(e) => upProject(i, { kind: e.target.value })} /></label>
              </div>
              <label>Short summary<textarea value={p.summary} onChange={(e) => upProject(i, { summary: e.target.value })} /></label>
              <label>Problem it solves (optional, shown on the project page)<textarea value={p.problem} onChange={(e) => upProject(i, { problem: e.target.value })} /></label>
              <label>How I solved it (optional)<textarea value={p.solution} onChange={(e) => upProject(i, { solution: e.target.value })} /></label>
              <label>Highlights (one per line)<textarea value={lines(p.highlights)} onChange={(e) => upProject(i, { highlights: e.target.value.split("\n") })} onBlur={() => upProject(i, { highlights: p.highlights.map((x) => x.trim()).filter(Boolean) })} /></label>
              <label>Tech stack (comma separated)<input value={p.stack.join(", ")} onChange={(e) => upProject(i, { stack: e.target.value.split(",").map((x) => x.trimStart()) })} onBlur={() => upProject(i, { stack: fromCsv(p.stack.join(",")) })} /></label>
              <div className="row">
                <label>GitHub link<input value={p.github} onChange={(e) => upProject(i, { github: e.target.value })} placeholder="https://github.com/..." /></label>
                <label>Live link (optional)<input value={p.live} onChange={(e) => upProject(i, { live: e.target.value })} placeholder="https://..." /></label>
              </div>
              <div className="row">
                <label>Status
                  <select value={p.status} onChange={(e) => upProject(i, { status: e.target.value as Project["status"] })}>
                    <option value="done">Shipped</option>
                    <option value="in-progress">In progress</option>
                  </select>
                </label>
                <label>Show as
                  <select value={p.featured ? "1" : "0"} onChange={(e) => upProject(i, { featured: e.target.value === "1" })}>
                    <option value="1">Featured (big card)</option>
                    <option value="0">Normal card</option>
                  </select>
                </label>
              </div>
              <div className="btns">
                <button className="btn small" onClick={() => set((d) => ({ ...d, projects: move(d.projects, i, -1) }))}>↑ Up</button>
                <button className="btn small" onClick={() => set((d) => ({ ...d, projects: move(d.projects, i, 1) }))}>↓ Down</button>
                <button className="btn small danger" onClick={() => confirm(`Delete "${p.title}"?`) && set((d) => ({ ...d, projects: d.projects.filter((_, k) => k !== i) }))}>Delete</button>
              </div>
            </div>
          ))}
        </>
      )}

      {tab === "problems" && (
        <>
          <div className="box">
            <label>LeetCode profile link<input value={c.problemSolving.leetcodeUrl} onChange={(e) => set((d) => ({ ...d, problemSolving: { ...d.problemSolving, leetcodeUrl: e.target.value } }))} /></label>
            <label>Solutions repo link<input value={c.problemSolving.repoUrl} onChange={(e) => set((d) => ({ ...d, problemSolving: { ...d.problemSolving, repoUrl: e.target.value } }))} /></label>
            <p className="hint">The Solved / Easy / Medium / Hard counters on the site are counted from the list below.</p>
          </div>
          <button className="btn small primary" style={{ marginBottom: 16 }} onClick={() => set((d) => ({ ...d, problemSolving: { ...d.problemSolving, problems: [{ id: uid(), number: 0, title: "New problem", url: "", difficulty: "Easy", pattern: "", time: "", space: "" }, ...d.problemSolving.problems] } }))}>+ Add problem</button>
          {c.problemSolving.problems.map((p, i) => {
            const up = (patch: Partial<Problem>) => set((d) => ({ ...d, problemSolving: { ...d.problemSolving, problems: d.problemSolving.problems.map((x, k) => (k === i ? { ...x, ...patch } : x)) } }));
            return (
              <div className="box" key={p.id}>
                <div className="row">
                  <label>LeetCode number<input type="number" value={p.number} onChange={(e) => up({ number: Number(e.target.value) })} /></label>
                  <label>Title<input value={p.title} onFocus={(e) => e.target.value.startsWith("New ") && e.target.select()} onChange={(e) => up({ title: e.target.value })} /></label>
                </div>
                <label>Problem link<input value={p.url} onChange={(e) => up({ url: e.target.value })} placeholder="https://leetcode.com/problems/..." /></label>
                <div className="row">
                  <label>Difficulty
                    <select value={p.difficulty} onChange={(e) => up({ difficulty: e.target.value as Problem["difficulty"] })}>
                      <option>Easy</option><option>Medium</option><option>Hard</option>
                    </select>
                  </label>
                  <label>Pattern (e.g. Array, Two Pointers)<input value={p.pattern} onChange={(e) => up({ pattern: e.target.value })} /></label>
                </div>
                <div className="row">
                  <label>Time complexity<input value={p.time} onChange={(e) => up({ time: e.target.value })} placeholder="O(n)" /></label>
                  <label>Space complexity<input value={p.space} onChange={(e) => up({ space: e.target.value })} placeholder="O(1)" /></label>
                </div>
                <div className="btns">
                  <button className="btn small" onClick={() => set((d) => ({ ...d, problemSolving: { ...d.problemSolving, problems: move(d.problemSolving.problems, i, -1) } }))}>↑ Up</button>
                  <button className="btn small" onClick={() => set((d) => ({ ...d, problemSolving: { ...d.problemSolving, problems: move(d.problemSolving.problems, i, 1) } }))}>↓ Down</button>
                  <button className="btn small danger" onClick={() => confirm(`Delete "${p.title}"?`) && set((d) => ({ ...d, problemSolving: { ...d.problemSolving, problems: d.problemSolving.problems.filter((_, k) => k !== i) } }))}>Delete</button>
                </div>
              </div>
            );
          })}
        </>
      )}

      {tab === "profile" && (
        <div className="box">
          <div className="row">
            <label>Name<input value={c.name} onChange={(e) => set((d) => ({ ...d, name: e.target.value }))} /></label>
            <label>Title<input value={c.title} onChange={(e) => set((d) => ({ ...d, title: e.target.value }))} /></label>
          </div>
          <label>Tagline (under the name)<textarea value={c.tagline} onChange={(e) => set((d) => ({ ...d, tagline: e.target.value }))} /></label>
          <label>About<textarea style={{ minHeight: 150 }} value={c.about} onChange={(e) => set((d) => ({ ...d, about: e.target.value }))} /></label>
          <div className="row">
            <label>Location<input value={c.location} onChange={(e) => set((d) => ({ ...d, location: e.target.value }))} /></label>
            <label>Email<input value={c.email} onChange={(e) => set((d) => ({ ...d, email: e.target.value }))} /></label>
          </div>
          <p className="hint">Buttons on the site. An empty link hides its button.</p>
          <label>GitHub<input value={c.links.github} onChange={(e) => set((d) => ({ ...d, links: { ...d.links, github: e.target.value } }))} /></label>
          <label>LinkedIn<input value={c.links.linkedin} onChange={(e) => set((d) => ({ ...d, links: { ...d.links, linkedin: e.target.value } }))} /></label>
          <label>CV link (Google Drive share link, set to &quot;anyone with the link&quot;)<input value={c.links.cv} onChange={(e) => set((d) => ({ ...d, links: { ...d.links, cv: e.target.value } }))} /></label>
          <div className="row">
            <label>Degree<input value={c.education.degree} onChange={(e) => set((d) => ({ ...d, education: { ...d.education, degree: e.target.value } }))} /></label>
            <label>University<input value={c.education.school} onChange={(e) => set((d) => ({ ...d, education: { ...d.education, school: e.target.value } }))} /></label>
          </div>
          <label>Languages (comma separated)<input value={c.languages.join(", ")} onChange={(e) => set((d) => ({ ...d, languages: e.target.value.split(",").map((x) => x.trimStart()) }))} onBlur={() => set((d) => ({ ...d, languages: fromCsv(d.languages.join(",")) }))} /></label>
        </div>
      )}

      {tab === "skills" && (
        <>
          <button className="btn small primary" style={{ marginBottom: 16 }} onClick={() => set((d) => ({ ...d, skills: [...d.skills, { id: uid(), name: "New group", items: [] }] }))}>+ Add group</button>
          {c.skills.map((s, i) => (
            <div className="box" key={s.id}>
              <label>Group name<input value={s.name} onFocus={(e) => e.target.value.startsWith("New ") && e.target.select()} onChange={(e) => upSkill(i, { name: e.target.value })} /></label>
              <label>Skills (comma separated)<input value={s.items.join(", ")} onChange={(e) => upSkill(i, { items: e.target.value.split(",").map((x) => x.trimStart()) })} onBlur={() => upSkill(i, { items: fromCsv(s.items.join(",")) })} /></label>
              <div className="btns">
                <button className="btn small" onClick={() => set((d) => ({ ...d, skills: move(d.skills, i, -1) }))}>↑ Up</button>
                <button className="btn small" onClick={() => set((d) => ({ ...d, skills: move(d.skills, i, 1) }))}>↓ Down</button>
                <button className="btn small danger" onClick={() => confirm(`Delete "${s.name}"?`) && set((d) => ({ ...d, skills: d.skills.filter((_, k) => k !== i) }))}>Delete</button>
              </div>
            </div>
          ))}
        </>
      )}

      {tab === "experience" && (
        <>
          <button className="btn small primary" style={{ marginBottom: 16 }} onClick={() => set((d) => ({ ...d, experience: [{ id: uid(), role: "New role", org: "", period: "", points: [], cert: "", certImage: "" }, ...d.experience] }))}>+ Add entry</button>
          {c.experience.map((x, i) => (
            <div className="box" key={x.id}>
              <div className="row">
                <label>Role<input value={x.role} onFocus={(e) => e.target.value.startsWith("New ") && e.target.select()} onChange={(e) => upExp(i, { role: e.target.value })} /></label>
                <label>Company or school<input value={x.org} onChange={(e) => upExp(i, { org: e.target.value })} /></label>
              </div>
              <label>Period<input value={x.period} onChange={(e) => upExp(i, { period: e.target.value })} /></label>
              <label>Certificate line (optional)<input value={x.cert ?? ""} onChange={(e) => upExp(i, { cert: e.target.value })} /></label>
              <label>Certificate image path (optional)<input placeholder="/cert-alumil.png" value={x.certImage ?? ""} onChange={(e) => upExp(i, { certImage: e.target.value })} /></label>
              <label>Points (one per line)<textarea value={lines(x.points)} onChange={(e) => upExp(i, { points: e.target.value.split("\n") })} onBlur={() => upExp(i, { points: fromLines(x.points.join("\n")) })} /></label>
              <div className="btns">
                <button className="btn small" onClick={() => set((d) => ({ ...d, experience: move(d.experience, i, -1) }))}>↑ Up</button>
                <button className="btn small" onClick={() => set((d) => ({ ...d, experience: move(d.experience, i, 1) }))}>↓ Down</button>
                <button className="btn small danger" onClick={() => confirm(`Delete "${x.role}"?`) && set((d) => ({ ...d, experience: d.experience.filter((_, k) => k !== i) }))}>Delete</button>
              </div>
            </div>
          ))}
        </>
      )}

      <div className="savebar">
        <div className="btns">
          <button className="btn primary" disabled={busy || !dirty || !canSave} onClick={save}>{busy ? "Saving..." : "Save changes"}</button>
          {dirty && <span className="hint" style={{ margin: 0, alignSelf: "center" }}>Unsaved changes</span>}
        </div>
      </div>
    </main>
  );
}
