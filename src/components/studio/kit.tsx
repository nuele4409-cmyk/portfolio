"use client";

/**
 * The brand kit for posts: every piece is the portfolio's own (tokens from tailwind.config.ts,
 * classes from globals.css, components from components/ui and components/mockups), sized for a
 * fixed canvas instead of a web page. Templates only arrange these.
 */
import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { site } from "@/data/portfolio";
import { Logo } from "@/components/ui/Logo";
import { RubberStamp } from "@/components/ui/RubberStamp";
import { ARROWS } from "@/components/ui/Annotation";
import { HandCheck } from "@/components/ui/HandCheck";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Globe } from "@/components/ui/icons";
import { BrowserFrame, PhoneFrame } from "@/components/mockups/Frames";
import { BrowserWireframe, PhoneWireframe } from "@/components/mockups/Screens";
import { isDarkHex } from "@/components/mockups/ProjectVisual";
import { cn } from "@/lib/utils";
import { tornEdge } from "@/lib/torn";
import { screenRect, type Rect } from "./geometry";
import { HANDLES, type Frame, type Post, type Shot, type Size, type Theme } from "./model";

/* ───────────────────────── size context ───────────────────────── */

const SizeCtx = createContext<Size | null>(null);
export const SizeProvider = SizeCtx.Provider;
export function useSize() {
  const s = useContext(SizeCtx);
  if (!s) throw new Error("useSize outside a post canvas");
  return s;
}

/* ───────────────────────── colour ───────────────────────── */

const ThemeCtx = createContext<Theme>("paper");
export const ThemeProvider = ThemeCtx.Provider;
export const useTheme = () => useContext(ThemeCtx);
/** On the navy cover, words go cream, notes and highlights go highlighter-gold. */
export const useDark = () => useContext(ThemeCtx) === "navy";

/** The intro cover's cloth (globals.css .intro-front), in the accent blues. */
const NAVY = "radial-gradient(130% 100% at 48% 38%, #2A4BA8 0%, var(--accent) 46%, #13255C 100%)";

/** Height kept free at the bottom for the signature. */
export const sigReserve = (s: Size) => Math.round(96 * s.k);

/** The area templates lay out in: inside the safe area, above the signature. */
export function contentBox(s: Size): Rect {
  const x = s.safe.left;
  const y = s.safe.top;
  return { x, y, w: s.w - s.safe.left - s.safe.right, h: s.h - s.safe.top - s.safe.bottom - sigReserve(s) };
}

/* ───────────────────────── text ───────────────────────── */

/** `*words*` → highlighter mark, as on the site's headlines. */
export function rich(text: string, dark = false) {
  return text.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
      <span key={i} className={dark ? "text-gold" : "highlight-mark"}>
        {part.slice(1, -1)}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * Display headline that shrinks (from `max` down to `min` px) until it fits in `lines` lines,
 * so a long title never runs off the canvas. Measured on layout sizes, so the preview's scale
 * doesn't change the result.
 */
export function FitTitle({ text, max, min, lines, className, style, sub = false }: { text: string; max: number; min: number; lines: number; className?: string; style?: CSSProperties; /** A line of plain text (a subhead) sized the same way */ sub?: boolean }) {
  const dark = useDark();
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  const [size, setSize] = useState(max);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const fits = (px: number) => {
        el.style.fontSize = `${px}px`;
        const lh = parseFloat(getComputedStyle(el).lineHeight) || px * 1.06;
        // glyphs can reach past a tight line-height by a few px: allow that, not a whole extra line
        return el.scrollHeight <= lh * lines + Math.max(2, px * 0.3) && el.scrollWidth <= el.clientWidth + 1;
      };
      // `min` is the floor we design to; past it (a very long title) keep going to 70% rather than overflow
      const floor = min * 0.7;
      let best = floor;
      if (fits(max)) best = max;
      else {
        let lo = floor;
        let hi = max;
        while (hi - lo > 0.5) {
          const mid = (lo + hi) / 2;
          if (fits(mid)) lo = best = mid;
          else hi = mid;
        }
      }
      best = Math.floor(best);
      // still not fitting even at the smallest size: the export warns about it (a size a little under
      // the design floor that shows every word is fine, not a warning)
      const over = !fits(best);
      el.style.fontSize = `${best}px`;
      if (over) el.dataset.overfit = "";
      else delete el.dataset.overfit;
      setSize(best);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [text, max, min, lines]);
  if (sub)
    return (
      <p
        ref={ref}
        className={cn("font-sans font-semibold", dark ? "text-[#F1F4FA]/85" : "text-ink-graphite", className)}
        style={{ fontSize: size, lineHeight: 1.28, overflowWrap: "anywhere", ...style }}
      >
        {rich(text, dark)}
      </p>
    );
  return (
    <h1
      ref={ref}
      className={cn("display-soft font-display font-semibold", dark ? "text-paper-card" : "text-ink", className)}
      style={{ fontSize: size, lineHeight: 1.06, letterSpacing: "-0.015em", overflowWrap: "anywhere", ...style }}
    >
      {rich(text, dark)}
    </h1>
  );
}

