export type Project = {
  id: string;
  title: string;
  kind: string; // e.g. "Backend API"
  status: "done" | "in-progress";
  summary: string;
  problem: string; // optional, shown on the project page only when filled
  solution: string; // optional
  highlights: string[];
  stack: string[];
  github: string;
  live: string;
  featured: boolean;
};

export type SkillGroup = { id: string; name: string; items: string[] };

export type Experience = {
  id: string;
  role: string;
  org: string;
  period: string;
  points: string[];
  cert?: string; // optional certificate line, e.g. "Certificate: Name, 1 Jan 2026"
  certImage?: string;
};

export type Problem = {
  id: string;
  number: number;
  title: string;
  url: string;
  difficulty: "Easy" | "Medium" | "Hard";
  pattern: string;
  time: string;
  space: string;
};

export type ProblemSolving = { leetcodeUrl: string; repoUrl: string; problems: Problem[] };

export type SiteContent = {
  name: string;
  title: string;
  tagline: string;
  about: string;
  location: string;
  email: string;
  links: { github: string; linkedin: string; cv: string };
  projects: Project[];
  problemSolving: ProblemSolving;
  skills: SkillGroup[];
  experience: Experience[];
  education: { degree: string; school: string; note: string };
  languages: string[];
};
