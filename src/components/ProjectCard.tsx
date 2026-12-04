import Link from "next/link";
import type { Project } from "@/lib/types";

export default function ProjectCard({ p, i }: { p: Project; i: number }) {
  const done = p.status === "done";
  return (
    <article className="card rv" style={{ "--i": i % 2 } as React.CSSProperties}>
      <div className="top">
        <span>{p.kind}</span>
        <span className={`st ${done ? "o" : "w"}`}>{done ? "shipped" : "in progress"}</span>
      </div>
      <h3>{p.title}</h3>
      <p>{p.summary}</p>
      {p.highlights.length > 0 && <ul>{p.highlights.slice(0, 4).map((h) => <li key={h}>{h}</li>)}</ul>}
      <div className="tags">{p.stack.map((s) => <span className="tag" key={s}>{s}</span>)}</div>
      <div className="lnk">
          <Link prefetch={false} href={`/projects/${p.id}`}>Details →</Link>
          {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
          {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer">Live ↗</a>}
      </div>
    </article>
  );
}
