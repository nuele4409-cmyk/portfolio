"use client";

import type { CSSProperties } from "react";
import { site } from "@/data/portfolio";
import { Logo } from "@/components/ui/Logo";
import { tornEdge } from "@/lib/torn";
import { cn } from "@/lib/utils";
import { Device, FitTitle, Grain, HandNote, PostCanvas, ShotImage, Stamp, useSize, useTheme, VisualBox } from "../kit";
import { frameRatio, type Rect } from "../geometry";
import type { Post, Shot } from "../model";

const GOLD = "#FFD233";
const INK_CLOTH = "#1A2132";
/** A frameless screen keeps the phone's own shape (a 440 × 956 screen). */
const BARE_RATIO = 956 / 440;

/**
 * Showcase: the signature poster. The product's name with a gold scribble under it, a torn label
 * saying what it is, up to three real screens (the first one in the middle, raised), BIG NIFS
 * written faintly down the side, and a torn band at the bottom with the signature pill.
 */
export function Showcase({ post }: { post: Post }) {
  const s = useSize();
  const k = s.k;
  const theme = useTheme();
  const dark = theme === "navy";
  const row = s.flow === "row";
  // landscape is seen smaller, but the band shouldn't take a third of the page
  const bk = row ? k * 0.7 : s.id === "square" ? k * 0.8 : k;
  const pillH = 96 * bk;
  // on the narrower sizes the credit gets its own line above the pill
  const creditH = !row && post.credit.trim() ? 44 * bk : 0;
  const bandTop = s.h - s.safe.bottom - pillH - creditH - 58 * bk;
  const note = post.notes[0]?.text.trim() ?? "";
  // with a browser the screens fan out from the middle: the note sits with the words instead
  const noteInHead = Boolean(note) && (row || post.frame === "browser");
  const box = { left: s.safe.left, top: s.safe.top, width: s.w - s.safe.left - s.safe.right, height: bandTop - s.safe.top - (row ? 44 : 36) * k };
  const square = s.id === "square";
  const titleMax = row ? 70 * k : square ? 70 * k : 96 * k;
  return (
    <PostCanvas>
      <SideName dark={dark} />
      <div className="absolute z-10 flex" style={{ ...box, flexDirection: row ? "row" : "column", gap: (row ? 56 : square ? 24 : 34) * k }}>
        <div className={cn("flex shrink-0 flex-col", row ? "justify-center" : "items-center text-center")} style={row ? { width: box.width * 0.36 } : undefined}>
          <FitTitle text={post.title || post.name || " "} max={titleMax} min={titleMax * 0.6} lines={2} className={row ? "" : "text-center"} />
          <Scribble width={Math.min(row ? box.width * 0.3 : box.width * (square ? 0.36 : 0.46), 470 * k)} style={{ marginTop: (square ? 0 : 6) * k, alignSelf: row ? "flex-start" : "center" }} />
          {post.tag.trim() && <TornTag text={post.tag} dark={dark} style={{ marginTop: (square ? 14 : 30) * k, alignSelf: row ? "flex-start" : "center" }} />}
          {noteInHead && <HandNote text={note} size={row ? 34 : 40} rotate={-4} align={row ? "left" : "center"} style={{ marginTop: 34 * k, maxWidth: row ? "100%" : "70%", alignSelf: row ? "flex-start" : "center" }} />}
        </div>
        <VisualBox className="min-h-0 min-w-0 flex-1">{(b) => <Screens post={post} box={b} note={noteInHead ? "" : note} />}</VisualBox>
      </div>
      <Band post={post} top={bandTop} bk={bk} pillH={pillH} stacked={!row} dark={dark} />
    </PostCanvas>
  );
}

