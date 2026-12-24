/**
 * Project presets. The built-in ones come straight from the portfolio's projects, the same list the
 * live site shows (the admin's projects, or src/data/portfolio.ts when the database can't be reached):
 * name, live address, screen colour, screenshots and the words of each case study. Nothing here is made up; STUDIO_EXTRAS only picks which of those facts each template
 * leads with. Presets you save in the studio live in this browser (localStorage), not in a database.
 */
import { site, type Project } from "@/data/portfolio";
import type { Frame, Note, Post, Shot, Stamp, TemplateId } from "./model";

export type ProductFields = Pick<Post, "name" | "slug" | "url" | "screenBg" | "appStoreUrl" | "playStoreUrl" | "frame" | "entry">;

export type Preset = ProductFields & {
  id: string;
  builtIn: boolean;
  /** Screenshot paths (built-ins only); measured when the preset loads */
  shots: { src: string; caption: string; detail?: string }[];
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
    showcase: { shotOrder: ["/images/work/utme-prepgrid.jpg", "/images/work/utme-prepgrid-subjects.jpg", "/images/work/utme-prepgrid-question.jpg"] },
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
  slipcard: {
    showcase: { shotOrder: ["/images/work/slipcard-home.jpg", "/images/work/slipcard-receipt.jpg", "/images/work/slipcard-share.jpg"] },
    // "How it works" and the solution, as the Slipcard portfolio brief tells them
    carousel: {
      // 27 currencies, 5 themes, no accounts: what's built in, not results
      resultsLabel: "Built in",
      solution: "A professional invoice or receipt in about ten seconds, shared straight into a WhatsApp chat. No sign-up, works offline, and the data stays on the phone.",
      steps: [
        "Set up once: business name, logo and payout details",
        "Tap New receipt or New invoice, pick the customer, add items",
        "Slipcard works out discounts and tax",
        "Share it to WhatsApp as a PDF or image, in one tap",
      ],
    },
  },
  "sheyisusu-fashion-hub": {
    // its metrics ("OPay checkout", "Full admin back office"), said without the store's address
    client: { result: "Live, with OPay checkout and a full back office" },
  },
};

/**
 * Words for a project's screenshots beyond the case study's gallery captions: a caption for the
 * cover screen, and the one line each carousel screen slide says about it (from the project's brief).
 */
const SHOT_TEXT: Record<string, Record<string, { caption?: string; detail?: string }>> = {
  slipcard: {
    "/images/work/slipcard-home.jpg": { caption: "money in, money owed, at a glance", detail: "Collected this month, % paid, unpaid and overdue, for every currency." },
    "/images/work/slipcard-receipt.jpg": { detail: "Client, currency and line items with a quantity stepper, numbered automatically." },
    "/images/work/slipcard-share.jpg": { detail: "One tap shares it as a PDF or image, or saves it to Photos." },
    "/images/work/slipcard-pro-plan.jpg": { detail: "Slipcard Pro: five document themes, your logo, your signature and a Verified mark." },
  },
};

/** Field Notes entry numbers: the order the projects are written up in. A new project gets its own in the studio. */
const ENTRY: Record<string, string> = { "utme-prepgrid": "01", inside: "02", slipcard: "03", payproof: "04" };

/** The line under the name: each project's tagline, said short enough for one line at feed size. */
const SUBHEAD: Record<string, string> = {
  inside: "One campus app for every university.",
  "utme-prepgrid": "CBT exam practice that keeps working offline.",
  slipcard: "Branded receipts, sent on WhatsApp in seconds.",
  payproof: "Payments checked with the bank, not screenshots.",
  oscess: "Crisis and peer support for students.",
};

/** The problem slide's pain points, each the case study's own point said in about 90 characters. */
const PAINS: Record<string, string[]> = {
  inside: ["Students miss academic updates and struggle to find past questions.", "Buying an event ticket or paying a student vendor takes too much effort."],
  "utme-prepgrid": ["Without timed, realistic practice, strong students lose marks to poor timing."],
  slipcard: ["A photo of a handwritten slip doesn't build trust, and it's easy to fake.", "Invoicing apps are built for accountants and desktops, not for a WhatsApp chat."],
  payproof: ["Checking every transfer by hand is slow.", "Buyers have to trust the seller to deliver once they've paid."],
  oscess: ["In a crisis, people need something calm and fast that doesn't make them search."],
};

/** The products the portfolio says are Nexus Core's own ("home of INSIDE! and UTME PrepGrid"). */
const NEXUS_PRODUCTS = ["inside", "utme-prepgrid"];

