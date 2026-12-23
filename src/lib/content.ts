import { designWork, nav, projects as starterProjects, services, site, type DesignKind, type DesignPiece, type Project } from "@/data/portfolio";
import { SUPABASE_KEY, SUPABASE_URL, cmsEnabled } from "@/lib/supabase/config";
import { waNumber } from "@/lib/contact";
import { SITE_EMAIL } from "@/config/site";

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

/**
 * Wording fixed after the starter projects were copied into the database. Where a project
 * still has the old words, the fixed ones (from src/data/portfolio.ts) are shown instead, and
 * the admin editor opens with them so the next save stores them. Anything already edited in
 * the admin no longer matches, so your own words always win.
 */
/** `was: null` means "still empty", for a picture added after the project was saved. */
const CORRECTIONS: { slug: string; path: string[]; was: string | string[] | Record<string, string> | null }[] = [
  {
    slug: "inside",
    path: ["summary"],
    was: "Students at OAU had campus life spread across WhatsApp groups, loose PDFs and payment links. I built INSIDE!, one app with a social feed, e-library, CGPA calculator, an AI tutor, a marketplace and QR event tickets.",
  },
  {
    slug: "inside",
    path: ["caseStudy", "quote", "text"],
    was: "Big NIFS! 𓃵 doesn't waste time talking. He takes an idea and has a working iOS and Android build out before most people finish planning.",
  },
  {
    slug: "utme-prepgrid",
    path: ["caseStudy", "quote", "text"],
    was: "Thousands of students logged in at once and the CBT site never crashed. The kids got used to the timer before their real exam.",
  },
  {
    slug: "oscess",
    path: ["caseStudy", "team"],
    was: "Lead developer on a SWEP 200 team project",
  },
  { slug: "oscess", path: ["platforms", "0", "label"], was: "Live site" },
  { slug: "campus-media-network", path: ["platforms", "0", "href"], was: "https://campus-media-network.vercel.app" },
  { slug: "payproof", path: ["visual", "image"], was: null },
  { slug: "payproof", path: ["caseStudy", "gallery"], was: null },
  { slug: "squared", path: ["visual", "image"], was: null },
  { slug: "squared", path: ["caseStudy", "gallery"], was: null },
  { slug: "oscess", path: ["visual", "image"], was: null },
  { slug: "oscess", path: ["caseStudy", "gallery"], was: null },
  { slug: "utme-prepgrid", path: ["visual", "image"], was: null },
  { slug: "utme-prepgrid", path: ["caseStudy", "gallery"], was: null },
  {
    slug: "inside",
    path: ["caseStudy", "quote", "text"],
    was: "Big NIFS! 𓃵 doesn't waste time talking—he takes an idea and pushes a working iOS and Android build before most people finish planning.",
  },
  { slug: "inside", path: ["visual", "image"], was: null },
  {
    slug: "inside",
    path: ["summary"],
    was: "Students at OAU had campus life spread across WhatsApp groups, loose PDFs and payment links. I built INSIDE!, one app with a social feed, e-library, CGPA calculator, an AI tutor, a marketplace, QR event tickets and creator rewards.",
  },
  { slug: "inside", path: ["platforms", "0", "label"], was: "insideoau.app (beta)" },
  { slug: "inside", path: ["caseStudy", "tagline"], was: "Campus life in one app: social, study, AI and shopping." },
  {
    slug: "inside",
    path: ["caseStudy", "problem", "0"],
    was: "At Obafemi Awolowo University, news, notes and student business happen across hundreds of messy WhatsApp groups and payment links nobody fully trusts.",
  },
  {
    slug: "inside",
    path: ["caseStudy", "decisions", "2", "body"],
    was: "INSIDE! is the core, and Inside OAU! is the first campus on it, so other universities can follow.",
  },
  { slug: "inside", path: ["caseStudy", "gallery"], was: null },
  {
    slug: "oscess",
    path: ["caseStudy", "exploration", "intro"],
    was: "I designed a clean, distraction-free Next.js site focused on getting people to the right help quickly. Urgent contacts, peer support rooms and step-by-step guidance are all within two taps on a phone.",
  },
  { slug: "oscess", path: ["caseStudy", "results", "1", "value"], was: "Live" },
  { slug: "sheyisusu-fashion-hub", path: ["caseStudy", "problem"], was: null },
  { slug: "sheyisusu-fashion-hub", path: ["caseStudy", "exploration", "intro"], was: null },
  { slug: "campus-media-network", path: ["caseStudy", "problem"], was: null },
  { slug: "campus-media-network", path: ["caseStudy", "exploration", "intro"], was: null },
  { slug: "oscess", path: ["caseStudy", "results", "1", "label"], was: "At oscess.vercel.app" },
  { slug: "campus-media-network", path: ["caseStudy", "tools"], was: ["Paystack"] },
  // Slipcard: filled from the portfolio brief until edited in the admin
  { slug: "slipcard", path: ["title"], was: "SlipCard" },
  { slug: "slipcard", path: ["categoryLabel"], was: "Mobile app" },
  { slug: "slipcard", path: ["role"], was: "Lead Product Designer and Developer" },
  { slug: "slipcard", path: ["status"], was: "Work in Progress" },
  { slug: "slipcard", path: ["visual", "image"], was: "https://ucfnynlkuiiacmoxzzzs.supabase.co/storage/v1/object/public/media/projects/slipcard/mxdy0z1p-img-6645.jpeg" },
  { slug: "slipcard", path: ["visual", "palette"], was: { bg: "#FFFFFF", ink: "#1E1E1E", soft: "#DCE5F7", brand: "#1F3A8A", surface: "#F6F1E6" } },
  ...(["summary", "metrics", "annotation"] as const).map((k) => ({ slug: "slipcard", path: [k], was: null })),
  ...(["tagline", "timeline", "team", "tools", "problem", "decisions", "results", "gallery"] as const).map((k) => ({ slug: "slipcard", path: ["caseStudy", k], was: null })),
  { slug: "slipcard", path: ["caseStudy", "exploration", "intro"], was: null },
  { slug: "slipcard", path: ["caseStudy", "exploration", "notes"], was: null },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const at = (o: any, path: string[]) => path.reduce((v, k) => v?.[k], o);

function corrected<T extends { slug: string }>(p: T): T {
  let out = p;
  for (const c of CORRECTIONS) {
    if (c.slug !== p.slug) continue;
    const now = at(out, c.path);
    const isEmpty = now == null || now === "" || (Array.isArray(now) && now.length === 0);
    if (c.was === null ? !isEmpty : JSON.stringify(now) !== JSON.stringify(c.was)) continue;
    const fixed = at(starterProjects.find((s) => s.slug === c.slug), c.path);
    if (fixed === undefined) continue;
    out = structuredClone(out);
    const parent = at(out, c.path.slice(0, -1));
    if (parent && typeof parent === "object") parent[c.path[c.path.length - 1]] = structuredClone(fixed);
  }
  return out;
}

/** Fill gaps so a half-finished project from the admin can never crash a page. */
export function normalizeProject(p: Partial<Project> & { slug: string }): Project {
  p = corrected(p);
  const starter = starterProjects.find((s) => s.slug === p.slug);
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
    status: p.status ?? starter?.status,
    appStoreUrl: (p.appStoreUrl || starter?.appStoreUrl || "").trim(),
    playStoreUrl: (p.playStoreUrl || starter?.playStoreUrl || "").trim(),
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

/**
 * These lead the list, in this order (the flagships first: UTME PrepGrid, from the CBT portals
 * 9,000+ students used, then INSIDE!); everything else keeps the order set in the admin.
 */
const LEAD_PROJECTS = ["utme-prepgrid", "inside"];
const leadFirst = (list: Project[]) => {
  const rank = (slug: string) => (LEAD_PROJECTS.includes(slug) ? LEAD_PROJECTS.indexOf(slug) : LEAD_PROJECTS.length);
  return list.map((p, i) => ({ p, i })).sort((a, b) => rank(a.p.slug) - rank(b.p.slug) || a.i - b.i).map((x) => x.p);
};

/** Published projects in the order set in the admin; the built-in ones if Supabase is unavailable. */
export async function getProjects(): Promise<Project[]> {
  const rows = await rest<{ slug: string; data: Project }[]>("projects?select=slug,data&published=is.true&order=position.asc,created_at.asc");
  if (!rows) return leadFirst(starterProjects);
  return leadFirst(rows.map((r) => normalizeProject({ ...r.data, slug: r.slug })));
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
export type Contact = { email: string; /** wa.me-ready digits, or "" */ whatsapp: string; socials: { key: SocialKey; label: string; href: string }[] };
/** Stored shape of settings.contact, as edited in the admin. */
export type ContactSetting = { email?: string; whatsapp?: string } & Partial<Record<SocialKey, string>>;

/**
 * A profile link without share/tracking junk: drops utm_*, Instagram's igsh/cnvx, X's ?s=, LinkedIn's
 * share params and the like. Anything that isn't a valid URL comes back trimmed, unchanged.
 */
export function cleanUrl(raw: string) {
  const s = raw.trim();
  try {
    const u = new URL(s);
    for (const k of [...u.searchParams.keys()]) {
      if (/^(utm_|fbclid$|gclid$|igsh$|igshid$|cnvx$|si$|s$|t$|ref$|ref_src$|trk$|lipi$|mibextid$)/i.test(k)) u.searchParams.delete(k);
    }
    u.hash = "";
    const out = u.toString();
    return u.search ? out : out.replace(/\?$/, "");
  } catch {
    return s;
  }
}

/** Email + social links, as set in the admin (falls back to the ones in portfolio.ts). Empty links are left out. */
export async function getContact(): Promise<Contact> {
  const rows = await rest<{ value: ContactSetting }[]>("settings?select=value&key=eq.contact");
  const v: ContactSetting = rows?.[0]?.value ?? {};
  const keys = Object.keys(SOCIAL_LABELS) as SocialKey[];
  const fromSite = Object.fromEntries(site.socials.map((s) => [s.icon, s.href])) as Partial<Record<SocialKey, string>>;
  return {
    // SITE_EMAIL (src/config/site.ts) wins; until it is set, the address saved in the admin
    email: (SITE_EMAIL || v.email || site.email || "").trim(),
    whatsapp: waNumber(v.whatsapp),
    socials: keys
      .map((key) => ({ key, label: SOCIAL_LABELS[key], href: cleanUrl(v[key]?.trim() || fromSite[key] || "") }))
      .filter((s) => /^https?:\/\//.test(s.href)),
  };
}

/** Stored shape of settings.pricing, as edited in the admin. Amounts are whole numbers; empty means "no price". */
export type PricingSetting = { show?: boolean; prices?: Record<string, { ngn?: number | null; usd?: number | null }> };
export type Price = { ngn: number | null; usd: number | null };

/** Starting price per service index ("01", "02", …), or null when prices are hidden or none is set. */
export async function getPricing(): Promise<Record<string, Price | null>> {
  const rows = await rest<{ value: PricingSetting }[]>("settings?select=value&key=eq.pricing");
  const v = rows?.[0]?.value;
  const out: Record<string, Price | null> = {};
  for (const s of services) {
    if (v?.show === false) {
      out[s.index] = null;
      continue;
    }
    const saved = v?.prices?.[s.index];
    const ngn = saved ? (saved.ngn ?? null) : (s.ngn ?? null);
    const usd = saved ? (saved.usd ?? null) : (s.usd ?? null);
    out[s.index] = ngn || usd ? { ngn: ngn || null, usd: usd || null } : null;
  }
  return out;
}

/** Stored shape of settings.design, as edited in the admin. */
export type DesignSetting = { pieces?: Partial<DesignPiece>[] };

const KINDS: DesignKind[] = ["print", "social", "ui"];

/** Fill gaps so a half-filled piece from the admin can never break the page; pieces without an image are left out. */
/**
 * Fixes for pieces uploaded before they had their own titles (every one said "CAMPAIGN FLYER" for
 * "TOMI"). Applied only while a piece still has that generic or an empty title, so anything edited
 * in the admin wins; pressing Save in the admin writes these in for good.
 * `drop` removes a piece: those two still show template placeholder text on the image itself
 * ("NAME SURNAME" with a grey avatar; "bit.ly/your-link-here" and "Deadline: DD MONTH YYYY").
 */
const TOMI = "Tomi for NACOS VP";
const COMMISSION = "NACOS OAU Electoral Commission";
const DESIGN_FIXES: Record<string, Partial<DesignPiece> & { drop?: true }> = {
  "d-mxherr15-0": { title: "Meet Tomi", caption: "Campaign launch post", kind: "social", client: TOMI, year: "2026", featured: true },
  "d-mxherypz-1": { title: "A Vision Beyond the Office", caption: "Manifesto carousel, cover", kind: "social", client: TOMI, year: "2026", featured: false },
  "d-mxhesn9d-2": { title: "Core Pillars", caption: "Manifesto carousel, slide 2", kind: "social", client: TOMI, year: "2026", featured: false },
  "d-mxheszwr-3": { title: "Beyond the Classroom", caption: "Manifesto carousel, slide 3", kind: "social", client: TOMI, year: "2026", featured: false },
  "d-mxhetebt-4": { drop: true },
  "d-mxhetszd-5": { drop: true },
  "d-mxheu42f-6": { title: "Hear the Vision Live", caption: "Manifesto night event flyer", kind: "print", client: TOMI, year: "2026", featured: false },
  "d-mxheu7ue-7": { title: "3 Days to Go", caption: "Election countdown post", kind: "social", client: TOMI, year: "2026", featured: false },
  "d-mxheub2t-8": { title: "2 Days to Go", caption: "Election countdown post", kind: "social", client: TOMI, year: "2026", featured: false },
  "d-mxheuef4-9": { title: "1 Day to Go", caption: "Election countdown post", kind: "social", client: TOMI, year: "2026", featured: false },
  "d-mxhev8uf-10": { title: "Declaration of Intent", caption: "Candidacy announcement post", kind: "social", client: TOMI, year: "2026", featured: true },
  "d-mxhevlvd-11": { title: "How to Vote Tomi for VP", caption: "Election-day guide (info post)", kind: "social", client: TOMI, year: "2026", featured: false },
  "d-mxhevovs-12": { title: "Sale of Forms", caption: "Official notice", kind: "print", client: COMMISSION, year: "2026", featured: true },
  "d-mxhevsi5-13": { title: "Sale of Forms: Closed", caption: "Official notice, follow-up", kind: "print", client: COMMISSION, year: "2026", featured: true },
};
const GENERIC_TITLES = ["", "campaign flyer"];

/**
 * Uploaded images swapped for a copy with private details blurred: the two Sale of Forms notices
 * list three students' personal phone numbers. Keyed by the uploaded file, so a new upload wins.
 */
const BLURRED_COPIES: Record<string, string> = {
  "design/mxhevlyt-img-6752.jpeg": "/images/design/sale-of-forms-blurred.jpg",
  "design/mxhevoyz-img-6754.png": "/images/design/sale-of-forms-closed-blurred.jpg",
};
const blurredCopy = (src: string) => Object.entries(BLURRED_COPIES).find(([file]) => src.endsWith(file))?.[1] ?? src;

export function normalizeDesign(list: Partial<DesignPiece>[]): DesignPiece[] {
  return list
    .filter((d) => d?.src && !(d.id && DESIGN_FIXES[d.id]?.drop))
    .map((d) => {
      const fix = d.id ? DESIGN_FIXES[d.id] : undefined;
      return fix && GENERIC_TITLES.includes((d.title ?? "").trim().toLowerCase()) ? { ...d, ...fix } : d;
    })
    .map((d, i) => ({
      id: d.id || `piece-${i}`,
      title: (d.title ?? "").trim(),
      kind: KINDS.includes(d.kind as DesignKind) ? (d.kind as DesignKind) : "print",
      client: (d.client ?? "").trim(),
      year: (d.year ?? "").trim(),
      caption: (d.caption ?? "").trim(),
      src: blurredCopy(d.src!),
      w: d.w && d.w > 0 ? d.w : 4,
      h: d.h && d.h > 0 ? d.h : 5,
      href: /^https?:\/\//.test(d.href ?? "") ? d.href!.trim() : "",
      featured: Boolean(d.featured),
    }));
}

/** Published design work in the order set in the admin (falls back to the list in portfolio.ts). */
export async function getDesignWork(): Promise<DesignPiece[]> {
  const rows = await rest<{ value: DesignSetting }[]>("settings?select=value&key=eq.design");
  const v = rows?.[0]?.value;
  return normalizeDesign(v?.pieces ?? designWork);
}

/**
 * The home page's pieces: the ones marked for it first, then the rest, with at most two from any
 * one client or campaign, so the page shows range. Trimmed to 6, 4, 3, 2 or 1 so the grid
 * always comes out full (5 in a three-column grid left an empty slot).
 */
export function homeDesign(pieces: DesignPiece[], max = 6) {
  const perClient = new Map<string, number>();
  const picked: DesignPiece[] = [];
  for (const d of [...pieces.filter((d) => d.featured), ...pieces.filter((d) => !d.featured)]) {
    const key = d.client.toLowerCase();
    const n = perClient.get(key) ?? 0;
    if (n >= 2) continue;
    perClient.set(key, n + 1);
    picked.push(d);
  }
  const fit = [6, 4, 3, 2, 1].find((k) => k <= Math.min(max, picked.length)) ?? 0;
  return picked.slice(0, fit);
}

/** The menu links that have something behind them: Design only once there's work to see. */
export async function getNav() {
  const design = await getDesignWork();
  return nav.filter((n) => n.href !== "/design" || design.length > 0);
}
