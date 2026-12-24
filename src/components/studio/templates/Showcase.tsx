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
 * Showcase: the signature poster. The product's name in the site's highlighter, a torn label
 * saying what it is, up to three real screens (the first one in the middle, raised), BIG NIFS
 * written faintly down the side, and a torn band at the bottom with the signature pill.
 */
export function Showcase({ post }: { post: Post }) {
  const s = useSize();
  const k = s.k;
  const theme = useTheme();
  const dark = theme === "navy";
  const row = s.flow === "row";
  const square = s.id === "square";
  // landscape is seen smaller, but the band shouldn't take a third of the page
  const bk = row ? k * 0.7 : square ? k * 0.8 : k;
  const pillH = 96 * bk;
  // on the narrower sizes the credit gets its own line above the pill
  const creditH = !row && post.credit.trim() ? 44 * bk : 0;
  const bandTop = s.h - s.safe.bottom - pillH - creditH - 58 * bk;
  const note = post.notes[0]?.text.trim() ?? "";
  // with a browser the screens fan out from the middle: the note sits with the words instead
  const noteInHead = Boolean(note) && (row || post.frame === "browser");
  // the screens run down to the band and slip just under its torn edge
  const box = { left: s.safe.left, top: s.safe.top, width: s.w - s.safe.left - s.safe.right, height: bandTop - s.safe.top };
  // screens are pictures, not words: they may use the page out to a thin edge, past the text margins
  const edge = 30 * k;
  const bleed = { l: row ? 0 : s.safe.left - edge, r: s.safe.right - edge };
  const titleMax = row ? 74 * k : square ? 76 * k : 100 * k;
  // the name is marked with the site's highlighter, as on its headlines (or mark your own words with *stars*)
  const title = post.title || post.name || " ";
  return (
    <PostCanvas>
      <SideName dark={dark} />
      <div className="absolute z-10 flex" style={{ ...box, flexDirection: row ? "row" : "column", gap: (row ? 56 : square ? 18 : 26) * k }}>
        <div className={cn("flex shrink-0 flex-col", row ? "justify-center" : "items-center text-center")} style={row ? { width: box.width * 0.36, paddingBottom: 40 * k } : undefined}>
          <FitTitle text={title.includes("*") ? title : `*${title}*`} max={titleMax} min={titleMax * 0.6} lines={2} className={cn("w-full", row ? "" : "text-center")} style={{ paddingInline: "0.2em" }} />
          {post.tag.trim() && <TornTag text={post.tag} dark={dark} style={{ marginTop: (square ? 10 : 18) * k, alignSelf: row ? "flex-start" : "center" }} />}
          {noteInHead && <HandNote text={note} size={row ? 34 : 40} rotate={-4} align={row ? "left" : "center"} style={{ marginTop: 30 * k, maxWidth: row ? "100%" : "70%", alignSelf: row ? "flex-start" : "center" }} />}
        </div>
        <VisualBox className="min-h-0 min-w-0 flex-1">{(b) => <Screens post={post} box={b} note={noteInHead ? "" : note} bleed={bleed} />}</VisualBox>
      </div>
      <Band post={post} top={bandTop} bk={bk} pillH={pillH} stacked={!row} dark={dark} />
    </PostCanvas>
  );
}

/** Share of the middle screen's height that slips under the band. */
const TUCK = 0.035;

/**
 * The screens, as big as the page allows: three (the middle one in front, the sides lower and
 * tucked behind it), two side by side, or one. `bleed` is how far past the box they may reach.
 */
