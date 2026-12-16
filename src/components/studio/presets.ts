/**
 * Project presets. The built-in ones come straight from the portfolio's projects, the same list the
 * live site shows (the admin's projects, or src/data/portfolio.ts when the database can't be reached):
 * name, live address, screen colour, screenshots and the words of each case study. Nothing here is made up; STUDIO_EXTRAS only picks which of those facts each template
 * leads with. Presets you save in the studio live in this browser (localStorage), not in a database.
 */
import { site, type Project } from "@/data/portfolio";
import type { Frame, Note, Post, Shot, Stamp, TemplateId } from "./model";

export type ProductFields = Pick<Post, "name" | "slug" | "url" | "screenBg" | "appStoreUrl" | "playStoreUrl" | "frame">;

export type Preset = ProductFields & {
  id: string;
  builtIn: boolean;
  /** Screenshot paths (built-ins only); measured when the preset loads */
  shots: { src: string; caption: string }[];
  /** Sample words per template, from the case study */
  content: Partial<Record<TemplateId, Partial<Post> & { shotOrder?: string[] }>>;
};

const liveUrl = (p: Project) => {
  const web = p.platforms.find((x) => x.kind === "web" && !/github\.com/.test(x.href))?.href;
  return web || `${site.url}/work/${p.slug}`;
};

/** Per-project choices: which screenshot to lead with, spotlight targets, how-it-works steps. */
const STUDIO_EXTRAS: Record<string, Partial<Record<TemplateId, Partial<Post> & { shotOrder?: string[] }>>> = {
  "utme-prepgrid": {
    spotlight: {
      shotOrder: ["/images/work/utme-prepgrid-question.jpg"],
      // the gallery caption says it: "timer, calculator, read aloud"; x/y is where each one is on the screen
      notes: [
        { text: "real exam timer", x: 0.11, y: 0.243 },
        { text: "calculator", x: 0.18, y: 0.195 },
        { text: "read aloud", x: 0.49, y: 0.195 },
      ],
      frame: "none",
    },
    carousel: { shotOrder: ["/images/work/utme-prepgrid.jpg", "/images/work/utme-prepgrid-subjects.jpg", "/images/work/utme-prepgrid-question.jpg"] },
  },
  payproof: {
    behind: {
      shotOrder: ["/images/work/payproof-ledger.jpg"],
      codeKind: "steps",
      // the money's path, as the case study tells it
      code: [
        "Buyer pays by bank transfer",
        "Monnify reports the payment",
        "PayProof checks it with Monnify's API",
        "Money is held until delivery",
        "Buyer confirms → seller gets paid",
      ].join("\n"),
    },
  },
  oscess: { shipped: { stamp: "LIVE" } },
  "sheyisusu-fashion-hub": {
    // its metrics ("OPay checkout", "Full admin back office"), said without the store's address
    client: { result: "Live, with OPay checkout and a full back office" },
  },
};

const stampFor = (p: Project): Stamp => (p.platforms.some((x) => x.kind === "web" && !/github\.com/.test(x.href)) ? "LIVE" : "SHIPPED");

function contentFor(p: Project): Preset["content"] {
  const cs = p.caseStudy;
  const first = cs.results[0];
  const resultLine = first ? `${first.value} · ${first.label}` : "";
  const base: Preset["content"] = {
    "now-building": { theme: "paper", title: cs.tagline, subtitle: "", body: p.metrics, notes: [{ text: p.annotation ?? "", x: 0.5, y: 0.5 }], stamp: "IN PROGRESS", split: 46 },
    shipped: { theme: "navy", title: p.title, subtitle: cs.tagline, body: [], stamp: stampFor(p), showLinks: true },
    spotlight: { theme: "kraft", title: cs.tagline, subtitle: "", notes: [] },
    // one screenshot: "before" is the pencil sketch it started as
    "before-after": { theme: "paper", title: cs.tagline, subtitle: "", beforeLabel: "the first sketch", afterLabel: "what I built", ...(p.visual.image ? { shotOrder: [p.visual.image] } : {}) },
    behind: {
      theme: "navy",
      title: cs.decisions[0]?.title ?? cs.tagline,
      subtitle: cs.decisions[0]?.body ?? "",
      codeKind: "steps",
      code: cs.decisions.map((d) => d.title).join("\n"),
    },
    client: { theme: "kraft", title: cs.tagline, subtitle: "", body: p.metrics, result: resultLine, clientName: p.title, clientPermission: false, stamp: "CLIENT WORK" },
    carousel: {
      theme: "navy",
      title: p.title,
      subtitle: cs.tagline,
      problem: cs.problem[0] ?? "",
      results: cs.results.slice(0, 3),
      cta: "Read the full case study",
      url: `${site.url}/work/${p.slug}`,
      stamp: "",
    },
  };
  const extra = STUDIO_EXTRAS[p.slug] ?? {};
  for (const id of Object.keys(extra) as TemplateId[]) base[id] = { ...base[id], ...extra[id] };
  return base;
}

