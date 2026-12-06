import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useVideoConfig } from "remotion";
import { C, F, displayStyle } from "../theme";
import { Caption, Draw, PaperBg, Pic, SectionLabel, Swipe, countText, tween, useFmt, useT, wob } from "../components/common";
import { Device, useDevice } from "../components/Device";
import { proofParts, useM } from "../data";
import TL from "../timeline.json";
import type { Cue } from "./types";

/* ════════════ 1 · Hook ════════════ */

export const HOOK = TL.hook;
export const hookCues: Cue[] = [
  { f: 4, sfx: "whoosh", vol: 0.45 },
  { f: 52, sfx: "pencil", vol: 0.5 },
];
/** the frame used for the X cover image */
export const COVER_FRAME = TL.coverFrame;

export function Hook() {
  const f = useT();
  const { v, W, H } = useFmt();
  const M = useM();
  const { fps } = useVideoConfig();
  const headline: string = M.hero?.text?.headline || "I build web and mobile apps, then I add the AI too.";
  // the site highlights "then I add the AI"; split around it
  const hl = "then I add the AI";
  const [lead, tail] = headline.includes(hl) ? headline.split(hl) : [headline, ""];
  const words: { w: string; hl?: boolean }[] = [
    ...lead.trim().split(" ").map((w) => ({ w })),
    ...(headline.includes(hl) ? [{ w: hl, hl: true }] : []),
    ...tail.trim().split(" ").filter(Boolean).map((w) => ({ w })),
  ];
  const logo = M.logo;
  const logoIn = spring({ frame: f - 2, fps, config: { damping: 12, stiffness: 120 } });
  const size = v ? 104 : 118;
  let delay = 10;
  return (
    <AbsoluteFill>
      <PaperBg />
      {logo && (
        <div
          style={{
            position: "absolute",
            left: W / 2 - logo.w * 1.1,
            top: v ? 330 : 120,
            width: logo.w * 2.2,
            height: logo.h * 2.2,
            transform: `scale(${logoIn}) rotate(${(1 - logoIn) * -8}deg)`,
          }}
        >
          <Img src={staticFile(logo.file)} style={{ width: "100%", height: "100%" }} />
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: v ? 70 : 170,
          right: v ? 70 : 170,
          top: v ? 560 : 330,
          textAlign: "center",
          ...displayStyle,
          fontWeight: 600,
          fontSize: size,
          lineHeight: 1.1,
          letterSpacing: "-0.015em",
          color: C.ink,
        }}
      >
        {words.map((wd, i) => {
          const d = delay;
          delay += wd.hl ? 10 : 4;
          const p = spring({ frame: f - d, fps, config: { damping: 14, stiffness: 140, mass: 0.8 } });
          const inner = wd.hl ? (
            <Swipe from={50} dur={16}>
              {wd.w}
            </Swipe>
          ) : (
            wd.w
          );
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                margin: `0 ${size * 0.13}px`,
                opacity: Math.min(1, p * 1.4),
                transform: `translateY(${(1 - p) * 60}px) rotate(${(1 - p) * (wob(i) * 8 - 4)}deg)`,
              }}
            >
              {inner}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: W,
          top: v ? H - 520 : H - 210,
          textAlign: "center",
          fontFamily: F.body,
          fontWeight: 700,
          fontSize: v ? 42 : 38,
          color: C.graphite,
          opacity: tween(f, [70, 86], [0, 1]),
          transform: `translateY(${tween(f, [70, 86], [16, 0])}px)`,
        }}
      >
        Akangbe Oluwanifemi Emmanuel
      </div>
    </AbsoluteFill>
  );
}

/* ════════════ 2 · Hero ════════════ */

export const HERO = TL.hero;
export const heroCues: Cue[] = [
  { f: 12, sfx: "rustle", vol: 0.7 },
  { f: 30, sfx: "whoosh", vol: 0.3 },
  { f: 66, sfx: "pencil", vol: 0.45 },
  ...[0, 1, 2].flatMap((k) => [0, 4, 8, 12, 16].map((d) => ({ f: 88 + k * 26 + d, sfx: "tick" as const, vol: 0.55 }))),
];