function Screens({ post, box, note, bleed }: { post: Post; box: { w: number; h: number }; note: string; bleed: { l: number; r: number } }) {
  const { k, id } = useSize();
  const shots = post.shots.slice(0, 3);
  if (!shots.length) return null;
  const X0 = -bleed.l;
  const W = box.w + bleed.l + bleed.r;
  const cx = X0 + W / 2;
  if (post.frame === "browser") return <BrowserFan post={post} shots={shots} box={box} X0={X0} W={W} />;
  const r = post.frame === "phone" ? frameRatio("phone") : BARE_RATIO;
  const side = id === "story" ? 0.8 : 0.84;
  // sides sit lower than the middle one: more so when the note goes above the left one
  const drop = note ? 0.13 : 0.09;
  // tallest the middle screen can be: down to the band, plus the bit tucked under it
  const tallest = box.h / (1 - TUCK);
  let rects: Rect[];
  if (shots.length === 1) {
    const w = Math.min(tallest / r, W * 0.56);
    const h = w * r;
    rects = [{ x: cx - w / 2, y: (box.h - h * (1 - TUCK)) / 2, w, h }];
  } else if (shots.length === 2) {
    const g = 0.08;
    const w = Math.min(tallest / r, W / (2 + g), W * 0.44);
    const h = w * r;
    const y0 = (box.h - h * (1 - TUCK)) / 2;
    // the first screen is the main one: on the right, at the top; the second lower on the left
    rects = [
      { x: cx + (w * g) / 2, y: y0, w, h },
      { x: cx - w - (w * g) / 2, y: y0 + h * drop, w, h },
    ];
  } else {
    // a story page is tall and narrow: the middle screen may take half its width
    const cw = Math.min(tallest / r, W * (id === "story" ? 0.5 : 0.42));
    const ch = cw * r;
    const sw = cw * side;
    // spaced with a small gap when there's room, otherwise out to the edges and tucked behind
    const d = Math.min(cw / 2 + 0.06 * cw + sw / 2, (W - sw) / 2);
    const y0 = (box.h - ch * (1 - TUCK)) / 2;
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
  const noteX = left ? Math.max(X0, left.x - left.w * 0.4) : 0;
  return (
    <>
      {/* sides first, so the middle screen sits on top where they overlap */}
      {[...rects.keys()].reverse().map((i) => (
        <Screen key={shots[i].id} post={post} shot={shots[i]} rect={rects[i]} z={i === 0 ? 2 : 1} />
      ))}
      {note && left && (
        <div className="absolute z-[3] flex items-end" style={{ left: noteX, bottom: box.h - left.y + 10 * k, width: Math.min(main.x, left.x + left.w) - 14 * k - noteX }}>
          <HandNote text={note} size={40} rotate={-5} />
        </div>
      )}
      {note && !left && (
        <div className="absolute z-[3] flex justify-end" style={{ left: X0, top: main.y + main.h * 0.12, width: main.x - 30 * k - X0 }}>
          <HandNote text={note} size={46} rotate={-5} align="right" />
        </div>
      )}
      {post.stamp && <Stamp text={post.stamp} size={stamp} rotate={-10} className="z-[4]" style={{ left: Math.min(main.x + main.w - stamp * k * 0.55, X0 + W - stamp * k), top: Math.max(main.y - stamp * k * 0.25, 0) }} />}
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
function BrowserFan({ post, shots, box, X0, W }: { post: Post; shots: Shot[]; box: { w: number; h: number }; X0: number; W: number }) {
  const { k } = useSize();
  const r = frameRatio("browser");
  const back = shots.length > 1 ? 0.62 : 0;
  const mw = Math.min(W * (back ? 0.76 : 0.94), box.h / (r * (back ? 1.06 : 1)));
  const mh = mw * r;
  const main: Rect = { x: X0 + (W - mw) / 2, y: (box.h - mh * (back ? 1.06 : 1)) / 2, w: mw, h: mh };
  const bw = mw * back;
  const by = main.y + mh * 0.44;
  const sides: Rect[] = [
    { x: Math.max(X0, main.x - bw * 0.42), y: by, w: bw, h: bw * r },
    { x: Math.min(X0 + W - bw, main.x + mw - bw * 0.58), y: by, w: bw, h: bw * r },
  ];
  const stamp = 200;
  return (
    <>
      {shots.slice(1).map((shot, i) => (
        <Device key={shot.id} frame="browser" rect={sides[i]} shot={shot} post={post} rotate={i ? 3 : -3} hideUrl />
      ))}
      <Device frame="browser" rect={main} shot={shots[0]} post={post} className="z-[2]" />
      {post.stamp && <Stamp text={post.stamp} size={stamp} rotate={-10} className="z-[4]" style={{ left: Math.min(main.x + main.w - stamp * k * 0.55, X0 + W - stamp * k), top: Math.max(main.y - stamp * k * 0.4, 0) }} />}
    </>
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
