import { getContent } from "@/lib/content";
import Intro from "@/components/Intro";
import ContactForm from "@/components/ContactForm";
import GithubActivity from "@/components/GithubActivity";
import { getGithubActivity, loginFromUrl } from "@/lib/github";
import ProjectCard from "@/components/ProjectCard";
import ProblemSolving from "@/components/ProblemSolving";
import CertLightbox from "@/components/CertLightbox";

// Static page. It is rebuilt in the background, and saving in /admin refreshes it immediately.
export const revalidate = 3600;

// Floating stack chips in the hero. k = parallax depth.
const CHIPS = [
  { t: "Node.js", x: 9, y: 24, k: 18, d: 0 },
  { t: "MongoDB", x: 84, y: 20, k: 26, d: 1.2 },
  { t: "Express", x: 14, y: 70, k: 30, d: 2.1 },
  { t: "React", x: 80, y: 66, k: 16, d: 0.6 },
  { t: "Next.js", x: 91, y: 44, k: 34, d: 1.8 },
  { t: "JWT", x: 3, y: 47, k: 22, d: 2.7 },
];

export default async function Home() {
  const c = await getContent();
  const [first, ...rest] = c.name.split(" ");
  const skills = [...new Set(c.skills.flatMap((s) => s.items))];
  const L = c.links;
  const gh = await getGithubActivity(loginFromUrl(L.github));

  const ld = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: c.name,
    jobTitle: c.title,
    description: c.about,
    email: c.email ? `mailto:${c.email}` : undefined,
    sameAs: [L.github, L.linkedin].filter(Boolean),
    knowsAbout: skills,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Intro />
      <div className="aur" aria-hidden="true"><i /><i /><i /></div>
      
      <div id="glow" aria-hidden="true" />

      <nav className="nav" aria-label="Sections">
        <a href="#about">About</a>
        <a href="#projects">Projects</a>
        <a href="#problems">Problems</a>
        <a href="#skills">Skills</a>
        <a href="#exp">Experience</a>
        <a href="#contact">Contact</a>
      </nav>

      <main>
        <header className="hero">
          <div className="ring" aria-hidden="true"><i /><i /></div>
          {CHIPS.map((c) => (
            <span className="chip" key={c.t} aria-hidden="true" style={{ left: `${c.x}%`, top: `${c.y}%`, "--k": c.k, "--fd": `${c.d}s` } as React.CSSProperties}>
              <b>{c.t}</b>
            </span>
          ))}
          <div className="wrap hc">
            <span className="pill"><s /> Open to full-stack roles</span>
            <h1 aria-label={c.name}>
              <span className="w" aria-hidden="true">{[...first].map((ch, i) => <span className="l" style={{ "--i": i } as React.CSSProperties} key={i}>{ch}</span>)}</span>{" "}
              <span className="w g" aria-hidden="true">{[...rest.join(" ")].map((ch, i) => <span className="l" style={{ "--i": i + first.length } as React.CSSProperties} key={i}>{ch}</span>)}</span>
              <br />
              <span className="role">{c.title}</span>
            </h1>
            <p className="rot" aria-hidden="true"><span>REST APIs that scale</span><span>Secure auth and roles</span><span>Fast, polished interfaces</span></p>
            <p className="sub">{c.tagline}</p>
            <div className="btns">
              <a className="btn p" href="#projects">See my work ↓</a>
              {L.github && <a className="btn" href={L.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
              {L.cv && <a className="btn" href={L.cv} target="_blank" rel="noopener noreferrer">CV ↓</a>}
              {L.linkedin && <a className="btn" href={L.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
            </div>
          </div>
          <div className="scrollhint" aria-hidden="true" />
        </header>

        <div className="mq" aria-hidden="true">
          <div>{[...skills, ...skills].map((s, i) => <span key={i}>{s}</span>)}</div>
        </div>

        <section id="about">
          <div className="wrap">
            <div className="eyebrow rv">About</div>
            <div className="about-row">
              <img className="me rv" src="/me.webp" width={240} height={240} alt={`Portrait of ${c.name}`} loading="lazy" decoding="async" />
              <p className="about rv">{c.about}</p>
            </div>
            <div className="facts rv">
              {c.location && <span>{c.location}</span>}
              {c.education.school && <span>{c.education.degree}, {c.education.school}</span>}
              {c.languages.length > 0 && <span>{c.languages.join(" · ")}</span>}
            </div>
          </div>
        </section>

        <section id="projects">
          <div className="wrap">
            <div className="eyebrow rv">Selected work</div>
            <h2 className="rv">Back ends I designed, interfaces I shipped.</h2>
            <div className="grid">{c.projects.map((p, i) => <ProjectCard key={p.id} p={p} i={i} />)}</div>
          </div>
        </section>

        <ProblemSolving ps={c.problemSolving} />

        <section id="skills">
          <div className="wrap">
            <div className="eyebrow rv">Toolbox</div>
            <h2 className="rv">The full stack, end to end.</h2>
            <div className="sk">
              {c.skills.map((g, i) => (
                <div className="card rv" key={g.id} style={{ "--i": i % 3 } as React.CSSProperties}>
                  <h3>{g.name}</h3>
                  <div className="tags">{g.items.map((s) => <span className="tag" key={s}>{s}</span>)}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="exp">
          <div className="wrap">
            <div className="eyebrow rv">Path</div>
            <h2 className="rv">Experience and training.</h2>
            <div className="tl">
              {c.experience.map((e) => (
                <div className="rv" key={e.id}>
                  <small>{e.period}</small>
                  <h3>{e.role} <span>· {e.org}</span></h3>
                  <ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  {e.cert && <p className="cert">{e.cert}</p>}
                  {e.certImage && <CertLightbox items={[{ src: e.certImage, alt: `${e.role} certificate` }]} />}
                </div>
              ))}
            </div>
          </div>
        </section>

        {gh && <GithubActivity g={gh} />}

        <section id="contact" className="ct">
          <div className="wrap">
            <h2 className="rv">Let&apos;s build something fast.</h2>
            <div className="btns rv">
              {c.email && <a className="btn p" href={`mailto:${c.email}`}>{c.email}</a>}
              {L.github && <a className="btn" href={L.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
              {L.linkedin && <a className="btn" href={L.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
              {L.cv && <a className="btn" href={L.cv} target="_blank" rel="noopener noreferrer">CV ↓</a>}
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer>© {new Date().getFullYear()} {c.name} SWE</footer>
    </>
  );
}
