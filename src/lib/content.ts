import mongoose, { Schema } from "mongoose";
import { connect, hasDb } from "./db";
import { defaultContent } from "./default-content";
import type { ProblemSolving, SiteContent } from "./types";

const SiteModel =
  (mongoose.models.Site as mongoose.Model<{ key: string; data: SiteContent }>) ||
  mongoose.model("Site", new Schema({ key: { type: String, unique: true }, data: Schema.Types.Mixed }, { timestamps: true }));

export async function getContent(): Promise<SiteContent> {
  if (!hasDb) return defaultContent;
  try {
    await connect();
    const doc = await SiteModel.findOne({ key: "main" }).lean();
    if (!doc) return defaultContent;
    const data = doc.data as SiteContent;
    // Older saved content has no problem/solution fields yet.
    return {
      ...defaultContent,
      ...data,
      projects: (data.projects || []).map((p) => ({ ...p, problem: p.problem ?? "", solution: p.solution ?? "" })),
      experience: (data.experience || []).map((e) => ({ ...e, certImage: assetPath(e.certImage) })),
    };
  } catch (e) {
    console.error("content load failed, using defaults", e);
    return defaultContent;
  }
}

export async function saveContent(data: SiteContent) {
  await connect();
  await SiteModel.findOneAndUpdate({ key: "main" }, { data }, { upsert: true });
}

const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const assetPath = (v: unknown) => {
  const s = str(v, 500);
  const path = s.startsWith("/public/") ? s.slice("/public".length) : s;
  return path.startsWith("/") && !path.startsWith("//") ? path : "";
};
const strs = (v: unknown, max = 40) => (Array.isArray(v) ? v.map((x) => str(x, 300)).filter(Boolean).slice(0, max) : []);
const url = (v: unknown) => {
  const s = str(v, 500);
  if (!s) return "";
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
  } catch {
    return "";
  }
};
const arr = (v: unknown, max: number) => (Array.isArray(v) ? v.slice(0, max) : []);
const rec = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

function sanitizeProblems(input: unknown): ProblemSolving {
  const o = rec(input);
  return {
    leetcodeUrl: url(o.leetcodeUrl),
    repoUrl: url(o.repoUrl),
    problems: arr(o.problems, 500).map((p) => {
      const q = rec(p);
      const diff = q.difficulty === "Hard" ? "Hard" : q.difficulty === "Medium" ? "Medium" : "Easy";
      return { id: str(q.id, 60) || `lc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, number: Math.max(0, Math.min(99999, Math.floor(Number(q.number) || 0))), title: str(q.title, 120), url: url(q.url), difficulty: diff, pattern: str(q.pattern, 60), time: str(q.time, 30), space: str(q.space, 30) } as const;
    }).filter((p) => p.title),
  };
}

// Never trust the client: rebuild every field with a type and length limit.
export function sanitize(input: unknown): SiteContent {
  const d = rec(input);
  const links = rec(d.links);
  const edu = rec(d.education);
  let n = 0;
  const id = (v: unknown) => str(v, 60) || `item-${Date.now()}-${n++}`;
  return {
    name: str(d.name, 100) || defaultContent.name,
    title: str(d.title, 120),
    tagline: str(d.tagline, 300),
    about: str(d.about, 2000),
    location: str(d.location, 100),
    email: str(d.email, 200),
    links: { github: url(links.github), linkedin: url(links.linkedin), cv: url(links.cv) },
    projects: arr(d.projects, 60).map((p) => {
      const o = rec(p);
      return {
        id: id(o.id),
        title: str(o.title, 120),
        kind: str(o.kind, 80),
        status: o.status === "in-progress" ? "in-progress" : "done",
        summary: str(o.summary, 600),
        problem: str(o.problem, 1200),
        solution: str(o.solution, 1200),
        highlights: strs(o.highlights, 12),
        stack: strs(o.stack, 20),
        github: url(o.github),
        live: url(o.live),
        featured: Boolean(o.featured),
      } as const;
    }).filter((p) => p.title),
    problemSolving: sanitizeProblems(d.problemSolving),
    skills: arr(d.skills, 30).map((s) => {
      const o = rec(s);
      return { id: id(o.id), name: str(o.name, 80), items: strs(o.items, 40) };
    }).filter((s) => s.name),
    experience: arr(d.experience, 20).map((e) => {
      const o = rec(e);
      return { id: id(o.id), role: str(o.role, 120), org: str(o.org, 160), period: str(o.period, 60), points: strs(o.points, 10), cert: str(o.cert, 200), certImage: assetPath(o.certImage) };
    }).filter((e) => e.role),
    education: { degree: str(edu.degree, 200), school: str(edu.school, 200), note: str(edu.note, 200) },
    languages: strs(d.languages, 10),
  };
}