export function Hero() {
  const f = useT();
  const { v, W } = useFmt();
  const M = useM();
  const { fps } = useVideoConfig();
  const d = useDevice();
  const h = M.hero;
  const s = d.s;
  // phones: the polaroid sits under the copy, so the camera travels down to it
  const travel = v ? Math.max(0, h.plate.h * s - d.ch + 40) : 0;
  const scrollY = v ? tween(f, [56, 100], [0, Math.min(travel, h.polaroid.at.y * s - 120)]) : 0;
  const zoom = 1 + tween(f, [0, 210], [0, v ? 0.02 : 0.045], (t) => t);
  const drop = spring({ frame: f - (v ? 84 : 10), fps, config: { damping: 13, stiffness: 70, mass: 1.1 } });
  const settle = tween(f, [24, 46], [0, 1]);
  const proof: string[] = h.text.proof;
  return (
    <AbsoluteFill>
      <PaperBg />
      <SectionLabel text="the homepage" />
      <Device d={d}>
        <div style={{ position: "absolute", left: 0, top: -scrollY, width: h.plate.w * s, height: h.plate.h * s, transform: `scale(${zoom})`, transformOrigin: "50% 0%" }}>
          <Pic src={h.plate.file} w={h.plate.w * s} h={h.plate.h * s} />
          {/* headline settles into place */}
          <div
            style={{
              position: "absolute",
              left: h.headline.at.x * s,
              top: h.headline.at.y * s,
              width: h.headline.w * s,
              height: h.headline.h * s,
              opacity: settle,
              transform: `translateY(${(1 - settle) * 26}px) scale(${1.05 - 0.05 * settle})`,
              filter: `blur(${(1 - settle) * 6}px)`,
            }}
          >
            <Img src={staticFile(h.headline.file)} style={{ width: "100%", height: "100%" }} />
          </div>
          {/* polaroid drops onto the page */}
          <div
            style={{
              position: "absolute",
              left: h.polaroid.at.x * s,
              top: h.polaroid.at.y * s,
              width: h.polaroid.w * s,
              height: h.polaroid.h * s,
              opacity: Math.min(1, drop * 3),
              transform: `translateY(${(1 - drop) * -520}px) rotate(${(1 - drop) * -9}deg)`,
              transformOrigin: "50% 0%",
            }}
          >
            <Img src={staticFile(h.polaroid.file)} style={{ width: "100%", height: "100%" }} />
          </div>
          {/* pencil ring around the real proof row */}
          {h.proof && !v && (
            <Draw
              viewBox="0 0 100 40"
              w={h.proof.w * s + 60}
              h={h.proof.h * s + 46}
              style={{ left: h.proof.x * s - 30, top: h.proof.y * s - 23 }}
              d="M8 22 C 6 8, 40 3, 62 4 C 86 5, 98 12, 96 22 C 94 33, 64 38, 40 37 C 16 36, 3 30, 9 16 C 12 10, 22 6, 30 5"
              from={66}
              dur={16}
              width={4}
            />
          )}
        </div>
      </Device>

      {/* the proof row, counted up as big paper chips */}
      <div
        style={{
          position: "absolute",
          left: v ? 30 : 0,
          right: v ? 30 : 0,
          top: v ? 1210 : 712,
          display: "flex",
          flexDirection: "row",
          alignItems: "flex-start",
          justifyContent: "center",
          gap: v ? 16 : 34,
        }}
      >
        {proof.map((item, k) => {
          const [num, label] = proofParts(item);
          const at = 84 + k * 26;
          const p = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 150 } });
          const c = tween(f, [at + 2, at + 20], [0, 1]);
          const isRC = num.startsWith("RC");
          const shown = isRC ? "RC " + "9980742".slice(0, Math.round(c * 7)) : countText(num, c);
          return (
            <div
              key={item}
              style={{
                position: "relative",
                minWidth: v ? 0 : 400,
                width: v ? 326 : undefined,
                padding: v ? "20px 20px 22px" : "24px 34px 26px",
                background: C.card,
                borderRadius: 10,
                boxShadow: "0 1px 0 rgba(27,35,51,0.05), 0 26px 50px -22px rgba(27,35,51,0.45)",
                transform: `translateY(${(1 - p) * 80}px) rotate(${(k - 1) * 1.6 + (1 - p) * 6}deg) scale(${0.85 + 0.15 * p})`,
                opacity: Math.min(1, p * 2),
              }}
            >
              <span style={{ position: "absolute", top: -14, left: "34%", width: 110, height: 30, background: "rgba(255, 214, 64, 0.72)", transform: "rotate(-4deg)" }} />
              <div style={{ ...displayStyle, fontWeight: 600, fontSize: v ? (isRC ? 42 : 56) : 66, lineHeight: 1, color: C.accent, whiteSpace: "nowrap" }}>{shown}</div>
              <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: v ? 25 : 28, lineHeight: 1.25, color: C.graphite, marginTop: 10 }}>{label}</div>
            </div>
          );
        })}
      </div>
      <Caption text="Founder. Full-stack. Mobile. AI." from={18} to={200} />
      {void W}
    </AbsoluteFill>
  );
}

/* ════════════ 3 · Brands ════════════ */

export const BRANDS = TL.brands;
export const brandsCues: Cue[] = [];

export function Brands() {
  const f = useT();
  const { v, W, H } = useFmt();
  const M = useM();
  const row = M.brands.row;
  const k = v ? 3.2 : 3.0;
  const rw = row.w * k;
  const rh = row.h * k;
  const speed = v ? 7 : 8;
  const strip = (dir: 1 | -1, y: number, off: number) => {
    const x0 = (((dir * (f + 30) * speed + off) % rw) + rw) % rw;
    return (
      <div style={{ position: "absolute", left: 0, top: y, width: W, height: rh, overflow: "hidden", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)" }}>
        {[-1, 0, 1].map((n) => (
          <Pic key={n} src={row.file} x={x0 + n * rw - rw / 2} y={0} w={rw} h={rh} />
        ))}
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <PaperBg />
      <SectionLabel text="brands & teams" />
      <div style={{ position: "absolute", left: 0, top: v ? 690 : 300, width: W, height: v ? 640 : 460, background: C.kraft, transform: "rotate(-1.2deg)", boxShadow: "0 20px 40px -24px rgba(27,35,51,0.35)" }} />
      {strip(-1, v ? 760 : 368, 0)}
      {strip(1, v ? 1030 : 560, rw * 0.37)}
      <Caption text="Brands and teams I've worked with." from={14} to={112} />
      {void H}
    </AbsoluteFill>
  );
}
