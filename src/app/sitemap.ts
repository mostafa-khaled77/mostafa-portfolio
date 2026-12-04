import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";

const site = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const c = await getContent();
  const now = new Date();
  return [
    { url: site, lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...c.projects.map((p) => ({ url: `${site}/projects/${p.id}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