/** Small notebook label above a title: kind of post · product. */
export function Kicker({ children, className, tone: forced }: { children: ReactNode; className?: string; tone?: "ink" | "light" }) {
  const dark = useDark();
  const tone = forced ?? (dark ? "light" : "ink");
  const { k: k0, id } = useSize();
  // landscape is read smaller in the feed, but a label this wide would wrap in its narrow column
  const k = id === "landscape" ? k0 * 0.84 : k0;
  return (
    <p
      className={cn("flex items-center font-sans font-bold uppercase", tone === "light" ? "text-gold" : "text-accent", className)}
      style={{ fontSize: 23 * k, letterSpacing: "0.14em", gap: 14 * k }}
    >
      <span className="shrink-0 rounded-full bg-current" style={{ width: 11 * k, height: 11 * k }} />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

export function Sub({ children, className, size = 33 }: { children: ReactNode; className?: string; size?: number }) {
  const { k } = useSize();
  const dark = useDark();
  const tone = dark ? "light" : "ink";
  return (
    <p className={cn("font-sans font-semibold", tone === "light" ? "text-[#F1F4FA]/85" : "text-ink-graphite", className)} style={{ fontSize: size * k, lineHeight: 1.36 }}>
      {rich(children as string, dark)}
    </p>
  );
}

/** Up to three short proof lines, each ticked in pencil like the services checklist. */
export function BodyLines({ lines, className, size = 31 }: { lines: string[]; className?: string; size?: number }) {
  const { k } = useSize();
  const dark = useDark();
  const items = lines.map((l) => l.trim()).filter(Boolean).slice(0, 3);
  if (!items.length) return null;
  return (
    <ul className={cn("flex flex-col", className)} style={{ gap: 14 * k }}>
      {items.map((l, i) => (
        <li key={i} className={cn("flex items-start font-sans font-bold", dark ? "text-paper-card" : "text-ink")} style={{ fontSize: size * k, lineHeight: 1.3, gap: 14 * k }}>
          <HandCheck index={i} className="shrink-0" box={dark ? "#F1F4FA" : undefined} tick={dark ? "#FFD233" : undefined} style={{ width: size * 1.15 * k, height: size * 1.1 * k, marginTop: 1 * k }} />
          <span>{rich(l, dark)}</span>
        </li>
      ))}
    </ul>
  );
}

/* ───────────────────────── handwriting ───────────────────────── */

/** Handwritten note in red margin pen (crimson is kept for notes and stamps only). */
export function HandNote({ text, size = 44, rotate = -5, className, style, align = "left" }: { text: string; size?: number; rotate?: number; className?: string; style?: CSSProperties; align?: "left" | "right" | "center" }) {
  const { k } = useSize();
  const dark = useDark();
  return (
    <span
      className={cn("block font-hand font-semibold", dark ? "text-gold" : "text-crimson", className)}
      style={{ fontSize: size * k, lineHeight: 0.98, rotate: `${rotate}deg`, textAlign: align, ...style }}
    >
      {text}
    </span>
  );
}

/** A note with one of the site's fixed hand-drawn arrows (Annotation's shapes). */
export function NoteArrow({ text, arrow, className, style, size = 44, rotate = -5 }: { text: string; arrow: keyof typeof ARROWS; className?: string; style?: CSSProperties; size?: number; rotate?: number }) {
  const { k } = useSize();
  const p = ARROWS[arrow];
  const horizontal = arrow === "left" || arrow === "right";
  const dark = useDark();
  if (!text.trim()) return null;
  return (
    <div aria-hidden className={cn("pointer-events-none absolute flex", dark ? "text-gold" : "text-crimson", horizontal ? "items-center" : "flex-col", arrow === "left" && "flex-row-reverse", arrow === "down-left" && "items-start", arrow === "down-right" && "items-end", className)} style={{ gap: 6 * k, ...style }}>
      <HandNote text={text} size={size} rotate={rotate} align={arrow === "down-right" ? "right" : "left"} />
      <svg viewBox={p.box} fill="none" style={horizontal ? { width: 128 * k, height: 58 * k } : { width: 126 * k, height: 98 * k }} className="shrink-0">
        <path d={p.d} stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" />
        <path d={p.head} stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/**
 * Free hand-drawn arrow from a note to a detail, ending in a pencil ring around it (spotlight).
 * Drawn on an overlay the size of its box (w × h), in that box's coordinates.
 */
export function HandArrow({ from, to, w, h, bend = 0.22, ring = 30 }: { from: { x: number; y: number }; to: { x: number; y: number }; w: number; h: number; bend?: number; ring?: number }) {
  const { k } = useSize();
  const dark = useDark();
  const halo = dark ? "#13255C" : "#FFFEFC";
  const r = ring * k;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  // stop at the ring
  const end = { x: to.x - (dx / len) * (r + 6 * k), y: to.y - (dy / len) * (r + 6 * k) };
  const c = { x: (from.x + end.x) / 2 - dy * bend, y: (from.y + end.y) / 2 + dx * bend };
  // arrowhead along the curve's last tangent
  const tx = end.x - c.x;
  const ty = end.y - c.y;
  const tl = Math.hypot(tx, ty) || 1;
  const ux = tx / tl;
  const uy = ty / tl;
  const hl = 20 * k;
  const head = (a: number) => {
    const cs = Math.cos(a);
    const sn = Math.sin(a);
    return `${(end.x - hl * (ux * cs - uy * sn)).toFixed(1)} ${(end.y - hl * (uy * cs + ux * sn)).toFixed(1)}`;
  };
  const sw = 3.4 * k;
  // a ring that doesn't quite close, like a pen circling something
  const ringPath = `M ${to.x + r} ${to.y - r * 0.12} C ${to.x + r * 1.05} ${to.y + r * 0.9}, ${to.x - r * 1.1} ${to.y + r * 1.05}, ${to.x - r} ${to.y} C ${to.x - r * 0.95} ${to.y - r * 1.05}, ${to.x + r * 0.7} ${to.y - r * 1.12}, ${to.x + r * 1.08} ${to.y - r * 0.32}`;
  return (
    <svg aria-hidden className={cn("pointer-events-none absolute left-0 top-0 z-20 overflow-visible", dark ? "text-gold" : "text-crimson")} width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
      <path d={ringPath} stroke={halo} strokeOpacity={0.9} strokeWidth={sw + 5 * k} strokeLinecap="round" />
      <path d={ringPath} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" />
      <path d={`M ${from.x} ${from.y} Q ${c.x} ${c.y} ${end.x} ${end.y}`} stroke={halo} strokeOpacity={0.9} strokeWidth={sw + 5 * k} strokeLinecap="round" />
      <path d={`M ${from.x} ${from.y} Q ${c.x} ${c.y} ${end.x} ${end.y}`} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" />
      <path d={`M ${head(0.5)} L ${end.x} ${end.y} L ${head(-0.5)}`} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ───────────────────────── paper ───────────────────────── */

/**
 * Paper grain drawn as an inline SVG filter (the same noise as the site's --grain), because a
 * data-URL background with its own filter doesn't survive the PNG export.
 */
export function Grain({ opacity = 0.035, tone = "dark" }: { opacity?: number; tone?: "dark" | "light" }) {
  const id = `grain${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const v = tone === "light" ? 1 : 0;
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 0 }}>
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency={tone === "light" ? 0.9 : 0.85} numOctaves={3} stitchTiles="stitch" />
        <feColorMatrix values={`0 0 0 0 ${v}  0 0 0 0 ${v}  0 0 0 0 ${v}  0 0 0 ${tone === "light" ? 1.1 : 1} ${tone === "light" ? -0.35 : 0}`} />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} opacity={opacity} />
    </svg>
  );
}

/** The cream exercise-book page every post is written on: ruled lines, red margin, grain. */
export function PostCanvas({ children, className, nodeRef }: { children: ReactNode; className?: string; nodeRef?: React.Ref<HTMLDivElement> }) {
  const s = useSize();
  const theme = useTheme();
  const k = s.k;
  const gap = Math.round(46 * k);
  const margin = s.safe.left - 30 * k;
  if (theme === "navy")
    return (
      <div ref={nodeRef} className={cn("relative isolate overflow-hidden text-paper-card", className)} style={{ width: s.w, height: s.h, background: NAVY }}>
        {/* cloth spine down the left, stitched in gold, and a stitched frame, as on the intro cover */}
        <span aria-hidden className="absolute inset-y-0 left-0" style={{ width: margin - 8 * k, background: "linear-gradient(90deg, #102050, #16296A)" }} />
        <span aria-hidden className="absolute inset-y-0" style={{ left: margin, borderLeft: `${2 * k}px dashed rgba(255, 210, 51, 0.4)` }} />
        <span aria-hidden className="absolute" style={{ inset: 26 * k, left: margin + 22 * k, border: `${2 * k}px dashed rgba(255, 210, 51, 0.28)`, borderRadius: 18 * k }} />
        <Grain tone="light" opacity={0.3} />
        {children}
      </div>
    );
  if (theme === "kraft")
    return (
      <div
        ref={nodeRef}
        className={cn("relative isolate overflow-hidden bg-paper-kraft text-ink", className)}
        style={{
          width: s.w,
          height: s.h,
          // the site's graph-grid, scaled to the canvas
          backgroundImage: "linear-gradient(rgba(24,24,27,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(24,24,27,0.05) 1px, transparent 1px)",
          backgroundSize: `${Math.round(36 * k)}px ${Math.round(36 * k)}px`,
        }}
      >
        <Grain opacity={0.07} />
        {children}
      </div>
    );
  return (
    <div
      ref={nodeRef}
      className={cn("relative isolate overflow-hidden bg-paper text-ink", className)}
      style={{
        width: s.w,
        height: s.h,
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${gap - 1}px, var(--rule) ${gap - 1}px, var(--rule) ${gap}px)`,
        backgroundPosition: `0 ${Math.round(s.safe.top * 0.4)}px`,
      }}
    >
      <span aria-hidden className="absolute inset-y-0 bg-margin" style={{ left: margin, width: 2 * k }} />
      <Grain opacity={0.05} />
      {children}
    </div>
  );
}

/** Kraft card-stock mat with the graph grid, laid behind the screens (the project spreads' mat). */
export function Mat({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const { k } = useSize();
  return (
    <div
      className={cn("relative isolate overflow-hidden bg-paper-kraft", className)}
      style={{
        borderRadius: 22 * k,
        backgroundImage: "linear-gradient(rgba(24,24,27,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(24,24,27,0.05) 1px, transparent 1px)",
        backgroundSize: `${Math.round(32 * k)}px ${Math.round(32 * k)}px`,
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), 0 1px 2px rgba(27,35,51,0.08)",
        ...style,
      }}
    >
      <Grain opacity={0.06} />
      {children}
    </div>
  );
}

/** Dark book-cloth board with a torn edge (the "margin notes" section's board). */
export function ClothBoard({ children, className, style, seed = 11 }: { children?: ReactNode; className?: string; style?: CSSProperties; seed?: number }) {
  return (
    <div className={cn("absolute [filter:drop-shadow(0_22px_24px_rgba(27,35,51,0.32))]", className)} style={style}>
      <div className="cloth relative h-full w-full before:hidden after:hidden" style={{ backgroundColor: "#1A2132", clipPath: tornEdge(72, 13, seed) }}>
        <Grain tone="light" opacity={0.42} />
        <div className="relative h-full w-full">{children}</div>
      </div>
    </div>
  );
}

/** Ruled notebook page (index-card stock) with its red margin line. */
export function NotebookPage({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const { k } = useSize();
  const gap = Math.round(44 * k);
  return (
    <div
      className={cn("relative overflow-hidden rounded-[6px] bg-paper-card shadow-lift", className)}
      style={{
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${gap - 1}px, var(--rule) ${gap - 1}px, var(--rule) ${gap}px)`,
        backgroundPosition: `0 ${gap * 1.5}px`,
        ...style,
      }}
    >
      <span aria-hidden className="absolute inset-y-0 bg-margin" style={{ left: 56 * k, width: 2 * k }} />
      {children}
    </div>
  );
}

/** "Admit one" ticket stub from the margin-notes board, for a result. */
export function Ticket({ value, label, className, style, tag = "Result" }: { value?: string; label: string; className?: string; style?: CSSProperties; /** The word down the stub */ tag?: string }) {
  const { k, id } = useSize();
  return (
    <div className={cn("relative flex overflow-hidden bg-[#F6F8FC] text-ink shadow-[0_14px_22px_-12px_rgba(27,35,51,0.55)]", className)} style={{ borderRadius: 12 * k, ...style }}>
      <div className="flex shrink-0 items-center justify-center border-r-2 border-dashed border-[#1A2132]/25 bg-gold" style={{ width: 62 * k }}>
        <span className="rotate-180 font-sans font-bold uppercase text-accent-ink [writing-mode:vertical-rl]" style={{ fontSize: 14 * k, letterSpacing: "0.3em", whiteSpace: "nowrap" }}>
          {tag.trim() || "Result"}
        </span>
      </div>
      <div className="min-w-0 flex-1" style={{ padding: `${18 * k}px ${24 * k}px ${20 * k}px` }}>
        {value ? (
          <>
            <FitTitle text={value} max={66 * k} min={40 * k} lines={1} className="!text-accent" style={{ lineHeight: 1 }} />
            <p className="font-sans font-bold text-ink-graphite" style={{ fontSize: 24 * k, lineHeight: 1.3, marginTop: 10 * k }}>
              {label}
            </p>
          </>
        ) : (
          // a single result line
          <p className="display-soft font-display font-semibold text-accent" style={{ fontSize: (id === "landscape" ? 30 : 38) * k, lineHeight: 1.18 }}>
            {rich(label)}
          </p>
        )}
      </div>
    </div>
  );
}

/** Red rubber stamp (the services badge), sized for the canvas. */
export function Stamp({ text, size = 230, className, style, rotate = -8 }: { text: string; size?: number; className?: string; style?: CSSProperties; rotate?: number }) {
  const { k } = useSize();
  if (!text) return null;
  return <RubberStamp text={text} className={cn("absolute z-20", className)} style={{ width: size * k, height: size * k, rotate: `${rotate}deg`, ...style }} />;
}

/** "──── p. 01 ─" page number, as between the site's sections. */
export function PageMarker({ n, className, style }: { n: number; className?: string; style?: CSSProperties }) {
  const { k } = useSize();
  const dark = useDark();
  const line = dark ? "bg-gold/40" : "bg-rule-strong";
  return (
    <div aria-hidden className={cn("flex items-center", className)} style={{ gap: 16 * k, ...style }}>
      <span className={cn("flex-1", line)} style={{ height: 2 * k }} />
      <span className={cn("font-hand font-semibold", dark ? "text-gold" : "text-ink-muted")} style={{ fontSize: 40 * k, lineHeight: 1 }}>
        p. {String(n).padStart(2, "0")}
      </span>
      <span className={line} style={{ height: 2 * k, width: 34 * k }} />
    </div>
  );
}

export type SignaturePost = Pick<Post, "signature" | "hireMe" | "network" | "link" | "slug">;

/** What the signature says after the name: the handle for the post's network, and/or the address. */
export function signatureParts(post: SignaturePost) {
  const handle = HANDLES[post.network ?? "instagram"];
  const host = site.url.replace(/^https?:\/\//, "");
  const address = post.link === "project" && post.slug ? `${host}/work/${post.slug}` : host;
  return post.signature === "handle" ? [handle] : post.signature === "url" ? [address] : [handle, address];
}

/**
 * The signature on every post: the brush-stroke name, then handle and/or address, and (on by
 * when switched on) a "Hire me" button at the far right, cut like the site's primary button.
 */
export function Signature({ post }: { post: SignaturePost }) {
  const s = useSize();
  const k = s.k;
  const dark = useDark();
  const parts = signatureParts(post);
  // big enough to read at feed size (~375px wide): ~10px for the name and the handle
  const scale = 1.7 * k;
  const hire = post.hireMe !== false;
  // on the narrower sizes the handle and address stack, so the row has room for the button
  const stacked = hire && s.id !== "landscape" && parts.length > 1;
  return (
    <div className="absolute z-30 flex items-center justify-between" style={{ left: s.safe.left, right: s.safe.right, bottom: s.safe.bottom, height: 64 * k }}>
      <div className="flex min-w-0 items-center" style={{ gap: 20 * k }}>
        {/* the logo is drawn at its site size; scaled as a whole so its stroke stays true */}
        <span className="relative block shrink-0" style={{ width: 150 * scale, height: 42 * scale }}>
          <Logo tone={dark ? "gold" : "blue"} className="absolute left-0 top-0 origin-top-left" style={{ scale: String(scale) }} />
        </span>
        <span className={cn("flex font-sans font-bold", stacked ? "flex-col" : "", dark ? "text-[#F1F4FA]/85" : "text-ink-muted")} style={{ fontSize: (stacked ? 25 : 28) * k, lineHeight: 1.15, letterSpacing: "0.02em" }}>
          {stacked ? parts.map((p) => <span key={p}>{p}</span>) : parts.join("  ·  ")}
        </span>
      </div>
      {hire && (
        <span
          className={cn("flex shrink-0 items-center font-display font-semibold display-soft", dark ? "bg-gold text-accent-ink" : "bg-accent text-paper-card")}
          style={{
            height: 62 * k,
            paddingInline: 26 * k,
            fontSize: 28 * k,
            borderRadius: 16 * k,
            gap: 10 * k,
            boxShadow: `0 ${4 * k}px 0 ${dark ? "#D6A90F" : "#14275E"}`,
          }}
        >
          Hire me <span aria-hidden>→</span>
        </span>
      )}
    </div>
  );
}

/* ───────────────────────── checks before export ───────────────────────── */

/**
 * Text on a drawn post that won't show whole: a headline or text box squeezed below its smallest
 * size, a one-line label cut with "…", or words running off the post. Returns the start of each.
 */
export function findClipped(root: HTMLElement): string[] {
  const out = new Set<string>();
  const say = (el: Element) => {
    const t = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (t) out.add(t.length > 40 ? `${t.slice(0, 38)}…` : t);
  };
  root.querySelectorAll("[data-overfit]").forEach(say);
  root.querySelectorAll<HTMLElement>(".truncate").forEach((el) => el.scrollWidth > el.clientWidth + 1 && say(el));
  const box = root.getBoundingClientRect();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    // the deboss watermark bleeds off the post on purpose; it's aria-hidden like other decoration
    if (!n.textContent?.trim() || !el || el.closest(".sr-only, [aria-hidden]")) continue;
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (r.left < box.left - 2 || r.right > box.right + 2 || r.top < box.top - 2 || r.bottom > box.bottom + 2) say(el);
  }
  return [...out];
}

/* ───────────────────────── screenshots & frames ───────────────────────── */

/** A screenshot filling its box: cropped (never stretched), focus and zoom from the controls. */
export function ShotImage({ shot, className }: { shot: Shot; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a plain <img> exports cleanly; next/image doesn't serve blob: uploads
    <img
      src={shot.src}
      alt=""
      draggable={false}
      className={cn("absolute inset-0 block h-full w-full max-w-none select-none", className)}
      style={{ objectFit: "cover", objectPosition: `${shot.x}% ${shot.y}%`, transform: shot.zoom !== 1 ? `scale(${shot.zoom})` : undefined, transformOrigin: `${shot.x}% ${shot.y}%` }}
    />
  );
}

const host = (url: string) => {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").split("/")[0];
  }
};

/**
 * A screenshot in its frame at `rect`: the site's iPhone or browser window, or an untaped print
 * when the frame is "none". `screen` replaces the screenshot (used for the sketch split).
 */
export function Device({ frame, rect, shot, post, screen, rotate = 0, hideUrl = false, className }: { frame: Frame; rect: Rect; shot?: Shot; post: Pick<Post, "screenBg" | "url">; screen?: ReactNode; rotate?: number; hideUrl?: boolean; className?: string }) {
  const content = screen ?? (shot ? <ShotImage shot={shot} /> : null);
  const style: CSSProperties = { left: rect.x, top: rect.y, width: rect.w, rotate: rotate ? `${rotate}deg` : undefined };
  if (frame === "phone")
    return (
      <div className={cn("absolute", className)} style={style}>
        <PhoneFrame bare bg={post.screenBg} dark={isDarkHex(post.screenBg)}>
          {content}
        </PhoneFrame>
      </div>
    );
  if (frame === "browser")
    return (
      <div className={cn("absolute", className)} style={style}>
        {/* a portfolio case-study link isn't the product's address: leave the bar empty */}
        <BrowserFrame url={hideUrl || post.url.startsWith(site.url) ? "" : host(post.url)} bg={post.screenBg}>
          {content}
        </BrowserFrame>
      </div>
    );
  return (
    <div className={cn("absolute overflow-hidden rounded-[14px] shadow-lift ring-1 ring-black/5", className)} style={{ ...style, height: rect.h, background: post.screenBg }}>
      {content}
    </div>
  );
}

/** Pinned print: white border, washi tape, optional handwritten caption (the case-study gallery). */
export function Print({ shot, rect, rotate = -2, caption, post, className }: { shot: Shot; rect: Rect; rotate?: number; caption?: string; post: Pick<Post, "screenBg">; className?: string }) {
  const { k } = useSize();
  const pad = 16 * k;
  const capH = caption ? 70 * k : pad;
  const capSize = caption ? Math.min(36 * k, (rect.w - 2 * pad) / (caption.length * 0.4)) : 0;
  return (
    <figure className={cn("absolute bg-white shadow-[0_18px_30px_-16px_rgba(27,35,51,0.5)]", className)} style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, padding: pad, paddingBottom: capH, rotate: `${rotate}deg` }}>
      <span aria-hidden className="tape left-1/2 z-10 -translate-x-1/2" style={{ top: -18 * k, width: 150 * k, height: 40 * k, rotate: "-3deg" }} />
      <div className="relative h-full w-full overflow-hidden" style={{ background: post.screenBg }}>
        <ShotImage shot={shot} />
      </div>
      {caption && (
        <figcaption className="absolute inset-x-0 bottom-0 truncate font-hand font-semibold text-ink" style={{ fontSize: capSize, height: capH, lineHeight: `${capH}px`, paddingInline: pad + 4 * k }}>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** Ruled-paper wireframe drawn over part of the real screen: what it was vs. what it is. */
export function SketchSplit({ frame, shot, split, title }: { frame: Frame; shot: Shot; split: number; title: string }) {
  const phone = frame !== "browser";
  const s = Math.min(85, Math.max(15, split));
  // torn, slightly wavy edge between the sketch and the real screen
  const n = 22;
  const jag = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * 100;
    const off = (Math.sin(i * 2.3) + Math.sin(i * 5.1) * 0.6) * 0.9;
    return phone ? `${t}% ${s + off}%` : `${s + off}% ${t}%`;
  });
  const clip = phone ? `polygon(0 0, 100% 0, ${jag.reverse().join(", ")})` : `polygon(0 0, ${jag.join(", ")}, 0 100%)`;
  return (
    <>
      <ShotImage shot={shot} />
      <div className="absolute inset-0 [filter:drop-shadow(0_3px_3px_rgba(27,35,51,0.35))]">
        <div
          className="absolute inset-0 bg-paper-card"
          style={{
            clipPath: clip,
            backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent calc(${phone ? 7 : 3.6}cqw - 1px), var(--rule) calc(${phone ? 7 : 3.6}cqw - 1px), var(--rule) ${phone ? 7 : 3.6}cqw)`,
          }}
        >
          {phone ? <PhoneWireframe paper /> : <BrowserWireframe paper />}
          <span className={cn("absolute font-hand font-semibold leading-none text-accent", phone ? "right-[6%] top-[2.5%] text-[7cqw]" : "left-[3%] top-[3%] text-[2.6cqw]")}>{title} — sketch v0.1</span>
        </div>
      </div>
    </>
  );
}

/** Screen rect helper for overlays. */
export { screenRect };

/** Store badge / web address, cut from the same stock as the site's StoreBadge. */
export function LinkChip({ kind, label, top: given }: { kind: "appstore" | "playstore" | "web"; label: string; top?: string }) {
  const { k } = useSize();
  const top = given ?? (kind === "appstore" ? "Download on the" : kind === "playstore" ? "Get it on" : "Live at");
  return (
    <span className="inline-flex items-center border-ink bg-white text-ink" style={{ height: 76 * k, gap: 14 * k, paddingInline: 22 * k, borderRadius: 16 * k, borderWidth: 2.2 * k, boxShadow: `0 ${3 * k}px 0 #1B2333` }}>
      {kind === "web" ? <Globe className="shrink-0" /> : <BrandIcon name={kind} className="shrink-0" />}
      <span className="flex flex-col leading-none">
        <span className="font-ui font-medium text-ink-graphite" style={{ fontSize: 15 * k }}>
          {top}
        </span>
        <span className="font-ui font-semibold tracking-tight" style={{ fontSize: 26 * k, marginTop: 4 * k }}>
          {label}
        </span>
      </span>
    </span>
  );
}

/** The chips a shipped post shows: store badges when set, else the live address. */
export function Links({ post, className }: { post: Post; className?: string }) {
  const { k } = useSize();
  const chips: { kind: "appstore" | "playstore" | "web"; label: string; top?: string }[] = [];
  if (post.appStoreUrl) chips.push({ kind: "appstore", label: "App Store" });
  if (post.playStoreUrl) chips.push({ kind: "playstore", label: "Google Play" });
  // a link to the portfolio's case study is a case study, not a live product
  const own = post.url.startsWith(site.url);
  if (!chips.length && post.url) chips.push({ kind: "web", label: own ? post.url.replace(/^https?:\/\//, "") : host(post.url), top: own ? "Case study at" : undefined });
  if (!chips.length) return null;
  return (
    <div className={cn("flex flex-wrap [&_svg]:size-[1.3em]", className)} style={{ gap: 16 * k, fontSize: 26 * k }}>
      {chips.map((c) => (
        <LinkChip key={c.kind} {...c} />
      ))}
    </div>
  );
}

/* ───────────────────────── measuring ───────────────────────── */

/**
 * Last-resort guard for a text block: if what's typed is taller than the room (`limit`, or the
 * box's own height), the block is scaled down to fit instead of running off the canvas.
 */
export function FitScale({ children, limit, className, style }: { children: ReactNode; limit?: number; className?: string; style?: CSSProperties }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [need, setNeed] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const fit = () => {
      const room = limit ?? o.clientHeight;
      const h = i.offsetHeight;
      setNeed(h);
      setScale(h > room + 1 ? room / h : 1);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(i);
    ro.observe(o);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [limit]);
  return (
    <div ref={outer} className={cn("relative min-h-0", className)} style={limit ? { ...style, height: need === undefined ? undefined : need * scale } : style}>
      <div ref={inner} className={limit ? "" : "absolute inset-x-0 top-1/2"} style={{ transform: `${limit ? "" : "translateY(-50%) "}scale(${scale})`, transformOrigin: limit ? "left top" : "left center" }}>
        {children}
      </div>
    </div>
  );
}

/**
 * A box of fixed size whose text shrinks (font-size from `max` to `min` px) until it fits.
 * Children size themselves in em.
 */
export function FitBox({ children, max, min, className, style, deps }: { children: ReactNode; max: number; min: number; className?: string; style?: CSSProperties; deps: unknown[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(max);
  const key = JSON.stringify(deps);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const fits = (px: number) => {
        el.style.fontSize = `${px}px`;
        return el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1;
      };
      // past `min`, keep shrinking to 75% rather than cut a line off
      const floor = min * 0.75;
      let best = floor;
      if (fits(max)) best = max;
      else {
        let lo = floor;
        let hi = max;
        while (hi - lo > 0.5) {
          const mid = (lo + hi) / 2;
          if (fits(mid)) lo = best = mid;
          else hi = mid;
        }
      }
      best = Math.floor(best);
      // still not fitting even at the smallest size: the export warns about it (a size a little under
      // the design floor that shows every word is fine, not a warning)
      const over = !fits(best);
      el.style.fontSize = `${best}px`;
      if (over) el.dataset.overfit = "";
      else delete el.dataset.overfit;
      setSize(best);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [key, max, min]);
  return (
    <div ref={ref} className={cn("min-h-0 overflow-hidden", className)} style={{ ...style, fontSize: size }}>
      {children}
    </div>
  );
}

/** A flex child that reports its own size, so frames can be fitted inside it. */
export function VisualBox({ children, className, style }: { children: (box: { w: number; h: number }) => ReactNode; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setBox((b) => (b && b.w === el.offsetWidth && b.h === el.offsetHeight ? b : { w: el.offsetWidth, h: el.offsetHeight }));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("relative min-h-0 min-w-0", className)} style={style}>
      {box && box.w > 0 && box.h > 0 && children(box)}
    </div>
  );
}

/** A clear-space reminder: nothing may sit where apps lay their own buttons. */
export function SafeGuide() {
  const s = useSize();
  return (
    <div aria-hidden data-guide className="pointer-events-none absolute z-50 border-2 border-dashed border-accent/50" style={{ left: s.safe.left, top: s.safe.top, right: s.safe.right, bottom: s.safe.bottom }} />
  );
}
