import { ago, type GhActivity } from "@/lib/github";

const level = (n: number) => (n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : n < 7 ? 3 : 4);

export default function GithubActivity({ g }: { g: GhActivity }) {
  const maxLang = Math.max(1, ...g.languages.map((l) => l.count));
  return (
    <section id="github">
      <div className="wrap">
        <div className="eyebrow rv">Open source</div>
        <h2 className="rv">Building in public.</h2>
        <div className="gh rv">
          <div className="gh-top">
            <a href={g.url} target="_blank" rel="noopener noreferrer" className="gh-user">@{g.login} ↗</a>
            <div className="gh-stats">
              <span><b>{g.repos}</b> public repos</span>
              <span><b>{g.followers}</b> followers</span>
              <span><b>{g.total}</b> actions in the last 15 weeks</span>
            </div>
          </div>
          <div className="gh-grid" role="img" aria-label={`${g.total} public GitHub actions in the last 15 weeks`}>
            {g.weeks.map((w, i) => (
              <div key={i}>{w.map((n, j) => <i key={j} data-l={level(n)} title={n ? `${n} action${n > 1 ? "s" : ""}` : undefined} />)}</div>
            ))}
          </div>
          <div className="gh-cols">
            {g.recent.length > 0 && (
              <div>
                <h3>Recent activity</h3>
                <ul className="gh-list">
                  {g.recent.map((r, i) => <li key={i}><span>{r.what} in <b>{r.repo}</b></span><small>{ago(r.at)}</small></li>)}
                </ul>
              </div>
            )}
            {g.languages.length > 0 && (
              <div>
                <h3>Languages across repos</h3>
                <ul className="gh-langs">
                  {g.languages.map((l) => (
                    <li key={l.name}><span>{l.name}</span><i style={{ width: `${(l.count / maxLang) * 100}%` }} /><small>{l.count}</small></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <p className="gh-note">Public data from GitHub, refreshed hourly. The grid counts public actions (pushes, pull requests and similar) in my own repositories.</p>
        </div>
      </div>
    </section>
  );
}
