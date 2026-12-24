"use client";

import { site } from "@/data/portfolio";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { Device, FitTitle, Grain, HandNote, PostCanvas, ShotImage, Stamp, useSize, useTheme, VisualBox } from "../kit";
import { frameRatio, type Rect } from "../geometry";
import type { Post, Shot } from "../model";

const INK_CLOTH = "#1A2132";
/** A frameless screen keeps the phone's own shape (a 440 × 956 screen). */
const BARE_RATIO = 956 / 440;

/**
 * Showcase: the signature poster. What it is as a section eyebrow, the product's name in the
 * site's highlighter, up to three real screens (the first one in the middle, raised), and the
 * notebook's navy cover along the bottom, BIG NIFS pressed into it, carrying the signature.
 */
export function Showcase({ post, six = false }: { post: Post; six?: boolean }) {
  const s = useSize();
  const k = s.k;
  const theme = useTheme();
  const dark = theme === "navy";
  const row = s.flow === "row";
  const square = s.id === "square";
  // landscape is seen smaller, but the band shouldn't take a third of the page
  const bk = row ? k * 0.7 : square ? k * 0.8 : k;
  const pillH = 72 * bk;
  const creditH = post.credit.trim() ? 46 * bk : 0;
  const bandTop = s.h - s.safe.bottom - pillH - creditH - 64 * bk;
  const note = post.notes[0]?.text.trim() ?? "";
  // with a browser the screens fan out from the middle: the note sits with the words instead
  const noteInHead = Boolean(note) && (row || six || post.frame === "browser");
  // the screens stop clear of the band's torn edge, never under it
  const box = { left: s.safe.left, top: s.safe.top, width: s.w - s.safe.left - s.safe.right, height: bandTop - s.safe.top - 30 * k };
  // screens are pictures, not words: they may use the page out to a thin edge, past the text margins
  const edge = 30 * k;
  const bleed = { l: row ? 0 : s.safe.left - edge, r: s.safe.right - edge };
  const titleMax = row ? 74 * k : square ? 76 * k : 100 * k;
  // the name is marked with the site's highlighter, as on its headlines (or mark your own words with *stars*)
  const title = post.title || post.name || " ";
  return (
    <PostCanvas>
      <div className="absolute z-10 flex" style={{ ...box, flexDirection: row ? "row" : "column", gap: (row ? 56 : square ? 18 : 26) * k }}>
        <div className={cn("flex shrink-0 flex-col", row ? "justify-center" : "items-center text-center")} style={row ? { width: box.width * 0.36, paddingBottom: 40 * k } : undefined}>
          {post.tag.trim() && <Eyebrow text={post.tag} centred={!row} />}
          <FitTitle text={title.includes("*") ? title : `*${title}*`} max={titleMax} min={titleMax * 0.6} lines={2} className={cn("w-full", row ? "" : "text-center")} style={{ paddingInline: "0.2em", marginTop: (square ? 8 : 14) * k }} />
          {noteInHead && <HandNote text={note} size={row ? 34 : 40} rotate={-4} align={row ? "left" : "center"} style={{ marginTop: 30 * k, maxWidth: row ? "100%" : "70%", alignSelf: row ? "flex-start" : "center" }} />}
        </div>
        <VisualBox className="min-h-0 min-w-0 flex-1">{(b) => (six ? <Grid post={post} box={b} bleed={bleed} /> : <Screens post={post} box={b} note={noteInHead ? "" : note} bleed={bleed} />)}</VisualBox>
      </div>
      <Band post={post} top={bandTop} bk={bk} rowH={pillH} dark={dark} />
    </PostCanvas>
  );
}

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
  // tallest the middle screen can be: down to the band, never into it
  const tallest = box.h;
  let rects: Rect[];
  if (shots.length === 1) {
    const w = Math.min(tallest / r, W * 0.56);
    const h = w * r;
    rects = [{ x: cx - w / 2, y: (box.h - h) / 2, w, h }];
  } else if (shots.length === 2) {
    const g = 0.08;
    // the lower one ends at the bottom of the space
    const w = Math.min(tallest / (r * (1 + drop)), W / (2 + g), W * 0.44);
    const h = w * r;
    const y0 = (box.h - h * (1 + drop)) / 2;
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

/** A cropped screen keeps the top of the app, a little taller than wide. */
const CROP_RATIO = 1.42;

/**
 * Up to six screens of one app, as big as they'll go: tries every column count, staggers the
 * odd columns down a little (as design boards do), and keeps the biggest that fits.
 */
function Grid({ post, box, bleed }: { post: Post; box: { w: number; h: number }; bleed: { l: number; r: number } }) {
  const { k } = useSize();
  const shots = post.shots.slice(0, 6);
  const n = shots.length;
  if (!n) return null;
  const X0 = -bleed.l;
  const W = box.w + bleed.l + bleed.r;
  const frame = post.frame;
  const r = frame === "phone" ? frameRatio("phone") : frame === "browser" ? frameRatio("browser") : post.boardCrop ? CROP_RATIO : BARE_RATIO;
  const g = frame === "browser" ? 0.06 : 0.1;
  let best = { w: 0, cols: 1, rows: 1, st: 0 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    // browsers sit in a plain grid; phone screens stagger when there are 3+ columns
    const st = frame !== "browser" && cols >= 3 ? 0.12 : 0;
    const w = Math.min(W / (cols + (cols - 1) * g), box.h / (rows * r + (rows - 1) * g + st * r));
    if (w > best.w + 0.5) best = { w, cols, rows, st };
  }
  const { w, cols, rows, st } = best;
  const h = w * r;
  const gw = w * g;
  const totalH = rows * h + (rows - 1) * gw + st * h;
  const y0 = (box.h - totalH) / 2;
  const rects: Rect[] = shots.map((_, i) => {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, n - row * cols);
    const col = i % cols;
    // a short last row is centred under the others
    const x0 = X0 + (W - (inRow * w + (inRow - 1) * gw)) / 2;
    return { x: x0 + col * (w + gw), y: y0 + row * (h + gw) + (col % 2 === 1 ? st * h : 0), w, h };
  });
  const stamp = 190;
  const last = rects[Math.min(cols, n) - 1];
  return (
    <>
      {rects.map((rect, i) =>
        frame === "browser" ? <Device key={shots[i].id} frame="browser" rect={rect} shot={shots[i]} post={post} hideUrl={i > 0} /> : <Screen key={shots[i].id} post={post} shot={shots[i]} rect={rect} z={1} />,
      )}
      {post.stamp && <Stamp text={post.stamp} size={stamp} rotate={-10} className="z-[4]" style={{ left: Math.min(last.x + last.w - stamp * k * 0.6, X0 + W - stamp * k), top: Math.max(last.y - stamp * k * 0.35, 0) }} />}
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

/** What it is, as the site's section eyebrows say it: a dot, then small capitals. */
function Eyebrow({ text, centred }: { text: string; centred: boolean }) {
  const { k, id } = useSize();
  const size = (id === "square" ? 25 : 29) * (id === "landscape" ? 0.72 : 1) * k;
  const dark = useTheme() === "navy";
  return (
    <p className={cn("flex items-start font-sans font-bold uppercase", dark ? "text-gold" : "text-accent", centred ? "justify-center" : "")} style={{ fontSize: size, letterSpacing: "0.16em", gap: size * 0.55 }}>
      <span className="shrink-0 rounded-full bg-current" style={{ width: size * 0.45, height: size * 0.45, marginTop: size * 0.32 }} />
      <span className="min-w-0">{text}</span>
    </p>
  );
}

/**
 * The band along the bottom is the notebook's cover, as on the site's intro: navy cloth stitched in
 * gold, with BIG NIFS pressed into it. On it, who made it, then the signature and Hire me.
 */
function Band({ post, top, bk, rowH, dark }: { post: Post; top: number; bk: number; rowH: number; dark: boolean }) {
  const s = useSize();
  const host = site.url.replace(/^https?:\/\//, "");
  const parts = post.signature === "handle" ? [site.handle] : post.signature === "url" ? [host] : [site.handle, host];
  const hire = post.hireMe !== false;
  const logo = (rowH * 0.66) / 42;
  const credit = post.credit.trim();
  const press = Math.min((s.h - top) * 1.05, s.w / 4.4);
  return (
    <div
      className="absolute inset-x-0 bottom-0 z-20 overflow-hidden"
      style={{
        top,
        background: dark ? `radial-gradient(130% 120% at 30% 0%, #273049 0%, ${INK_CLOTH} 70%)` : "radial-gradient(130% 120% at 40% 0%, #2A4BA8 0%, var(--accent) 50%, #13255C 100%)",
        boxShadow: `0 -${6 * bk}px ${18 * bk}px rgba(27,35,51,0.22)`,
      }}
    >
      <Grain tone="light" opacity={0.3} />
      {/* the name pressed into the cloth: darker than it, with a faint light lip under each letter */}
      <span
        aria-hidden
        className="pointer-events-none absolute select-none whitespace-nowrap font-display font-bold"
        style={{ right: -press * 0.06, bottom: -press * 0.2, fontSize: press, lineHeight: 1, letterSpacing: "-0.01em", color: "rgba(5,12,40,0.3)", textShadow: `0 ${2 * bk}px 0 rgba(255,255,255,0.09)` }}
      >
        BIG NIFS
      </span>
      {/* gold stitching along the top edge */}
      <span aria-hidden className="absolute inset-x-0" style={{ top: 16 * bk, borderTop: `${2.5 * bk}px dashed rgba(255,210,51,0.5)` }} />
      <div className="absolute flex flex-col" style={{ left: s.safe.left, right: s.safe.right, bottom: s.safe.bottom + 20 * bk, gap: 16 * bk }}>
        {credit && (
          <p className="truncate font-sans font-bold uppercase text-gold" style={{ fontSize: 19 * bk, letterSpacing: "0.14em", lineHeight: `${30 * bk}px` }}>
            {credit}
          </p>
        )}
        <div className="flex items-center justify-between" style={{ height: rowH, gap: 24 * bk }}>
          <div className="flex min-w-0 items-center" style={{ gap: 20 * bk }}>
            {/* the logo is drawn at its site size; scaled as a whole so its stroke stays true */}
            <span className="relative block shrink-0" style={{ width: 150 * logo, height: 42 * logo }}>
              <Logo tone="gold" className="absolute left-0 top-0 origin-top-left" style={{ scale: String(logo) }} />
            </span>
            <span className="flex min-w-0 flex-col font-sans font-bold text-[#F1F4FA]/90" style={{ fontSize: (parts.length > 1 ? 25 : 30) * bk, lineHeight: 1.15, letterSpacing: "0.02em" }}>
              {parts.map((p) => (
                <span key={p}>{p}</span>
              ))}
            </span>
          </div>
          {hire && (
            <span
              className="flex shrink-0 items-center bg-gold font-display font-semibold text-accent-ink display-soft"
              style={{ height: rowH * 0.92, paddingInline: 28 * bk, fontSize: 30 * bk, borderRadius: 16 * bk, gap: 10 * bk, boxShadow: `0 ${4 * bk}px 0 #D6A90F` }}
            >
              Hire me <span aria-hidden>→</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
