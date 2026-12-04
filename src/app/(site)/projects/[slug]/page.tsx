import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";

export const revalidate = 3600;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const c = await getContent();
  return c.projects.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await getContent();
  const p = c.projects.find((x) => x.id === slug);
  if (!p) return {};
  const title = `${p.title} | ${c.name}`;
  return { title, description: p.summary, openGraph: { title, description: p.summary }, alternates: { canonical: `/projects/${p.id}` } };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const c = await getContent();
  const i = c.projects.findIndex((x) => x.id === slug);
  if (i < 0) notFound();
  const p = c.projects[i];
  const prev = c.projects[i - 1], next = c.projects[i + 1];
  const done = p.status === "done";

  return (
    <main className="pj">
      <div className="wrap">
        <Link prefetch={false} href="/#projects" className="pj-back">← All projects</Link>
        <div className="pj-top">
          <span>{p.kind}</span>
          <span className={`st ${done ? "o" : "w"}`}>{done ? "shipped" : "in progress"}</span>
        </div>
        <h1>{p.title}</h1>
        <p className="pj-sum">{p.summary}</p>
        <div className="btns pj-btns">
          {p.github && <a className="btn p" href={p.github} target="_blank" rel="noopener noreferrer">View code on GitHub ↗</a>}
          {p.live && <a className="btn" href={p.live} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}
        </div>

        {(p.problem || p.solution) && (
          <div className="pj-ps">
            {p.problem && <div className="card"><h3>The problem</h3><p>{p.problem}</p></div>}
            {p.solution && <div className="card"><h3>The solution</h3><p>{p.solution}</p></div>}
          </div>
        )}

        {p.highlights.length > 0 && (
          <section className="pj-sec">
            <h2>What it does</h2>
            <ul className="pj-list">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
          </section>
        )}

        {p.stack.length > 0 && (
          <section className="pj-sec">
            <h2>Stack</h2>
            <div className="tags">{p.stack.map((s) => <span className="tag" key={s}>{s}</span>)}</div>
          </section>
        )}

        <nav className="pj-nav" aria-label="More projects">
          {prev ? <Link prefetch={false} href={`/projects/${prev.id}`}>← {prev.title}</Link> : <span />}
          {next ? <Link prefetch={false} href={`/projects/${next.id}`}>{next.title} →</Link> : <span />}
        </nav>
      </div>
      <footer>© {new Date().getFullYear()} {c.name}</footer>
    </main>
  );
}
