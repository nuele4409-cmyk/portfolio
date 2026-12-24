/**
 * The post studio's data model: sizes, templates, and what a post is made of.
 * Every template reads the same `Post`; each one only uses the fields it needs.
 */

export type SizeId = "landscape" | "square" | "portrait" | "story";

export type Size = {
  id: SizeId;
  label: string;
  w: number;
  h: number;
  /**
   * Type scale for this canvas. All sizes are seen at about the same width in a phone feed (~375px),
   * so a 1600px-wide canvas needs everything 1.48× bigger than a 1080px one to read the same.
   */
  k: number;
  /** Space kept clear of the edges, where apps crop or lay their own buttons over the post. */
  safe: { top: number; right: number; bottom: number; left: number };
  /** "row": words beside the picture; "stack": words above it. */
  flow: "row" | "stack";
};

export const SIZES: Record<SizeId, Size> = {
  landscape: { id: "landscape", label: "X / LinkedIn", w: 1600, h: 900, k: 1.48, safe: { top: 70, right: 88, bottom: 60, left: 104 }, flow: "row" },
  square: { id: "square", label: "Square", w: 1080, h: 1080, k: 1, safe: { top: 72, right: 72, bottom: 56, left: 92 }, flow: "stack" },
  // Instagram's profile grid shows the middle 3:4 of a 4:5 post: keep 40px+ clear at each side
  portrait: { id: "portrait", label: "Instagram portrait", w: 1080, h: 1350, k: 1, safe: { top: 84, right: 80, bottom: 64, left: 96 }, flow: "stack" },
  // Stories and Status cover the top ~250px (progress bar, name) and bottom ~340px (reply box)
  story: { id: "story", label: "Story / Status", w: 1080, h: 1920, k: 1, safe: { top: 250, right: 80, bottom: 300, left: 96 }, flow: "stack" },
};

export const SIZE_ORDER: SizeId[] = ["landscape", "square", "portrait", "story"];

export type TemplateId = "now-building" | "shipped" | "spotlight" | "before-after" | "behind" | "client" | "carousel" | "showcase" | "board" | "sketch-final";

export const TEMPLATES: { id: TemplateId; label: string; hint: string }[] = [
  { id: "now-building", label: "Now building", hint: "Work in progress: half sketch, half real" },
  { id: "shipped", label: "Shipped", hint: "A launch: big device, one-line problem" },
  { id: "spotlight", label: "Feature spotlight", hint: "One screen, 2–3 notes pointing at details" },
  { id: "before-after", label: "Before / after", hint: "Two screens, labelled by hand" },
  { id: "behind", label: "Behind the build", hint: "Code or a how-it-works note, screenshot pinned" },
  { id: "client", label: "Client project", hint: "What I built for a client, and the result" },
  { id: "sketch-final", label: "Sketch + final", hint: "Field notes: one big screen with its taped pencil sketch behind it, the name, a line, and one note with an arrow" },
  { id: "board", label: "Showcase · 6 screens", hint: "A clean board: up to six whole screens of one app, big, in a grid" },
  { id: "showcase", label: "Showcase", hint: "Signature poster: what it is, the name, three big real screens, and your notebook cover along the bottom" },
  { id: "carousel", label: "Carousel", hint: "The whole story: cover, problem, how it works, one big screen per slide, features, who built it, results, link" },
];

export const STAMPS = ["IN PROGRESS", "COMING SOON", "PUBLIC BETA", "LIVE", "BUILT", "SHIPPED", "CLIENT WORK"] as const;
export type Stamp = (typeof STAMPS)[number] | "";

export type Frame = "phone" | "browser" | "none";

/**
 * The ground the post is made on, all from the portfolio: the cream exercise book (with a kraft mat
 * behind the screens, like the project spreads), the navy book-cloth of the notebook-cover intro
 * (gold stitching and highlights), or cool kraft card-stock with the graph grid.
 */
export type Theme = "paper" | "navy" | "kraft";
/** Your handle on each network: the signature shows the one the post is going to. */
export type Network = "instagram" | "x";
export const HANDLES: Record<Network, string> = { instagram: "@_big_nifs_", x: "@big_nifs" };

export const THEMES: { id: Theme; label: string }[] = [
  { id: "paper", label: "Notebook" },
  { id: "navy", label: "Navy cover" },
  { id: "kraft", label: "Kraft card" },
];

/** An uploaded or built-in screenshot. x/y (0–100) choose which part shows when it's cropped; zoom ≥ 1. */
export type Shot = {
  id: string;
  src: string;
  w: number;
  h: number;
  x: number;
  y: number;
  zoom: number;
  caption: string;
  /** Carousel: one line under the caption saying what this screen does */
  detail?: string;
};

/** A handwritten note. x/y (0–1) is the point on the first screenshot its arrow points at (spotlight). */
export type Note = { text: string; x: number; y: number };

export type Result = { value: string; label: string };

export type Feature = { title: string; body: string };

