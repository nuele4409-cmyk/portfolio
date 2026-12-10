import type { MetadataRoute } from "next";
import { site } from "@/data/portfolio";
import { getDesignWork, getProjects } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [projects, design] = await Promise.all([getProjects(), getDesignWork()]);
  return [
    { url: site.url, lastModified: now, priority: 1 },
    { url: `${site.url}/work`, lastModified: now, priority: 0.9 },
    ...(design.length ? [{ url: `${site.url}/design`, lastModified: now, priority: 0.8 }] : []),
    { url: `${site.url}/about`, lastModified: now, priority: 0.7 },
    ...projects.map((p) => ({ url: `${site.url}/work/${p.slug}`, lastModified: now, priority: 0.8 })),
  ];
}
