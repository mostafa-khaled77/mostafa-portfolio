import type { ProblemSolving as PS } from "@/lib/types";

// Server component: no client JS. Counts come from the list, so they can never drift from it.
export default function ProblemSolving({ ps }: { ps: PS }) {
  const list = ps.problems;
  if (!list.length) return null;
  const n = (d: string) => list.filter((p) => p.difficulty === d).length;
  const stats = [
    { k: "Solved", v: list.length, c: "all" },
    { k: "Easy", v: n("Easy"), c: "e" },
    { k: "Medium", v: n("Medium"), c: "m" },
    { k: "Hard", v: n("Hard"), c: "h" },
  ];
  return (
    <section id="problems">
      <div className="wrap">
        <div className="eyebrow rv">Problem solving</div>
        <h2 className="rv">One problem a day, with the reasoning.</h2>
        <div className="ps rv">
          <div className="ps-stats">
            {stats.map((s) => (
              <div className="ps-stat" data-c={s.c} key={s.k}><b>{s.v}</b><span>{s.k}</span></div>
            ))}
          </div>
          <ul className="ps-list">
            {list.map((p) => (
              <li key={p.id}>
                <span className="ps-n">#{p.number}</span>
                <span className="ps-t">{p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer">{p.title}</a> : p.title}</span>
                <span className="ps-d" data-d={p.difficulty}>{p.difficulty}</span>
                {p.pattern && <span className="ps-p">{p.pattern}</span>}
                {(p.time || p.space) && <small className="ps-c">Time {p.time || "-"} · Space {p.space || "-"}</small>}
              </li>
            ))}
          </ul>
          <div className="btns">
            {ps.leetcodeUrl && <a className="btn p" href={ps.leetcodeUrl} target="_blank" rel="noopener noreferrer">LeetCode profile ↗</a>}
            {ps.repoUrl && <a className="btn" href={ps.repoUrl} target="_blank" rel="noopener noreferrer">Solutions on GitHub ↗</a>}
          </div>
        </div>
      </div>
    </section>
  );
}
