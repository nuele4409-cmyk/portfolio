import React, { useContext } from "react";
import { AbsoluteFill, Img, spring, staticFile, useVideoConfig } from "remotion";
import { C, displayStyle } from "../theme";
import { BAR, SceneOffset, Caption, Cursor, Draw, HandText, PaperBg, Pic, SectionLabel, cam, tween, useFmt, useT } from "../components/common";
import { Device, useDevice } from "../components/Device";
import { Stack, T } from "../components/Stack";
import { desktopM, useM } from "../data";
import TL from "../timeline.json";
import type { Cue } from "./types";

/* ════════════ 4 · Selected work ════════════ */

export const PROJECT = TL.project;
/** the order the brief asks for; anything else featured on the site is left out */
const ORDER = ["payproof", "inside", "utme-prepgrid", "oscess"];
const CAPTIONS: Record<string, string> = {
  payproof: "No more fake receipts",
  inside: "Campus life, one app",
  "utme-prepgrid": "9,000+ students prepped",
  oscess: "Help in two taps",
};

function useProjects() {
  const M = useM();
  return ORDER.map((slug) => ({ m: M.work.find((w: any) => w.slug === slug), d: desktopM.work.find((w: any) => w.slug === slug) })).filter((p) => p.m && p.d);
}
export const WORK = ORDER.length * PROJECT;
export const workCues: Cue[] = ORDER.flatMap((_, i) => [
  { f: i * PROJECT + 6, sfx: "whoosh" as const, vol: 0.3 },
  { f: i * PROJECT + 42, sfx: "rustle" as const, vol: 0.75 },
  { f: i * PROJECT + 70, sfx: "pencil" as const, vol: 0.4 },
  { f: i * PROJECT + 88, sfx: "pencil" as const, vol: 0.5 },
]);

function Flip({ front, back, box, f }: { front: any; back: any; box: { cx: number; cy: number; w: number; h: number }; f: number }) {
  const { fps } = useVideoConfig();
  const enter = spring({ frame: f + 10, fps, config: { damping: 14, stiffness: 90 } });
  const flip = tween(f, [40, 66], [0, 180]);
  const lift = Math.sin((Math.PI * Math.min(Math.max(f - 40, 0), 26)) / 26);
  const kb = Math.min(box.w / back.w, box.h / back.h) * 0.94;
  const float = Math.sin(f / 22) * 5;
  return (
    <div
      style={{
        position: "absolute",
        left: box.cx - box.w / 2,
        top: box.cy - box.h / 2 + float,
        width: box.w,
        height: box.h,
        perspective: 2400,
        opacity: Math.min(1, enter * 2),
        transform: `translateX(${(1 - enter) * 340}px) rotate(${(1 - enter) * 9}deg)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${flip}deg) scale(${1 + 0.07 * lift})` }}>
        {/* the pencil sketch: v0.1 */}
        <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={staticFile(back.file)} style={{ width: back.w * kb, height: back.h * kb, transform: "rotate(-2deg)" }} />
        </div>
        {/* the real screen */}
        <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
          <Img src={staticFile(front.file)} style={{ width: "100%", height: "100%" }} />
        </div>
      </div>
    </div>
  );
}

function Project({ m, d, i, n }: { m: any; d: any; i: number; n: number }) {
  const f = useT();
  const { v, W } = useFmt();
  const front = d.front;
  const back = d.back;
  const phone = d.kind === "phone";
  // device box
  const box = v
    ? phone
      ? { cx: W / 2, cy: 560, h: 720, w: (720 * front.w) / front.h }
      : { cx: W / 2, cy: 560, w: 940, h: (940 * front.h) / front.w }
    : phone
      ? { cx: 1300, cy: 520, h: 800, w: (800 * front.w) / front.h }
      : { cx: 1300, cy: 500, w: 920, h: (920 * front.h) / front.w };
  // the info column from the site
  const info = m.info;
  const k = v ? 820 / info.w : 790 / info.h;
  const ix = v ? (W - info.w * k) / 2 : 150;
  const iy = v ? 930 : 132;
  const clipH = v ? 600 : info.h * k;
  const inP = tween(f, [-12, 6], [0, 1]);
  const ann = m.annotation || d.annotation;
  return (
    <AbsoluteFill>
      <PaperBg />
      <div style={{ position: "absolute", left: ix, top: iy, width: info.w * k, height: clipH, overflow: "hidden", borderRadius: 22, opacity: inP, transform: `translateY(${(1 - inP) * 60}px)` }}>
        <Pic src={info.file} w={info.w * k} h={info.h * k} />
        {/* pencil ring round the status chip */}
        {m.chip && (
          <Draw
            viewBox="0 0 100 40"
            w={m.chip.w * k + 40}
            h={m.chip.h * k + 30}
            style={{ left: m.chip.x * k - 20, top: m.chip.y * k - 15 }}
            d="M10 24 C 6 10, 38 4, 60 5 C 84 6, 97 13, 95 23 C 93 33, 62 37, 40 36 C 18 35, 4 29, 9 17 C 12 11, 21 7, 28 6"
            from={70}
            dur={14}
            width={3.5}
          />
        )}
        {v && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 90, background: `linear-gradient(transparent, ${C.kraft})` }} />}
      </div>
      <Flip front={front} back={back} box={box} f={f} />
      {ann && (
        <>
          <HandText
            text={ann}
            from={88}
            dur={18}
            size={v ? 60 : 58}
            x={v ? 90 : box.cx - box.w / 2 - 70}
            y={v ? 150 : Math.max(118, box.cy - box.h / 2 - 96)}
            rotate={-4}
          />
          {!v && (
            <Draw
              viewBox="0 0 60 60"
              w={70}
              h={70}
              style={{ left: box.cx - box.w / 2 - 92, top: Math.max(118, box.cy - box.h / 2 - 96) + 66 }}
              d={["M8 4 C 6 24, 18 44, 46 52", "M34 42 L 47 52 L 32 58"]}
              from={104}
              dur={12}
              width={4}
            />
          )}
        </>
      )}
      <div style={{ position: "absolute", right: v ? 70 : 120, top: v ? 74 : 40, ...displayStyle, fontWeight: 600, fontSize: v ? 50 : 46, color: C.crimson }}>
        {String(i + 1).padStart(2, "0")} <span style={{ color: C.muted, fontSize: "0.7em" }}>/ {String(n).padStart(2, "0")}</span>
      </div>
      <Caption text={CAPTIONS[m.slug] || ann} from={18} to={PROJECT - 12} />
    </AbsoluteFill>
  );
}