/** One preset per project, so a project added in the admin shows up here too. */
export const presetsFrom = (projects: Project[]): Preset[] => projects.map((p) => {
  const shots = [...(p.visual.image ? [{ src: p.visual.image, caption: "" }] : []), ...(p.caseStudy.gallery ?? []).map((g) => ({ src: g.src, caption: g.caption ?? "" }))];
  // the same screenshot can be both the cover and a captioned gallery print: keep one, with its caption
  const caption = (src: string) => shots.find((s) => s.src === src && s.caption)?.caption ?? "";
  const seen = new Set<string>();
  return {
    id: p.slug,
    builtIn: true,
    name: p.title,
    slug: p.slug,
    url: liveUrl(p),
    screenBg: p.visual.palette.bg,
    appStoreUrl: p.appStoreUrl,
    playStoreUrl: p.playStoreUrl,
    frame: (p.visual.kind === "phone" ? "phone" : "browser") as Frame,
    shots: shots.filter((s) => (seen.has(s.src) ? false : (seen.add(s.src), true))).map((s) => ({ ...s, caption: caption(s.src) })),
    content: contentFor(p),
  };
});

/* ───────────────────────── your own presets ───────────────────────── */

const KEY = "post-studio:presets:v1";

/** What's kept for your own presets: the product, not screenshots or words. */
const stored = (p: Preset): ProductFields & { id: string } => ({ id: p.id, name: p.name, slug: p.slug, url: p.url, screenBg: p.screenBg, appStoreUrl: p.appStoreUrl, playStoreUrl: p.playStoreUrl, frame: p.frame });

export function loadUserPresets(): Preset[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Preset[];
    return Array.isArray(raw) ? raw.map((p) => ({ ...p, builtIn: false, shots: [], content: {} })) : [];
  } catch {
    return [];
  }
}

export function saveUserPreset(fields: ProductFields): Preset[] {
  const list = loadUserPresets().filter((p) => p.slug !== fields.slug);
  const preset: Preset = { ...fields, id: `user:${fields.slug}`, builtIn: false, shots: [], content: {} };
  const next = [...list, preset];
  localStorage.setItem(KEY, JSON.stringify(next.map(stored)));
  return next;
}

export function deleteUserPreset(id: string): Preset[] {
  const next = loadUserPresets().filter((p) => p.id !== id);
  localStorage.setItem(KEY, JSON.stringify(next.map(stored)));
  return next;
}

/* ───────────────────────── building a post ───────────────────────── */

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "") || "post";

let nextId = 0;
export const shotId = () => `shot-${Date.now().toString(36)}-${nextId++}`;

/** Reads an image's real size, so frames can keep its shape. */
export function measure(src: string): Promise<{ w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => reject(new Error(`Couldn't read ${src}`));
    img.src = src;
  });
}

export async function makeShot(src: string, caption = ""): Promise<Shot> {
  const { w, h } = await measure(src);
  return { id: shotId(), src, w, h, x: 50, y: 0, zoom: 1, caption };
}

const BLANK_NOTES: Note[] = [
  { text: "", x: 0.3, y: 0.3 },
  { text: "", x: 0.6, y: 0.5 },
  { text: "", x: 0.4, y: 0.7 },
];

/** An empty post for a product: every field present, nothing invented. */
export function emptyPost(fields: ProductFields, template: TemplateId, size: Post["size"]): Post {
  return {
    template,
    size,
    ...fields,
    title: "",
    subtitle: "",
    body: ["", "", ""],
    notes: BLANK_NOTES,
    stamp: "",
    shots: [],
    theme: "paper",
    signature: "both",
    hireMe: true,
    showLinks: true,
    split: 46,
    beforeLabel: "before",
    afterLabel: "after",
    codeKind: "steps",
    code: "",
    clientName: "",
    clientPermission: false,
    result: "",
    problem: "",
    results: [
      { value: "", label: "" },
      { value: "", label: "" },
      { value: "", label: "" },
    ],
    cta: "",
  };
}

/** Pads lists so the form always has its three rows. */
export function normalise(post: Post): Post {
  const pad = <T,>(a: T[], n: number, fill: T) => [...a, ...Array.from({ length: Math.max(0, n - a.length) }, () => fill)].slice(0, n);
  return {
    ...post,
    body: pad(post.body, 3, ""),
    notes: pad(post.notes, 3, { text: "", x: 0.5, y: 0.5 }),
    results: pad(post.results, 3, { value: "", label: "" }),
  };
}
