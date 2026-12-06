import React, { createContext, useContext } from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, EASE, F, IN_OUT, displayStyle } from "../theme";

/* ───────────── format + scene clock ───────────── */

export type Format = "16x9" | "9x16";
export const FormatCtx = createContext<Format>("16x9");
export function useFmt() {
  const format = useContext(FormatCtx);
  const { width: W, height: H } = useVideoConfig();
  return { format, v: format === "9x16", W, H };
}

/** scenes start rendering T frames early (while they slide in): this gives the scene's own clock */
export const SceneOffset = createContext(0);
export function useT() {
  return useCurrentFrame() - useContext(SceneOffset);
}

/** clamped interpolate with the site's ease by default */
export function tween(f: number, [a, b]: [number, number], [from, to]: [number, number], ease = EASE) {
  return interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
}
export const cam = (f: number, r: [number, number], v: [number, number]) => tween(f, r, v, IN_OUT);

/* ───────────── paper ───────────── */

export function PaperBg({ lines = true, margin = true }: { lines?: boolean; margin?: boolean }) {
  const { v } = useFmt();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.paper,
        backgroundImage: lines ? `repeating-linear-gradient(to bottom, transparent 0, transparent 43px, ${C.rule} 43px, ${C.rule} 44px)` : undefined,
      }}
    >
      {margin && <div style={{ position: "absolute", top: 0, bottom: 0, left: v ? 64 : 104, width: 2, background: C.margin }} />}
    </AbsoluteFill>
  );
}

/* ───────────── an image from public/ placed in px ───────────── */

export function Pic({ src, x = 0, y = 0, w, h, style }: { src: string; x?: number; y?: number; w: number; h?: number; style?: React.CSSProperties }) {
  return <Img src={staticFile(src)} style={{ position: "absolute", left: x, top: y, width: w, height: h, maxWidth: "none", ...style }} />;
}

/* ───────────── browser window ───────────── */