export function Work() {
  const projects = useProjects();
  const lead = useContext(SceneOffset);
  return (
    <AbsoluteFill>
      <Stack
        seed={40}
        lead={lead}
        parts={projects.map((p, i) => ({ id: p.m.slug, dur: PROJECT, transition: "slide", render: () => <Project m={p.m} d={p.d} i={i} n={projects.length} /> }))}
      />
      <SectionLabel text="01 · selected work" />
    </AbsoluteFill>
  );
}

/* ════════════ 5 · Case study ════════════ */

export const CASE = TL.case;
export const caseCues: Cue[] = [
  { f: 40, sfx: "click", vol: 0.9 },
  { f: 46, sfx: "whoosh", vol: 0.35 },
  { f: 60, sfx: "rustle", vol: 0.35 },
];

export function CaseStudy() {
  const f = useT();
  const { v, W, H } = useFmt();
  const M = useM();
  const d = useDevice();
  const s = d.s;
  const strip = M.workStrip;
  const full = M.payproofFull;
  const btn = strip.button;
  const off0 = Math.max(0, btn.y * s - d.ch * (v ? 0.55 : 0.62));
  const bx = d.x + (d.kind === "phone" ? d.w * 0.04 : 0) + (btn.x + btn.w / 2) * s;
  const by = d.y + (d.kind === "phone" ? d.w * 0.04 : BAR) + btn.y * s - off0 + (btn.h / 2) * s;
  const nav = tween(f, [46, 58], [0, 1]);
  const maxScroll = Math.min(full.h * s - d.ch, (v ? 3000 : 3600) * s);
  const scroll = cam(f, [64, 228], [0, maxScroll]);
  const pressed = f >= 37 && f <= 44;
  return (
    <AbsoluteFill>
      <PaperBg />
      <SectionLabel text="case study" />
      <Device d={d} path={f < 46 ? "/" : "/work/payproof"}>
        {nav < 1 && (
          <div style={{ position: "absolute", left: 0, top: -off0 - tween(f, [0, 40], [0, 30]), width: strip.w * s, height: strip.h * s, opacity: 1 - nav }}>
            <Pic src={strip.file} w={strip.w * s} h={strip.h * s} />
            {pressed && <div style={{ position: "absolute", left: btn.x * s, top: btn.y * s, width: btn.w * s, height: btn.h * s, borderRadius: 14 * s, background: "rgba(20,39,94,0.28)" }} />}
          </div>
        )}
        {nav > 0 && (
          <div style={{ position: "absolute", left: 0, top: -scroll + (1 - nav) * 80, width: full.w * s, height: full.h * s, opacity: nav }}>
            <Pic src={full.file} w={full.w * s} h={full.h * s} />
          </div>
        )}
      </Device>
      <Cursor
        keys={[
          { f: 8, x: v ? W * 0.82 : W * 0.78, y: v ? H * 0.72 : H * 0.88 },
          { f: 34, x: bx, y: by },
          { f: 58, x: bx + 20, y: by + 10 },
          { f: 90, x: v ? W * 0.86 : W * 0.85, y: v ? H * 0.5 : H * 0.62 },
        ]}
        clicks={[40]}
      />
      <Caption text="Every project has the full story." from={52} to={CASE - 10} />
    </AbsoluteFill>
  );
}

/* ════════════ 6 · Work page ════════════ */

export const WORKPAGE = TL.workpage;
export const workPageCues: Cue[] = [];

export function WorkPage() {
  const f = useT();
  const M = useM();
  const d = useDevice();
  const full = M.workFull;
  const s = d.s;
  const zoom = cam(f, [-T, 46], [1.18, 1]);
  const scroll = cam(f, [14, 116], [0, Math.min(full.h * s - d.ch, 2300 * s)]);
  return (
    <AbsoluteFill>
      <PaperBg />
      <SectionLabel text="the work page" />
      <Device d={d} path="/work">
        <div style={{ position: "absolute", left: 0, top: -scroll, width: full.w * s, height: full.h * s, transform: `scale(${zoom})`, transformOrigin: "20% 0%" }}>
          <Pic src={full.file} w={full.w * s} h={full.h * s} />
        </div>
      </Device>
      <Caption text="More on the work page." from={8} to={WORKPAGE - 6} />
    </AbsoluteFill>
  );
}