/** The screens: three in a row (the middle one bigger and raised), two side by side, or one. */
function Screens({ post, box, note }: { post: Post; box: { w: number; h: number }; note: string }) {
  const { k } = useSize();
  const shots = post.shots.slice(0, 3);
  if (!shots.length) return null;
  if (post.frame === "browser") return <BrowserFan post={post} shots={shots} box={box} />;
  const r = post.frame === "phone" ? frameRatio("phone") : BARE_RATIO;
  const side = 0.86;
  // sides sit lower than the middle one: more so when the note goes above the left one
  const drop = note ? 0.17 : 0.1;
  let rects: Rect[];
  if (shots.length === 1) {
    const w = Math.min(box.w * 0.5, box.h / r);
    rects = [{ x: (box.w - w) / 2, y: (box.h - w * r) / 2, w, h: w * r }];
  } else if (shots.length === 2) {
    const g = 0.12;
    const w = Math.min(box.w / (2 + g), box.h / (r * (1 + drop)));
    const x0 = (box.w - w * (2 + g)) / 2;
    const y0 = (box.h - w * r * (1 + drop)) / 2;
    // the first screen is the main one: on the right, at the top; the second lower on the left
    rects = [
      { x: x0 + w * (1 + g), y: y0, w, h: w * r },
      { x: x0, y: y0 + w * r * drop, w, h: w * r },
    ];
  } else {
    const g = 0.07;
    // as big as the height allows; on tall pages the sides tuck a little behind the middle one
    const cw = Math.min(box.h / r, box.w / (1 + 2 * side - 0.15 * side));
    const sw = cw * side;
    const ch = cw * r;
    const d = Math.min(cw / 2 + g * cw + sw / 2, (box.w - sw) / 2);
    const cx = box.w / 2;
    const y0 = (box.h - ch) / 2;
    const sy = y0 + ch * drop;
    rects = [
      { x: cx - cw / 2, y: y0, w: cw, h: ch },
      { x: cx - d - sw / 2, y: sy, w: sw, h: sw * r },
      { x: cx + d - sw / 2, y: sy, w: sw, h: sw * r },
    ];
  }
  const main = rects[0];
  const left = rects[1] ?? null;
  const stamp = 200;
  return (
    <>
      {/* sides first, so the middle screen sits on top where they overlap */}
      {[...rects.keys()].reverse().map((i) => (
        <Screen key={shots[i].id} post={post} shot={shots[i]} rect={rects[i]} z={i === 0 ? 2 : 1} />
      ))}
      {note && left && (
        <div className="absolute z-[3] flex items-end" style={{ left: Math.max(0, left.x - left.w * 0.45), top: 0, width: Math.min(main.x, left.x + left.w) - 14 * k - Math.max(0, left.x - left.w * 0.45), height: left.y - 10 * k }}>
          <HandNote text={note} size={38} rotate={-5} />
        </div>
      )}
      {note && !left && (
        <div className="absolute z-[3] flex justify-end" style={{ left: 0, top: main.y + main.h * 0.12, width: main.x - 30 * k }}>
          <HandNote text={note} size={44} rotate={-5} align="right" />
        </div>
      )}
      {post.stamp && <Stamp text={post.stamp} size={stamp} rotate={-10} className="z-[4]" style={{ left: Math.min(main.x + main.w - stamp * k * 0.55, box.w - stamp * k), top: Math.max(main.y - stamp * k * 0.25, 0) }} />}
    </>
  );
}

/** One screen: in the phone frame, or frameless with the phone's rounded corners. */
function Screen({ post, shot, rect, z }: { post: Post; shot: Shot; rect: Rect; z: number }) {
  if (post.frame === "phone") return <Device frame="phone" rect={rect} shot={shot} post={post} className={z === 2 ? "z-[2]" : "z-[1]"} />;
  return (
    <div
      className={cn("absolute overflow-hidden ring-1 ring-black/5", z === 2 ? "z-[2]" : "z-[1]")}
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, borderRadius: rect.w * 0.12, background: post.screenBg, boxShadow: `0 ${rect.w * 0.05}px ${rect.w * 0.12}px rgba(27,35,51,0.22), 0 2px 4px rgba(27,35,51,0.12)` }}
    >
      <ShotImage shot={shot} />
    </div>
  );
}

/** Web projects: the main page big in the middle, the other two smaller behind it, one each side. */
function BrowserFan({ post, shots, box }: { post: Post; shots: Shot[]; box: { w: number; h: number } }) {
  const { k } = useSize();
  const r = frameRatio("browser");
  const back = shots.length > 1 ? 0.62 : 0;
  const mw = Math.min(box.w * (back ? 0.72 : 1), box.h / (r * (back ? 1.06 : 1)));
  const mh = mw * r;
  const main: Rect = { x: (box.w - mw) / 2, y: (box.h - mh * (back ? 1.06 : 1)) / 2, w: mw, h: mh };
  const bw = mw * back;
  const by = main.y + mh * 0.44;
  const sides: Rect[] = [
    { x: Math.max(0, main.x - bw * 0.42), y: by, w: bw, h: bw * r },
    { x: Math.min(box.w - bw, main.x + mw - bw * 0.58), y: by, w: bw, h: bw * r },
  ];
  const stamp = 200;
  return (
    <>
      {shots.slice(1).map((shot, i) => (
        <Device key={shot.id} frame="browser" rect={sides[i]} shot={shot} post={post} rotate={i ? 3 : -3} hideUrl />
      ))}
      <Device frame="browser" rect={main} shot={shots[0]} post={post} className="z-[2]" />
      {post.stamp && <Stamp text={post.stamp} size={stamp} rotate={-10} className="z-[4]" style={{ left: Math.min(main.x + main.w - stamp * k * 0.55, box.w - stamp * k), top: Math.max(main.y - stamp * k * 0.4, 0) }} />}
    </>
  );
}