export const BAR = 56;
export function BrowserFrame({
  x,
  y,
  w,
  h,
  path = "",
  children,
  style,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  path?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 18,
        background: C.card,
        boxShadow: "0 2px 0 rgba(27,35,51,0.06), 0 30px 60px -24px rgba(27,35,51,0.45), 0 0 0 1.5px rgba(27,35,51,0.12)",
        overflow: "hidden",
        ...style,
      }}
    >
      <div style={{ height: BAR, display: "flex", alignItems: "center", gap: 16, padding: "0 22px", background: "#EEF0F4", borderBottom: `1.5px solid ${C.ruleStrong}` }}>
        <div style={{ display: "flex", gap: 9 }}>
          {["#E5675B", "#E8B04A", "#62BE5C"].map((c) => (
            <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
          ))}
        </div>
        <div
          style={{
            flex: 1,
            maxWidth: 760,
            margin: "0 auto",
            height: 36,
            borderRadius: 10,
            background: C.card,
            border: `1.5px solid ${C.ruleStrong}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            fontFamily: F.body,
            fontWeight: 600,
            fontSize: 19,
            color: C.ink,
          }}
        >
          <svg width="15" height="17" viewBox="0 0 15 17" fill="none">
            <rect x="1.5" y="7" width="12" height="9" rx="2" fill={C.graphite} />
            <path d="M4 7V5a3.5 3.5 0 0 1 7 0v2" stroke={C.graphite} strokeWidth="2" />
          </svg>
          <span>
            bignifs.vercel.app<span style={{ color: C.muted }}>{path}</span>
          </span>
        </div>
        <div style={{ width: 66 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: BAR, bottom: 0, overflow: "hidden", background: C.paper }}>{children}</div>
    </div>
  );
}

/* ───────────── phone ───────────── */

export function PhoneFrame({ x, y, w, children, style }: { x: number; y: number; w: number; children: React.ReactNode; style?: React.CSSProperties }) {
  const bez = w * 0.04;
  const sw = w - bez * 2;
  const sh = sw * (812 / 375);
  const h = sh + bez * 2;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: w * 0.15,
        background: "#121620",
        boxShadow: "0 0 0 2px #3A4356, 0 40px 70px -28px rgba(27,35,51,0.6), inset 0 0 0 2px #2A3040",
        ...style,
      }}
    >
      <div style={{ position: "absolute", left: bez, top: bez, width: sw, height: sh, borderRadius: w * 0.115, overflow: "hidden", background: C.paper }}>
        {children}
        <div style={{ position: "absolute", top: sw * 0.03, left: "50%", width: sw * 0.3, height: sw * 0.085, marginLeft: -sw * 0.15, borderRadius: 99, background: "#0B0E14" }} />
      </div>
    </div>
  );
}
PhoneFrame.screen = (w: number) => {
  const bez = w * 0.04;
  const sw = w - bez * 2;
  return { bez, sw, sh: sw * (812 / 375), h: sw * (812 / 375) + bez * 2 };
};

/* ───────────── cursor with click ripple ───────────── */

export type Key = { f: number; x: number; y: number };
export function Cursor({ keys, clicks = [] }: { keys: Key[]; clicks?: number[] }) {
  const f = useT();
  if (!keys.length || f < keys[0].f - 1) return null;
  let x = keys[0].x, y = keys[0].y;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f >= a.f && f <= b.f) {
      x = cam(f, [a.f, b.f], [a.x, b.x]);
      y = cam(f, [a.f, b.f], [a.y, b.y]);
    } else if (f > b.f) (x = b.x), (y = b.y);
  }
  const op = tween(f, [keys[0].f - 1, keys[0].f + 6], [0, 1]);
  let press = 1;
  const ripples: React.ReactNode[] = [];
  for (const c of clicks) {
    if (f >= c - 3 && f <= c + 5) press = Math.min(press, interpolate(f, [c - 3, c, c + 5], [1, 0.82, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    if (f >= c && f <= c + 18) {
      const p = (f - c) / 18;
      ripples.push(
        <div
          key={c}
          style={{
            position: "absolute",
            left: x - 70 * p,
            top: y - 70 * p,
            width: 140 * p,
            height: 140 * p,
            borderRadius: "50%",
            border: `4px solid ${C.accent}`,
            background: "rgba(255,210,51,0.35)",
            opacity: 1 - p,
          }}
        />,
      );
    }
  }
  return (
    <>
      {ripples}
      <svg
        width="54"
        height="62"
        viewBox="0 0 27 31"
        style={{ position: "absolute", left: x - 4, top: y - 2, opacity: op, transform: `scale(${press})`, transformOrigin: "4px 2px", filter: "drop-shadow(0 6px 8px rgba(27,35,51,0.35))" }}
      >
        <path d="M2 1.5 L2 24 L8 18.6 L12.2 28.2 L16.4 26.4 L12.3 17 L20.5 17 Z" fill="#FFFEFC" stroke={C.ink} strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </>
  );
}

/* ───────────── caption (bottom third) ───────────── */

export function Caption({ text, from, to }: { text: string; from: number; to: number }) {
  const f = useT();
  const { v, W, H } = useFmt();
  if (f < from - 1 || f > to + 8) return null;
  const inP = tween(f, [from, from + 9], [0, 1]);
  const out = tween(f, [to, to + 7], [1, 0]);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: W,
        top: v ? H * 0.79 : H - 172,
        display: "flex",
        justifyContent: "center",
        opacity: Math.min(inP, out),
        transform: `translateY(${(1 - inP) * 26}px)`,
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: v ? W - 120 : W - 240,
          padding: v ? "20px 34px 24px" : "16px 38px 20px",
          borderRadius: 18,
          background: C.accent,
          color: C.card,
          fontFamily: F.body,
          fontWeight: 700,
          fontSize: text.length > 44 ? (v ? 54 : 52) : v ? 58 : 60,
          lineHeight: 1.18,
          textAlign: "center",
          letterSpacing: "-0.01em",
          boxShadow: `0 5px 0 ${C.accentInk}, 0 24px 40px -18px rgba(27,35,51,0.6)`,
          transform: "rotate(-0.6deg)",
        }}
      >
        {text}
      </div>
    </div>
  );
}

/* ───────────── pencil stroke that draws itself ───────────── */

export function Draw({
  d,
  from,
  dur = 16,
  color = C.crimson,
  width = 4,
  style,
  viewBox,
  w,
  h,
  stretch = false,
}: {
  d: string | string[];
  from: number;
  dur?: number;
  color?: string;
  width?: number;
  style?: React.CSSProperties;
  viewBox: string;
  w: number | string;
  h: number | string;
  stretch?: boolean;
}) {
  const f = useT();
  const paths = Array.isArray(d) ? d : [d];
  const each = dur / paths.length;
  return (
    <svg width={w} height={h} viewBox={viewBox} preserveAspectRatio={stretch ? "none" : undefined} fill="none" style={{ position: "absolute", overflow: "visible", ...style }}>
      {paths.map((p, i) => {
        const prog = tween(f, [from + i * each, from + (i + 1) * each], [0, 1]);
        return (
          <path
            key={i}
            d={p}
            pathLength={1}
            stroke={color}
            strokeWidth={width}
            strokeLinecap="round"
            strokeLinejoin="round"
            // once drawn, a plain stroke (dashes on a non-uniformly stretched path can leave gaps)
            strokeDasharray={prog < 1 ? "1 1" : undefined}
            strokeDashoffset={prog < 1 ? 1 - prog : undefined}
            vectorEffect="non-scaling-stroke"
            opacity={prog > 0 ? 1 : 0}
          />
        );
      })}
    </svg>
  );
}

/* ───────────── handwritten label that writes on ───────────── */

export function HandText({
  text,
  from,
  dur = 18,
  size = 56,
  color = C.crimson,
  x,
  y,
  underline = false,
  rotate = -2,
  align = "left",
}: {
  text: string;
  from: number;
  dur?: number;
  size?: number;
  color?: string;
  x: number;
  y: number;
  underline?: boolean;
  rotate?: number;
  align?: "left" | "center";
}) {
  const f = useT();
  const p = tween(f, [from, from + dur], [0, 1], (t) => t);
  if (f < from) return null;
  // the ink goes down left to right; each letter's outline is traced as it appears
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `rotate(${rotate}deg) ${align === "center" ? "translateX(-50%)" : ""}`,
        transformOrigin: "left center",
        whiteSpace: "nowrap",
      }}
    >
      <svg style={{ position: "absolute", width: 0, height: 0 }}>
        <defs />
      </svg>
      <div
        style={{
          fontFamily: F.hand,
          fontWeight: 600,
          fontSize: size,
          lineHeight: 1.05,
          color: "transparent",
          WebkitTextStroke: `${Math.max(1, size / 34)}px ${color}`,
          clipPath: `inset(-20% ${(1 - p) * 100}% -20% -2%)`,
          position: "relative",
        }}
      >
        {text}
        <span
          style={{
            position: "absolute",
            inset: 0,
            color,
            WebkitTextStroke: "0px",
            opacity: tween(f, [from + dur * 0.35, from + dur + 4], [0, 1]),
          }}
        >
          {text}
        </span>
      </div>
      {underline && (
        <Draw
          viewBox="0 0 200 12"
          w={size * text.length * 0.42}
          h={size * 0.28}
          d="M2 7 C 40 3, 80 10, 120 6 S 180 4, 198 8"
          from={from + dur * 0.7}
          dur={10}
          color={color}
          width={size / 14}
          style={{ left: 0, top: size * 1.02 }}
        />
      )}
    </div>
  );
}

/** "01 · selected work" style section name, top-left */
export function SectionLabel({ text, from = 6 }: { text: string; from?: number }) {
  const { v } = useFmt();
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 40 }}>
      {v && <div style={{ position: "absolute", left: 60, top: 52, height: 110, width: text.length * 30 + 90, background: C.paper, borderRadius: 14, boxShadow: "0 14px 30px -18px rgba(27,35,51,0.5)", transform: "rotate(-2deg)" }} />}
      <HandText text={text} from={from} x={v ? 96 : 140} y={v ? 70 : 30} size={v ? 64 : 58} underline />
    </div>
  );
}

/* ───────────── yellow highlighter swipe ───────────── */

export function Swipe({ from, dur = 14, children, color = C.highlighter }: { from: number; dur?: number; children: React.ReactNode; color?: string }) {
  const f = useT();
  const p = tween(f, [from, from + dur], [0, 1]);
  return (
    <span style={{ position: "relative", display: "inline-block", whiteSpace: "nowrap" }}>
      <span
        style={{
          position: "absolute",
          left: "-0.12em",
          right: "-0.12em",
          top: "0.18em",
          bottom: "0.02em",
          background: color,
          borderRadius: "0.18em 0.32em 0.22em 0.4em",
          transform: `scaleX(${p}) skewX(-6deg)`,
          transformOrigin: "left center",
        }}
      />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
}

/* ───────────── numbers ───────────── */

export function countText(target: string, p: number) {
  // "$1,500" → "$0".."$1,500"; "13.4k+" → "0.0k+".."13.4k+"; "9,000+" → "0+".."9,000+"
  const m = target.match(/^([^\d]*)([\d,.]+)(.*)$/);
  if (!m) return target;
  const [, pre, num, post] = m;
  const n = parseFloat(num.replace(/,/g, ""));
  const dec = num.includes(".") ? num.split(".")[1].length : 0;
  const cur = n * p;
  const s = dec ? cur.toFixed(dec) : Math.round(cur).toLocaleString("en-US");
  return pre + s + post;
}

export const Display = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <div style={{ ...displayStyle, fontWeight: 600, color: C.ink, ...style }}>{children}</div>
);

/** small random but stable wobble */
export const wob = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
