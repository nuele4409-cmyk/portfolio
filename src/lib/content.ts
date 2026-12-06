import { projects as starterProjects, site, type Project } from "@/data/portfolio";
import { SUPABASE_KEY, SUPABASE_URL, cmsEnabled } from "@/lib/supabase/config";

/** Every cached read is tagged with this; /api/revalidate expires it when the admin saves. */
export const CONTENT_TAG = "content";

export type SiteMedia = {
  portrait: { src: string; alt: string };
  resumeUrl: string;
};

/** Read from Supabase's REST API on the server, cached until the admin saves (or an hour passes). */
async function rest<T>(path: string): Promise<T | null> {
  if (!cmsEnabled) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: { apikey: SUPABASE_KEY, Accept: "application/json" },
      cache: "force-cache",
      next: { tags: [CONTENT_TAG], revalidate: 3600 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Fill gaps so a half-finished project from the admin can never crash a page. */
export function normalizeProject(p: Partial<Project> & { slug: string }): Project {
  const cs: Partial<Project["caseStudy"]> = p.caseStudy ?? {};
  const v: Partial<Project["visual"]> = p.visual ?? {};
  return {
    slug: p.slug,
    title: p.title || p.slug,
    category: p.category ?? "web",
    categoryLabel: p.categoryLabel || "Project",
    year: p.year || String(new Date().getFullYear()),
    featured: Boolean(p.featured),
    summary: p.summary ?? "",
    metrics: (p.metrics ?? []).filter(Boolean),
    role: p.role ?? "",
    platforms: (p.platforms ?? []).filter((x) => x?.href),
    annotation: p.annotation || undefined,
    visual: {
      kind: v.kind ?? "browser",
      screen: v.screen ?? "landing",
      palette: { bg: "#FFFFFF", surface: "#F4F4F4", brand: "#5C1616", ink: "#1A1A1A", soft: "#F9E3A1", ...(v.palette ?? {}) },
      image: v.image || undefined,
    },
    caseStudy: {
      tagline: cs.tagline ?? "",
      timeline: cs.timeline ?? "",
      team: cs.team ?? "",
      tools: (cs.tools ?? []).filter(Boolean),
      problem: (cs.problem ?? []).filter(Boolean),
      exploration: { intro: cs.exploration?.intro ?? "", notes: (cs.exploration?.notes ?? []).filter((n) => n?.title) },
      decisions: (cs.decisions ?? []).filter((d) => d?.title),
      results: (cs.results ?? []).filter((r) => r?.value),
      quote: cs.quote?.text ? cs.quote : undefined,
      gallery: (cs.gallery ?? []).filter((g) => g?.src),
    },
  };
}

/** Published projects in the order set in the admin; the built-in ones if Supabase is unavailable. */
export async function getProjects(): Promise<Project[]> {
  const rows = await rest<{ slug: string; data: Project }[]>("projects?select=slug,data&published=is.true&order=position.asc,created_at.asc");
  if (!rows) return starterProjects;
  return rows.map((r) => normalizeProject({ ...r.data, slug: r.slug }));
}

/** Portrait + résumé, as uploaded in the admin (falls back to the built-in ones). */
export async function getMedia(): Promise<SiteMedia> {
  const fallback: SiteMedia = { portrait: site.portrait, resumeUrl: site.resumeUrl };
  const rows = await rest<{ value: Partial<SiteMedia> }[]>("settings?select=value&key=eq.media");
  const v = rows?.[0]?.value;
  if (!v) return fallback;
  return {
    portrait: v.portrait?.src ? { src: v.portrait.src, alt: v.portrait.alt || fallback.portrait.alt } : fallback.portrait,
    resumeUrl: v.resumeUrl || fallback.resumeUrl,
  };
}