/** Two gold strokes, the second doubling back under the first: the site's scribble, drawn bigger. */
function Scribble({ width, style }: { width: number; style?: CSSProperties }) {
  return (
    <svg aria-hidden viewBox="0 0 300 48" width={width} height={(width * 48) / 300} fill="none" style={{ overflow: "visible", ...style }}>
      <path
        d="M8 15 C 80 9, 190 6, 266 10 C 220 15, 150 21, 104 28 C 86 31, 90 39, 114 38 C 172 36, 236 37, 294 41"
        stroke={GOLD}
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** What the product is, on a torn strip of navy paper (gold on the navy cover). */
function TornTag({ text, dark, style }: { text: string; dark: boolean; style?: CSSProperties }) {
  const { k, id } = useSize();
  const size = (id === "square" ? 36 : 46) * (id === "landscape" ? 0.8 : 1) * k;
  return (
    <span className="relative block max-w-full [filter:drop-shadow(0_6px_8px_rgba(27,35,51,0.25))]" style={{ rotate: "-2deg", ...style }}>
      <span
        className={cn("relative block font-display font-semibold display-soft", dark ? "text-ink" : "text-paper-card")}
        style={{ clipPath: tornEdge(26, 9 * k, 5, 5), background: dark ? GOLD : "var(--accent)", fontSize: size, lineHeight: 1.1, padding: `${size * 0.56}px ${size * 1.2}px` }}
      >
        <Grain tone={dark ? "dark" : "light"} opacity={dark ? 0.08 : 0.3} />
        <span className="relative">{text}</span>
      </span>
    </span>
  );
}

/** BIG NIFS, very faint, running down the left edge like a name on a spine. */
function SideName({ dark }: { dark: boolean }) {
  const s = useSize();
  const name = "BIG NIFS";
  // tall enough to run most of the page, never so wide it reaches the words
  const size = Math.min(((s.h - s.safe.top) * 0.78) / (name.length * 0.7), 190 * s.k);
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none absolute select-none font-display font-bold", dark ? "text-gold" : "text-ink")}
      style={{ left: -size * 0.16, top: s.safe.top * 0.6, fontSize: size, lineHeight: 1, writingMode: "vertical-rl", letterSpacing: "0.02em", opacity: dark ? 0.08 : 0.055 }}
    >
      {name}
    </span>
  );
}

/** The torn band along the bottom: who made it on the left, the signature pill on the right. */
function Band({ post, top, bk, pillH, stacked, dark }: { post: Post; top: number; bk: number; pillH: number; stacked: boolean; dark: boolean }) {
  const s = useSize();
  const host = site.url.replace(/^https?:\/\//, "");
  const parts = post.signature === "handle" ? [site.handle] : post.signature === "url" ? [host] : [site.handle, host];
  const hire = post.hireMe !== false;
  const logo = (pillH * 0.52) / 42;
  const credit = post.credit.trim();
  return (
    <div className="absolute inset-x-0 z-20 [filter:drop-shadow(0_-6px_14px_rgba(27,35,51,0.18))]" style={{ top, bottom: -30 * bk }}>
      <div className="relative h-full w-full" style={{ clipPath: tornEdge(64, 16 * bk, 7), background: dark ? INK_CLOTH : "var(--accent)" }}>
        <Grain tone="light" opacity={0.32} />
        <div
          className={cn("absolute flex", stacked ? "flex-col items-center justify-end" : "items-center justify-between")}
          style={{ left: s.safe.left, right: s.safe.right, bottom: s.safe.bottom + 30 * bk, gap: (stacked ? 14 : 30) * bk }}
        >
          {credit && (
            <p
              className={cn("min-w-0 font-display font-semibold text-paper-card/90 display-soft", stacked ? "max-w-full truncate text-center" : "flex-1")}
              style={{ fontSize: (stacked ? 25 : 26) * bk, lineHeight: stacked ? `${30 * bk}px` : 1.25 }}
            >
              {credit}
            </p>
          )}
          <div className="flex shrink-0 items-center rounded-full bg-paper-card" style={{ height: pillH, paddingLeft: 24 * bk, paddingRight: hire ? 10 * bk : 34 * bk, gap: 20 * bk, boxShadow: `0 ${4 * bk}px 0 rgba(0,0,0,0.18)` }}>
            {/* the logo is drawn at its site size; scaled as a whole so its stroke stays true */}
            <span className="relative block shrink-0" style={{ width: 150 * logo, height: 42 * logo }}>
              <Logo className="absolute left-0 top-0 origin-top-left" style={{ scale: String(logo) }} />
            </span>
            <span className="flex flex-col font-display font-semibold text-ink display-soft" style={{ fontSize: (parts.length > 1 ? 24 : 34) * bk, lineHeight: 1.12 }}>
              {parts.map((p) => (
                <span key={p}>{p}</span>
              ))}
            </span>
            {hire && (
              <span className="flex shrink-0 items-center rounded-full bg-ink font-display font-semibold text-paper-card display-soft" style={{ height: pillH - 20 * bk, paddingInline: 30 * bk, fontSize: 30 * bk, gap: 10 * bk }}>
                Hire me <span aria-hidden>👋</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