export type Post = {
  template: TemplateId;
  size: SizeId;
  /** The product: from a preset */
  name: string;
  slug: string;
  url: string;
  /** Background behind screenshots inside a frame (the product's own screen colour) */
  screenBg: string;
  /** Field Notes entry number for this project ("03"), on Sketch + final and the carousel cover */
  entry: string;
  appStoreUrl: string;
  playStoreUrl: string;

  title: string;
  subtitle: string;
  /** Short proof lines, drawn with the highlighter (up to 3) */
  body: string[];
  notes: Note[];
  stamp: Stamp;
  frame: Frame;
  theme: Theme;
  shots: Shot[];
  /** Signature: handle and URL, or one of them */
  signature: "both" | "handle" | "url";
  /** Which account the handle is: Instagram (@_big_nifs_) or X (@big_nifs) */
  network: Network;
  /** The address in the signature: the site, or this project's page on it */
  link: "site" | "project";
  /** A "Hire me" button at the right of the signature row (off unless switched on) */
  hireMe: boolean;
  /** Shipped: show the store badges / product URL */
  showLinks: boolean;

  /** Now building: how much of the screen is still a sketch (0–100) */
  split: number;
  beforeLabel: string;
  afterLabel: string;
  /** Behind the build */
  codeKind: "code" | "steps";
  code: string;
  /** Client project */
  clientName: string;
  clientPermission: boolean;
  result: string;
  /** A short line under the name (Sketch + final, Showcase, the carousel cover) */
  subhead: string;
  /** Sketch + final: which side the handwritten note sits on (the sketch peeks out the other side) */
  noteSide: "left" | "right";
  /** Shipped: the word before the name in the small label above the title ("Coming soon · Slipcard") */
  label: string;
  /** Showcase: the category above the name ("Mobile app") and the line on the cover at the bottom */
  tag: string;
  credit: string;
  /** Carousel */
  /** Short status under the cover title, e.g. "Coming soon to iPhone & Android" */
  status: string;
  problem: string;
  /** Up to two more lines on the problem page */
  pains: string[];
  /** How it works: what the product does, then up to four steps */
  solution: string;
  steps: string[];
  /** Key features, up to four */
  features: Feature[];
  /** Who built it: role, team and the stack */
  role: string;
  team: string;
  tools: string;
  results: Result[];
  cta: string;
  /** Carousel slides switched off (by slide id) */
  hiddenSlides: string[];
  /** Carousel: the full story, or the short one (cover, problem, sketch to final, two screens, call to action) */
  length: "full" | "short";
  /** Carousel: your order of the slides (by slide id); slides not listed keep their place in the story */
  slideOrder: string[];
  /** Carousel: the label above each result ("RESULT", or "BUILT IN" for features) */
  resultsLabel: string;
  /** Showcase: BIG NIFS pressed into the cover along the bottom */
  watermark: boolean;
};

export const MAX = { title: 72, subtitle: 120, body: 40, note: 32, code: 420, problem: 260, result: 70, cta: 60, status: 48, pain: 100, solution: 420, step: 90, featureTitle: 40, featureBody: 150, role: 70, team: 60, tools: 240, detail: 120, tag: 28, credit: 80, label: 24, subhead: 60, entry: 6, resultsLabel: 18 } as const;

/** Fields longer than the studio allows (a preset can load one; the form won't let you type past it). */
export function overLimit(post: Post, slides?: string[]): string[] {
  // a carousel: only the slides that export (kinds), when known
  const has = (kind: string) => !slides || slides.includes(kind);
  const out: string[] = [];
  const check = (label: string, value: string | undefined, max: number) => {
    if (value && value.length > max) out.push(`${label} (${value.length}/${max})`);
  };
  check("Title", post.title, MAX.title);
  check("Subtitle", post.subtitle, MAX.subtitle);
  post.body.forEach((b, i) => check(`Proof line ${i + 1}`, b, MAX.body));
  post.notes.forEach((n, i) => check(`Handwritten note ${i + 1}`, n.text, MAX.note));
  if (post.template === "before-after" || has("sketch")) {
    check("Before label", post.beforeLabel, MAX.note);
    check("After label", post.afterLabel, MAX.note);
  }
  check("Code / steps", post.code, MAX.code);
  check("Result line", post.result, MAX.result);
  check("Category", post.tag, MAX.tag);
  check("Label", post.label, MAX.label);
  check("Subhead", post.subhead, MAX.subhead);
  check("Entry number", post.entry, MAX.entry);
  check("Line on the cover", post.credit, MAX.credit);
  if (post.template === "carousel") {
    if (has("cover") || has("cta")) check("Status", post.status, MAX.status);
    if (has("problem")) {
      check("The problem", post.problem, MAX.problem);
      post.pains.forEach((p, i) => check(`Pain point ${i + 1}`, p, MAX.pain));
    }
    if (has("how")) {
      check("What it does", post.solution, MAX.solution);
      post.steps.forEach((p, i) => check(`Step ${i + 1}`, p, MAX.step));
    }
    if (has("features"))
      post.features.forEach((f, i) => {
        check(`Feature ${i + 1}`, f.title, MAX.featureTitle);
        check(`Feature ${i + 1} line`, f.body, MAX.featureBody);
      });
    if (has("built")) {
      check("My role", post.role, MAX.role);
      check("Team", post.team, MAX.team);
      check("Built with", post.tools, MAX.tools);
    }
    if (has("cta")) check("Call to action", post.cta, MAX.cta);
    if (has("results")) check("Results label", post.resultsLabel, MAX.resultsLabel);
    if (has("screen")) post.shots.forEach((sh, i) => check(`Screen ${i + 1} line`, sh.detail, MAX.detail));
  }
  return out;
}
