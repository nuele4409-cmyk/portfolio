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
      palette: { bg: "#FFFFFF", surface: "#F4F4F4", brand: "#1F3A8A", ink: "#1A1A1A", soft: "#DCE5F7", ...(v.palette ?? {}) },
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
    // the starter content pointed at a sample résumé and a sample name: treat those as "not set"
    portrait: v.portrait?.src
      ? { src: v.portrait.src, alt: v.portrait.alt && !/jordan/i.test(v.portrait.alt) ? v.portrait.alt : fallback.portrait.alt }
      : fallback.portrait,
    resumeUrl: v.resumeUrl && v.resumeUrl !== "/resume.pdf" ? v.resumeUrl : fallback.resumeUrl,
  };
}

export type SocialKey = "linkedin" | "x" | "github" | "instagram";
export const SOCIAL_LABELS: Record<SocialKey, string> = { linkedin: "LinkedIn", x: "X", github: "GitHub", instagram: "Instagram" };
export type Contact = { email: string; socials: { key: SocialKey; label: string; href: string }[] };
/** Stored shape of settings.contact, as edited in the admin. */
export type ContactSetting = { email?: string } & Partial<Record<SocialKey, string>>;

/** Email + social links, as set in the admin (falls back to the ones in portfolio.ts). Empty links are left out. */
export async function getContact(): Promise<Contact> {
  const rows = await rest<{ value: ContactSetting }[]>("settings?select=value&key=eq.contact");
  const v: ContactSetting = rows?.[0]?.value ?? {};
  const keys = Object.keys(SOCIAL_LABELS) as SocialKey[];
  const fromSite = Object.fromEntries(site.socials.map((s) => [s.icon, s.href])) as Partial<Record<SocialKey, string>>;
  return {
    email: (v.email || site.email || "").trim(),
    socials: keys
      .map((key) => ({ key, label: SOCIAL_LABELS[key], href: (v[key]?.trim() || fromSite[key] || "").trim() }))
      .filter((s) => /^https?:\/\//.test(s.href)),
  };
}
