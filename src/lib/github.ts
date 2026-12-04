// Read-only public GitHub data. Fetched on the server and cached by ISR, so visitors never hit GitHub.
// Optional GITHUB_TOKEN (no scopes needed) only raises the rate limit; nothing private is ever read.
export type GhActivity = {
  login: string;
  url: string;
  repos: number;
  followers: number;
  since: string;
  languages: { name: string; count: number }[];
  weeks: number[][]; // 15 weeks x 7 days of public events, oldest first
  total: number;
  recent: { repo: string; what: string; at: string }[];
};

const headers = (): HeadersInit => ({
  Accept: "application/vnd.github+json",
  "User-Agent": "portfolio-site",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
});

async function gh<T>(path: string): Promise<T> {
  const r = await fetch(`https://api.github.com${path}`, { headers: headers(), next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error(`github ${r.status}`);
  return r.json() as Promise<T>;
}

export const loginFromUrl = (u: string) => {
  try {
    const p = new URL(u);
    return p.hostname === "github.com" ? p.pathname.split("/").filter(Boolean)[0] || "" : "";
  } catch {
    return "";
  }
};

type Ev = { type: string; repo: { name: string }; created_at: string; payload?: { commits?: unknown[]; action?: string; ref_type?: string } };

const WHAT: Record<string, (e: Ev) => string> = {
  PushEvent: () => "Pushed code",
  PullRequestEvent: (e) => (e.payload?.action === "closed" ? "Merged or closed a pull request" : "Opened a pull request"),
  CreateEvent: (e) => `Created a ${e.payload?.ref_type || "branch"}`,
  IssuesEvent: () => "Worked on an issue",
  PullRequestReviewEvent: () => "Reviewed a pull request",
  PullRequestReviewCommentEvent: () => "Commented on a pull request",
  IssueCommentEvent: () => "Commented on an issue",
};

export async function getGithubActivity(login: string): Promise<GhActivity | null> {
  if (!login) return null;
  try {
    const [user, repos, events] = await Promise.all([
      gh<{ public_repos: number; followers: number; created_at: string; html_url: string }>(`/users/${login}`),
      gh<{ language: string | null; fork: boolean }[]>(`/users/${login}/repos?per_page=100`),
      gh<Ev[]>(`/users/${login}/events/public?per_page=100`),
    ]);
    const langs = new Map<string, number>();
    for (const r of repos) if (!r.fork && r.language) langs.set(r.language, (langs.get(r.language) || 0) + 1);

    // Only repositories he owns, so team or org repos are not shown here.
    const own = events.filter((e) => e.repo.name.toLowerCase().startsWith(login.toLowerCase() + "/"));
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setUTCDate(start.getUTCDate() - (14 * 7 + today.getUTCDay())); // Sunday, 14 weeks back
    const weeks: number[][] = Array.from({ length: 15 }, () => Array(7).fill(0));
    let total = 0;
    for (const e of own) {
      const d = new Date(e.created_at);
      d.setUTCHours(0, 0, 0, 0);
      const diff = Math.round((d.getTime() - start.getTime()) / 86400000);
      if (diff < 0 || diff >= 105) continue;
      weeks[Math.floor(diff / 7)][diff % 7] += 1;
      total += 1;
    }
    const recent = own
      .filter((e) => WHAT[e.type])
      .slice(0, 5)
      .map((e) => ({ repo: e.repo.name.split("/")[1], what: WHAT[e.type](e), at: e.created_at }));
    return {
      login,
      url: user.html_url,
      repos: user.public_repos,
      followers: user.followers,
      since: user.created_at,
      languages: [...langs].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5),
      weeks,
      total,
      recent,
    };
  } catch (e) {
    console.error("github widget unavailable", e);
    return null;
  }
}

export function ago(iso: string, now = Date.now()) {
  const d = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 86400000));
  if (d === 0) return "today";
  if (d === 1) return "yesterday";
  if (d < 30) return `${d} days ago`;
  const m = Math.floor(d / 30);
  return m === 1 ? "1 month ago" : `${m} months ago`;
}
