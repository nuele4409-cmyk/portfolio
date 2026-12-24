"use client";

import { PhoneFrame } from "@/components/mockups/Frames";
import { isDarkHex } from "@/components/mockups/ProjectVisual";
import { site } from "@/data/portfolio";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { Device, FitTitle, Grain, PostCanvas, ShotImage, useSize, useTheme, VisualBox } from "../kit";
import { frameRatio, type Rect } from "../geometry";
import type { Post } from "../model";
import { Eyebrow } from "./Showcase";

/** A whole phone screen, status bar included (the portfolio's 440 × 956 screen). */
const SCREEN_RATIO = 956 / 440;

/** Plain grounds, so six screens read clearly: no ruling or grid behind them. */
const GROUND = { paper: "#E8E5DC", kraft: "#D9DCE0" } as const;

/**
 * Showcase · 6 screens: a clean design board. Up to six whole screens of one app, as big as the
 * page allows, in an even grid on a plain ground, and one row under them with the name and the
 * signature. Nothing is cropped and nothing sits on top of a screen.
 */
export function Board({ post }: { post: Post }) {
  const s = useSize();
  const theme = useTheme();
  const dark = theme === "navy";
  const story = s.id === "story";
  // landscape is seen smaller, but a full-size footer would eat the screens' height
  const fk = s.flow === "row" ? s.k * 0.78 : s.k;
  const edge = 44 * s.k;
  const footH = 104 * fk;
  // Stories lay their own bar and reply box over the top and bottom: keep clear of those there
  const footBottom = story ? s.safe.bottom : 46 * s.k;
  const top = story ? s.safe.top : 50 * s.k;
  const grid = { left: edge, top, width: s.w - 2 * edge, height: s.h - footBottom - footH - 34 * s.k - top };
  return (
    <PostCanvas>
      {!dark && (
        <div aria-hidden className="absolute inset-0" style={{ background: GROUND[theme === "kraft" ? "kraft" : "paper"] }}>
          <Grain opacity={0.05} />
        </div>
      )}
      <div className="absolute z-10" style={grid}>
        <VisualBox className="h-full w-full">{(box) => <Screens post={post} box={box} />}</VisualBox>
      </div>
      <Footer post={post} fk={fk} style={{ left: 56 * s.k, right: 56 * s.k, bottom: footBottom, height: footH }} dark={dark} />
    </PostCanvas>
  );
}

/** One row under the screens: what it is and its name on the left, the signature on the right. */
function Footer({ post, fk, style, dark }: { post: Post; fk: number; style: React.CSSProperties; dark: boolean }) {
  const title = post.title || post.name || " ";
  const host = site.url.replace(/^https?:\/\//, "");
  const parts = post.signature === "handle" ? [site.handle] : post.signature === "url" ? [host] : [site.handle, host];
  const logo = 1.25 * fk;
  return (
    <div className="absolute z-20 flex items-end justify-between" style={{ ...style, gap: 28 * fk }}>
      <div className="flex min-w-0 flex-1 flex-col items-start">
        {post.tag.trim() && <Eyebrow text={post.tag} centred={false} scale={0.72} />}
        <FitTitle text={title.includes("*") ? title : `*${title}*`} max={58 * fk} min={36 * fk} lines={1} className="w-full" style={{ marginTop: 4 * fk, paddingInline: "0.2em", marginLeft: "-0.2em" }} />
      </div>
      <div className="flex shrink-0 items-center" style={{ gap: 18 * fk, paddingBottom: 4 * fk }}>
        {/* the logo is drawn at its site size; scaled as a whole so its stroke stays true */}
        <span className="relative block shrink-0" style={{ width: 150 * logo, height: 42 * logo }}>
          <Logo tone={dark ? "gold" : "blue"} className="absolute left-0 top-0 origin-top-left" style={{ scale: String(logo) }} />
        </span>
        <span className={cn("flex flex-col font-sans font-bold", dark ? "text-[#F1F4FA]/85" : "text-ink-muted")} style={{ fontSize: (parts.length > 1 ? 21 : 25) * fk, lineHeight: 1.15, letterSpacing: "0.02em" }}>
          {parts.map((p) => (
            <span key={p}>{p}</span>
          ))}
        </span>
        {post.hireMe !== false && (
          <span
            className={cn("flex shrink-0 items-center font-display font-semibold display-soft", dark ? "bg-gold text-accent-ink" : "bg-accent text-paper-card")}
            style={{ height: 58 * fk, paddingInline: 22 * fk, fontSize: 25 * fk, borderRadius: 14 * fk, gap: 8 * fk, boxShadow: `0 ${4 * fk}px 0 ${dark ? "#D6A90F" : "#14275E"}` }}
          >
            Hire me <span aria-hidden>→</span>
          </span>
        )}
      </div>
    </div>
  );
}

/** Every column count is tried; the one where the screens come out biggest wins. */
function Screens({ post, box }: { post: Post; box: { w: number; h: number } }) {
  const shots = post.shots.slice(0, 6);
  const n = shots.length;
  if (!n) return null;
  const X0 = 0;
  const W = box.w;
  const frame = post.frame;
  const r = frame === "phone" ? frameRatio("phone") : frame === "browser" ? frameRatio("browser") : SCREEN_RATIO;
  const g = frame === "browser" ? 0.05 : 0.085;
  let best = { w: 0, cols: 1, rows: 1 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const w = Math.min(W / (cols + (cols - 1) * g), box.h / (rows * r + (rows - 1) * g));
    if (w > best.w + 0.5) best = { w, cols, rows };
  }
  const { w, cols, rows } = best;
  const h = w * r;
  const gap = w * g;
  const y0 = (box.h - (rows * h + (rows - 1) * gap)) / 2;
  const rects: Rect[] = shots.map((_, i) => {
    const line = Math.floor(i / cols);
    const inLine = Math.min(cols, n - line * cols);
    // a short last row is centred under the others
    const x0 = X0 + (W - (inLine * w + (inLine - 1) * gap)) / 2;
    return { x: x0 + (i % cols) * (w + gap), y: y0 + line * (h + gap), w, h };
  });
  return (
    <>
      {rects.map((rect, i) =>
        frame === "none" ? (
          <div key={shots[i].id} className="absolute" style={{ left: rect.x, top: rect.y, width: rect.w }}>
            <PhoneFrame frameless bare bg={post.screenBg} dark={isDarkHex(post.screenBg)}>
              <ShotImage shot={shots[i]} />
            </PhoneFrame>
          </div>
        ) : (
          <Device key={shots[i].id} frame={frame} rect={rect} shot={shots[i]} post={post} hideUrl={i > 0} />
        ),
      )}
    </>
  );
}