/**
 * Where a project really is, from its status on the site: the small label ("Coming soon · Slipcard")
 * and the stamp. Nothing is called shipped before it is.
 */
export function statusOf(p: Project): { label: string; stamp: Stamp } {
  const s = (p.status ?? "").toLowerCase();
  const live = p.platforms.some((x) => x.kind === "web" && !/github\.com/.test(x.href));
  if (/coming|release|soon|waitlist/.test(s)) return { label: "Coming soon", stamp: "COMING SOON" };
  if (/beta/.test(s)) return { label: "Public beta", stamp: "PUBLIC BETA" };
  if (/prototype/.test(s)) return { label: "Live prototype", stamp: "LIVE" };
  if (live || /live/.test(s)) return { label: "Live", stamp: "LIVE" };
  if (/github|code|built/.test(s)) return { label: "Built", stamp: "BUILT" };
  return { label: "Shipped", stamp: "SHIPPED" };
}

/**
 * A title that fits the studio's 72 characters. Most taglines already do; the longer ones get a
 * shorter wording of the same line (nothing new is claimed), else they're cut at a natural break.
 */
const SHORT_TAGLINE: Record<string, string> = {
  slipcard: "Branded invoices and receipts, sent on WhatsApp in seconds.",
  payproof: "Escrow for WhatsApp sellers: payments checked with the bank.",
};
export function shortTagline(p: Project, max = 72): string {
  const t = p.caseStudy.tagline;
  if (t.length <= max) return t;
  if (SHORT_TAGLINE[p.slug]) return SHORT_TAGLINE[p.slug];
  const cut = t.slice(0, max);
  const at = Math.max(cut.lastIndexOf(":"), cut.lastIndexOf(","), cut.lastIndexOf(" ·"));
  return at > 24 ? `${cut.slice(0, at)}.` : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function contentFor(p: Project): Preset["content"] {
  const cs = p.caseStudy;
  const first = cs.results[0];
  const resultLine = first ? `${first.value} · ${first.label}` : "";
  const tagline = shortTagline(p);
  const status = statusOf(p);
  const base: Preset["content"] = {
    "now-building": { theme: "paper", title: tagline, subtitle: "", body: p.metrics, notes: [{ text: p.annotation ?? "", x: 0.5, y: 0.5 }], stamp: "IN PROGRESS", split: 46 },
    shipped: { theme: "navy", title: p.title, subtitle: cs.tagline, body: [], stamp: status.stamp, label: status.label, showLinks: true },
    spotlight: { theme: "kraft", title: tagline, subtitle: "", notes: [] },
    // one screenshot: "before" is the pencil sketch it started as
    "before-after": { theme: "paper", title: tagline, subtitle: "", beforeLabel: "the first sketch", afterLabel: "what I built", ...(p.visual.image ? { shotOrder: [p.visual.image] } : {}) },
    behind: {
      theme: "navy",
      title: cs.decisions[0]?.title ?? tagline,
      subtitle: cs.decisions[0]?.body ?? "",
      codeKind: "steps",
      code: cs.decisions.map((d) => d.title).join("\n"),
    },
    client: { theme: "kraft", title: tagline, subtitle: "", body: p.metrics, result: resultLine, clientName: p.title, clientPermission: false, stamp: "CLIENT WORK" },
    carousel: {
      theme: "navy",
      title: p.title,
      subtitle: cs.tagline,
      subhead: SUBHEAD[p.slug] ?? shortTagline(p, 60),
      notes: [{ text: p.annotation ?? "", x: 0.5, y: 0.3 }],
      noteSide: "left",
      beforeLabel: "the first sketch",
      afterLabel: "the final screen",
      status: p.status ?? "",
      problem: cs.problem[0] ?? "",
      pains: PAINS[p.slug] ?? cs.problem.slice(1, 3),
      solution: cs.exploration.intro,
      steps: [],
      features: cs.decisions.slice(0, 4).map((d) => ({ title: d.title, body: d.body })),
      role: p.role,
      team: cs.team,
      tools: cs.tools.join(" · "),
      results: cs.results.slice(0, 3),
      cta: "Read the full case study",
      url: `${site.url}/work/${p.slug}`,
      stamp: "",
    },
    // the signature poster: name, what it is, three screens; the line in the band says who made it
    showcase: {
      theme: "paper",
      title: p.title,
      tag: p.categoryLabel,
      notes: [{ text: p.annotation ?? "", x: 0.5, y: 0.5 }],
      stamp: "",
      credit: NEXUS_PRODUCTS.includes(p.slug) ? `Designed & built by Big NIFS · ${site.company.name}` : "Designed & built by Big NIFS",
    },
  };
  // field notes: the cover screen, its sketch behind it, the project's own note pointing into it
  base["sketch-final"] = {
    theme: "paper",
    title: p.title,
    subhead: SUBHEAD[p.slug] ?? shortTagline(p, 60),
    notes: [{ text: p.annotation ?? "", x: 0.5, y: 0.3 }],
    noteSide: "left",
    stamp: "",
    ...(p.visual.image ? { shotOrder: [p.visual.image] } : {}),
  };
  base.showcase = { ...base.showcase, subhead: "" };
  // six screens: every screenshot the project has, frameless like a design board (web projects keep the browser)
  base.board = { ...base.showcase, ...(p.visual.kind === "phone" ? { frame: "none" as Frame } : {}) };
  const extra = STUDIO_EXTRAS[p.slug] ?? {};
  for (const id of Object.keys(extra) as TemplateId[]) base[id] = { ...base[id], ...extra[id] };
  return base;
}

/** One preset per project, so a project added in the admin shows up here too. */
export const presetsFrom = (projects: Project[]): Preset[] => projects.map((p) => {
  const shots = [...(p.visual.image ? [{ src: p.visual.image, caption: "" }] : []), ...(p.caseStudy.gallery ?? []).map((g) => ({ src: g.src, caption: g.caption ?? "" }))];
  // the same screenshot can be both the cover and a captioned gallery print: keep one, with its caption
  const text = SHOT_TEXT[p.slug] ?? {};
  const caption = (src: string) => shots.find((s) => s.src === src && s.caption)?.caption || text[src]?.caption || "";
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
    entry: ENTRY[p.slug] ?? "",
    shots: shots.filter((s) => (seen.has(s.src) ? false : (seen.add(s.src), true))).map((s) => ({ ...s, caption: caption(s.src), detail: text[s.src]?.detail ?? "" })),
    content: contentFor(p),
  };
});

/* ───────────────────────── your own presets ───────────────────────── */

const KEY = "post-studio:presets:v1";

/** What's kept for your own presets: the product, not screenshots or words. */
const stored = (p: Preset): ProductFields & { id: string } => ({ id: p.id, name: p.name, slug: p.slug, url: p.url, screenBg: p.screenBg, appStoreUrl: p.appStoreUrl, playStoreUrl: p.playStoreUrl, frame: p.frame, entry: p.entry ?? "" });

export function loadUserPresets(): Preset[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Preset[];
    return Array.isArray(raw) ? raw.map((p) => ({ ...p, entry: p.entry ?? "", builtIn: false, shots: [], content: {} })) : [];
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

export async function makeShot(src: string, caption = "", detail = ""): Promise<Shot> {
  const { w, h } = await measure(src);
  return { id: shotId(), src, w, h, x: 50, y: 0, zoom: 1, caption, detail };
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
    network: "instagram",
    link: "site",
    hireMe: false,
    showLinks: true,
    split: 46,
    beforeLabel: "before",
    afterLabel: "after",
    codeKind: "steps",
    code: "",
    clientName: "",
    clientPermission: false,
    result: "",
    tag: "",
    credit: "",
    label: "Shipped",
    subhead: "",
    noteSide: "left",
    length: "full",
    slideOrder: [],
    resultsLabel: "Result",
    watermark: true,
    status: "",
    problem: "",
    pains: ["", ""],
    solution: "",
    steps: ["", "", "", ""],
    features: Array.from({ length: 4 }, () => ({ title: "", body: "" })),
    role: "",
    team: "",
    tools: "",
    hiddenSlides: [],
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
    pains: pad(post.pains ?? [], 2, ""),
    steps: pad(post.steps ?? [], 4, ""),
    features: pad(post.features ?? [], 4, { title: "", body: "" }),
    hiddenSlides: post.hiddenSlides ?? [],
    tag: post.tag ?? "",
    label: post.label ?? "Shipped",
    entry: post.entry ?? "",
    subhead: post.subhead ?? "",
    noteSide: post.noteSide ?? "left",
    length: post.length ?? "full",
    slideOrder: post.slideOrder ?? [],
    resultsLabel: post.resultsLabel ?? "Result",
    watermark: post.watermark ?? true,
    credit: post.credit ?? "",
    network: post.network ?? "instagram",
    link: post.link ?? "site",
  };
}
