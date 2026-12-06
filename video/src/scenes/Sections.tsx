import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, spring, staticFile, useVideoConfig } from "remotion";
import { C, F, displayStyle } from "../theme";
import { BAR, Caption, Cursor, Draw, HandText, PaperBg, PhoneFrame, Pic, SectionLabel, Swipe, cam, countText, tween, useFmt, useT, wob } from "../components/common";
import { Device, useDevice } from "../components/Device";
import { desktopM, mobileM, useM } from "../data";
import TL from "../timeline.json";
import type { Cue } from "./types";

/* ════════════ 7 · Margin notes ════════════ */

export const NOTES = TL.notes;
const PIN = [34, 72, 110, 148];
export const notesCues: Cue[] = [{ f: 2, sfx: "rustle", vol: 0.5 }, ...PIN.map((f) => ({ f: f + 8, sfx: "thud" as const, vol: 0.32 })), ...PIN.map((f) => ({ f, sfx: "whoosh" as const, vol: 0.18 }))];

export function Notes() {
  const f = useT();
  const { v, W, H } = useFmt();
  const M = useM();
  const { fps } = useVideoConfig();
  const board = M.notes.board;
  const k = v ? (W - 60) / board.w : 850 / board.h;
  const bw = board.w * k;
  const bx = (W - bw) / 2;
  const by0 = v ? 150 : 112;
  const rise = tween(f, [-4, 18], [0, 1]);
  // phones: the board is one long column, so the camera follows each piece as it lands
  const pieces = M.notes.pieces as any[];
  let camY = 0;
  if (v) {
    const target = (i: number) => Math.max(0, pieces[i].at.y * k + (pieces[i].h * k) / 2 - H * 0.42);
    camY = target(0) * tween(f, [6, 30], [0, 1]);
    for (let i = 1; i < pieces.length; i++) camY += (target(i) - target(i - 1)) * cam(f, [PIN[i] - 14, PIN[i] + 4], [0, 1]);
    camY -= cam(f, [196, 250], [0, camY > 900 ? camY - 700 : 0]);
  }
  const zoom = v ? 1 : 1 + tween(f, [0, NOTES], [0, 0.05], (t) => t);
  return (
    <AbsoluteFill>
      <PaperBg />
      <div
        style={{
          position: "absolute",
          left: bx,
          top: by0 - camY,
          width: bw,
          height: board.h * k,
          transform: `translateY(${(1 - rise) * 260}px) scale(${zoom})`,
          transformOrigin: "50% 40%",
          opacity: rise,
        }}
      >
        <Pic src={board.file} w={bw} h={board.h * k} />
        {pieces.map((p, i) => {
          const s = spring({ frame: f - PIN[i], fps, config: { damping: 12, stiffness: 120, mass: 0.9 } });
          const tilt = (wob(i + 3) - 0.5) * 16;
          return (
            <div
              key={p.file}
              style={{
                position: "absolute",
                left: p.at.x * k,
                top: p.at.y * k,
                width: p.w * k,
                height: p.h * k,
                opacity: Math.min(1, s * 3),
                transform: `translateY(${(1 - s) * -240}px) scale(${1 + (1 - s) * 0.25}) rotate(${(1 - s) * tilt}deg)`,
              }}
            >
              <Img src={staticFile(p.file)} style={{ width: "100%", height: "100%" }} />
            </div>
          );
        })}
      </div>
      <SectionLabel text="02 · margin notes" />
      <Caption text="Founder, student leader, and I know how products get found." from={30} to={NOTES - 8} />
    </AbsoluteFill>
  );
}

/* ════════════ 8 · Pricing ════════════ */

export const PRICING = TL.pricing;
const CARD_IN = [4, 14, 24];
const COUNT = [40, 52, 64];
const SLAM = 138;
const NAIRA = [178, 198, 218];
export const pricingCues: Cue[] = [
  ...CARD_IN.map((f) => ({ f, sfx: "whoosh" as const, vol: 0.25 })),
  ...[0, 1, 2].flatMap((c) => [0, 4, 8, 12, 16, 20].map((d) => ({ f: COUNT[c] + d, sfx: "tick" as const, vol: 0.5 }))),
  { f: SLAM - 7, sfx: "whoosh", vol: 0.3 },
  { f: SLAM, sfx: "thud", vol: 1 },
  ...NAIRA.map((f) => ({ f, sfx: "pencil" as const, vol: 0.4 })),
];

export function Pricing() {
  const f = useT();
  const { v, W } = useFmt();
  const M = useM();
  const cards = M.services.cards as any[];
  const shake = f >= SLAM && f < SLAM + 14 ? (1 - (f - SLAM) / 14) * 13 : 0;
  const sx = shake * (wob(f) - 0.5) * 2;
  const sy = shake * (wob(f + 7) - 0.5) * 2;
  // layout: three cards side by side (16:9) or a strip the camera pans along (9:16)
  const k = v ? 1180 / cards[0].h : 790 / cards[0].h;
  const cw = cards[0].w * k;
  const gap = v ? 70 : 34;
  const total = cards.length * cw + (cards.length - 1) * gap;
  const x0 = v ? (W - cw) / 2 : (W - total) / 2;
  const y0 = v ? 210 : 104;
  const pan = v ? cam(f, [176, 236], [0, cw + gap]) + cam(f, [262, 322], [0, cw + gap]) : 0;
  const zoom = v ? 1 : 1 + cam(f, [250, 340], [0, 0.06]);
  return (
    <AbsoluteFill>
      <PaperBg />
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx - pan}px, ${sy}px) scale(${zoom})`, transformOrigin: "50% 45%" }}>
        {cards.map((c, i) => {
          const inP = tween(f, [CARD_IN[i], CARD_IN[i] + 20], [0, 1]);
          const x = x0 + i * (cw + gap);
          const y = y0;
          const slammed = c.stamp && f >= SLAM;
          const img = c.nostamp ? c.nostamp : c;
          const cnt = tween(f, [COUNT[i], COUNT[i] + 22], [0, 1], (t) => 1 - Math.pow(1 - t, 3));
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: cw, height: c.h * k, transform: `translateY(${(1 - inP) * 820}px) rotate(${(1 - inP) * (i - 1) * 6}deg)` }}>
              <Pic src={img.file} w={cw} h={c.h * k} />
              {c.price && (
                <div
                  style={{
                    position: "absolute",
                    left: c.price.x * k,
                    top: c.price.y * k,
                    ...displayStyle,
                    fontWeight: 600,
                    fontSize: c.price.fontSize * k,
                    lineHeight: 1,
                    color: c.price.color,
                    whiteSpace: "nowrap",
                    opacity: f >= COUNT[i] ? 1 : 0,
                  }}
                >
                  {countText(c.price.text, cnt)}
                </div>
              )}
              {c.naira && (
                <Draw
                  viewBox="0 0 200 10"
                  w={c.naira.w * k + 10}
                  h={10}
                  style={{ left: c.naira.x * k - 4, top: (c.naira.y + c.naira.h) * k + 1 }}
                  d="M2 6 C 50 2, 100 9, 150 5 S 190 4, 198 6"
                  from={NAIRA[i]}
                  dur={14}
                  color={C.gold}
                  width={4}
                />
              )}
              {c.stamp && f >= SLAM - 8 && (
                <div
                  style={{
                    position: "absolute",
                    left: c.stamp.at.x * k,
                    top: c.stamp.at.y * k,
                    width: c.stamp.w * k,
                    height: c.stamp.h * k,
                    opacity: slammed ? 1 : tween(f, [SLAM - 8, SLAM - 4], [0, 1]),
                    transform: slammed ? `scale(${1 + Math.max(0, 1 - (f - SLAM) / 3) * 0.05})` : `scale(${tween(f, [SLAM - 8, SLAM], [2.8, 1], (t) => t * t * t)}) rotate(${tween(f, [SLAM - 8, SLAM], [-26, 0], (t) => t * t)}deg)`,
                    filter: slammed ? undefined : `drop-shadow(0 ${tween(f, [SLAM - 8, SLAM], [40, 0])}px 20px rgba(27,35,51,0.35))`,
                  }}
                >
                  <Img src={staticFile(c.stamp.file)} style={{ width: "100%", height: "100%" }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <SectionLabel text="03 · working together" />
      <Caption text="Clear starting prices, in dollars and naira." from={30} to={PRICING - 10} />
    </AbsoluteFill>
  );
}

/* ════════════ 9 · Book a call ════════════ */

export const BOOK = TL.book;
export const bookCues: Cue[] = [
  { f: 22, sfx: "pencil", vol: 0.6 },
  { f: 104, sfx: "click", vol: 0.9 },
];

export function Book() {
  const f = useT();
  const { v, W, H } = useFmt();
  const M = useM();
  const d = useDevice();
  const cl = M.closing;
  const s = d.s;
  // the "start here" note: desktop shows it (mobile hides it on the site, so the phone cut borrows the same note)
  // the site only shows the "start here" note on wide screens; phones get a pencil ring instead
  const note = v ? null : cl.noteImg;
  const noteAt = v ? null : cl.note;
  const zoom = cam(f, [0, 70], [1, v ? 1.12 : 1.3]);
  const focusX = (cl.book.x + cl.book.w / 2) * s;
  const focusY = (cl.book.y + cl.book.h / 2) * s;
  const off = v ? Math.max(0, focusY - d.ch * 0.55) : Math.max(0, focusY - d.ch * 0.5);
  const sx = d.x + (d.kind === "phone" ? d.w * 0.04 : 0);
  const sy = d.y + (d.kind === "phone" ? d.w * 0.04 : BAR);
  // where the button ends up on screen after the zoom
  const bx = sx + focusX;
  const by = sy + d.ch / 2 + (focusY - off - d.ch / 2) * 1; // zoom origin is the button itself
  const pressed = f >= 101 && f <= 108;
  const noteW = (note?.w ?? 0) * s;
  const wipe = tween(f, [22, 46], [0, 1], (t) => t);
  return (
    <AbsoluteFill>
      <PaperBg />
      <SectionLabel text="get in touch" />
      <Device d={d}>
        <div style={{ position: "absolute", left: 0, top: -off, width: cl.plate.w * s, height: cl.plate.h * s, transform: `scale(${zoom})`, transformOrigin: `${focusX}px ${focusY}px` }}>
          <Pic src={cl.plate.file} w={cl.plate.w * s} h={cl.plate.h * s} />
          {pressed && <div style={{ position: "absolute", left: cl.book.x * s, top: cl.book.y * s, width: cl.book.w * s, height: cl.book.h * s, borderRadius: 14 * s, background: "rgba(20,39,94,0.3)" }} />}
          {v && (
            <Draw
              viewBox="0 0 100 40"
              w={cl.book.w * s + 70}
              h={cl.book.h * s + 60}
              stretch
              style={{ left: cl.book.x * s - 35, top: cl.book.y * s - 30 }}
              d="M8 22 C 6 8, 40 3, 62 4 C 86 5, 98 12, 96 22 C 94 33, 64 38, 40 37 C 16 36, 3 30, 9 16 C 12 10, 22 6, 30 5"
              from={22}
              dur={20}
              width={5}
            />
          )}
          {note && noteAt && (
            <div style={{ position: "absolute", left: (noteAt.x - 10) * s, top: (noteAt.y - 10) * s, width: noteW, height: note.h * s, clipPath: `inset(-5% ${(1 - wipe) * 100}% -5% -5%)` }}>
              <Img src={staticFile(note.file)} style={{ width: "100%", height: "100%" }} />
            </div>
          )}
        </div>
      </Device>
      <Cursor
        keys={[
          { f: 56, x: v ? W * 0.85 : W * 0.86, y: v ? H * 0.74 : H * 0.92 },
          { f: 96, x: bx, y: by },
          { f: 130, x: bx + 30, y: by + 24 },
        ]}
        clicks={[104]}
      />
      <Caption text="Free 30-min call, then a fixed quote." from={16} to={BOOK - 8} />
    </AbsoluteFill>
  );
}

/* ════════════ 10 · Testimonials ════════════ */

export const SLOT = TL.testimonialSlot;
export const TESTI = TL.testimonials * SLOT + 14;
export const testiCues: Cue[] = [{ f: 2, sfx: "rustle", vol: 0.5 }, ...[1, 2, 3, 4].map((i) => ({ f: i * SLOT - 6, sfx: "rustle" as const, vol: 0.6 }))];

export function Testimonials() {
  const f = useT();
  const { v, W } = useFmt();
  const M = useM();
  const cards = M.testimonials as any[];
  const k = v ? (W - 80) / cards[0].w : 1360 / cards[0].w;
  const cw = cards[0].w * k;
  const cx = (W - cw) / 2;
  const cy = v ? 330 : 150;
  const idx = Math.min(cards.length - 1, Math.max(0, Math.floor((f + 6) / SLOT)));
  return (
    <AbsoluteFill>
      <PaperBg />
      {/* paper stack under the cards, as on the site */}
      {[2, 1].map((n) => (
        <div
          key={n}
          style={{
            position: "absolute",
            left: cx + 30 + n * 14,
            top: cy + 30 + n * 14,
            width: cw - 60,
            height: Math.min(...cards.map((c) => c.h)) * k - 60,
            borderRadius: 22,
            background: n === 2 ? C.kraft : C.card,
            border: `1px solid ${C.rule}`,
            transform: `rotate(${n * 1.2}deg)`,
            boxShadow: "0 18px 30px -20px rgba(27,35,51,0.3)",
          }}
        />
      ))}
      {cards
        .map((c, i) => {
          const start = i * SLOT;
          const leave = i < cards.length - 1 ? tween(f, [start + SLOT - 8, start + SLOT + 4], [0, 1], (t) => t * t) : 0;
          if (f > start + SLOT + 6 && i < cards.length - 1) return null;
          if (i > idx + 1) return null;
          const arrive = i === 0 ? tween(f, [0, 12], [0, 1]) : 1;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: cx,
                top: cy,
                width: cw,
                height: c.h * k,
                opacity: arrive,
                transform: `translate(${leave * -1500}px, ${leave * -120 + (1 - arrive) * 80}px) rotate(${leave * -14}deg)`,
                zIndex: 20 - i,
              }}
            >
              <Img src={staticFile(c.file)} style={{ width: "100%", height: "100%" }} />
            </div>
          );
        })
        .reverse()}
      <div style={{ position: "absolute", right: v ? 70 : 140, top: v ? 74 : 44, ...displayStyle, fontWeight: 600, fontSize: v ? 50 : 46, color: C.crimson }}>
        {String(idx + 1).padStart(2, "0")} <span style={{ color: C.muted, fontSize: "0.7em" }}>/ {String(cards.length).padStart(2, "0")}</span>
      </div>
      <SectionLabel text="04 · kind words" />
      <Caption text="What people I've worked with say." from={10} to={TESTI - 6} />
    </AbsoluteFill>
  );
}

/* ════════════ 11 · House rules ════════════ */

export const RULES = TL.rules;
const TICK = [40, 74, 108];
export const rulesCues: Cue[] = [{ f: 2, sfx: "whoosh", vol: 0.25 }, ...TICK.map((f) => ({ f, sfx: "pencil-tick" as const, vol: 0.9 }))];

export function Rules() {
  const f = useT();
  const { v, W } = useFmt();
  const M = useM();
  const r = M.rules;
  const k = v ? (W - 60) / r.card.w : 800 / r.card.h;
  const cw = r.card.w * k;
  const cx = v ? 30 : 790;
  const cy0 = v ? 470 : 130;
  // phones: the card is taller than the screen, so scroll it up as each box gets ticked
  let camY = 0;
  if (v) {
    const target = (i: number) => Math.max(0, cy0 + r.checks[i].y * k - 820);
    for (let i = 0; i < r.checks.length; i++) camY += (target(i) - (i ? target(i - 1) : 0)) * cam(f, [TICK[i] - 22, TICK[i] - 4], [0, 1]);
  }
  const cy = cy0 - camY;
  const inP = tween(f, [0, 18], [0, 1]);
  const hk = v ? 2.2 : 1.25;
  return (
    <AbsoluteFill>
      <PaperBg />
      <div style={{ position: "absolute", left: v ? 70 : 150, top: v ? 200 - camY : 360, width: r.header.w * hk, height: r.header.h * hk, opacity: tween(f, [4, 18], [0, 1]) }}>
        <Img src={staticFile(r.header.file)} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "absolute", left: cx, top: cy, width: cw, height: r.card.h * k, transform: `translateY(${(1 - inP) * 140}px) rotate(${(1 - inP) * 4}deg)`, opacity: inP }}>
        <Pic src={r.card.file} w={cw} h={r.card.h * k} />
        {r.checks.map((c: any, i: number) => (
          <Draw key={i} viewBox="0 0 34 32" w={c.w * k} h={c.h * k} style={{ left: c.x * k, top: c.y * k }} d={c.d} from={TICK[i]} dur={11} color={C.accent} width={2.4 * k * (c.w / 34)} />
        ))}
      </div>
      {v && <SectionLabel text="how I work" from={40} />}
    </AbsoluteFill>
  );
}

/* ════════════ 12 · Mobile ════════════ */

export const MOBILE = TL.mobile;
export const mobileCues: Cue[] = [];

export function Mobile() {
  const f = useT();
  const { v, W } = useFmt();
  const clip = mobileM.scrollClip;
  const dclip = desktopM.scrollClip;
  const pw = v ? 820 : 404;
  const scr = PhoneFrame.screen(pw);
  const px = v ? (W - pw) / 2 : 1280;
  const py = v ? 200 : 58;
  const inP = tween(f, [-6, 16], [0, 1]);
  return (
    <AbsoluteFill>
      <PaperBg />
      {!v && dclip && (
        <div style={{ opacity: 0.9 }}>
          <Device d={{ kind: "browser", x: 170, y: 190, w: 1000, h: 625 + BAR, cw: 1000, ch: 625, s: 1000 / 1440 }}>
            <OffthreadVideo src={staticFile(dclip.file)} muted style={{ width: 1000, height: 625 }} startFrom={30} />
          </Device>
        </div>
      )}
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - inP) * 300}px) rotate(${(1 - inP) * 5}deg)` }}>
        <PhoneFrame x={px} y={py} w={pw}>
          {clip && <OffthreadVideo src={staticFile(clip.file)} muted playbackRate={1.5} style={{ width: scr.sw, height: scr.sh }} />}
        </PhoneFrame>
      </div>
      <SectionLabel text="on a phone" />
      {!v && <HandText text="same site, any screen" from={30} x={190} y={850} size={50} rotate={-3} />}
      <Caption text="Built for real phones." from={12} to={MOBILE - 8} />
    </AbsoluteFill>
  );
}

/* ════════════ 13 · End card ════════════ */

export const END = TL.end;
export const endCues: Cue[] = [
  { f: 14, sfx: "pencil", vol: 0.45 },
  { f: 46, sfx: "pencil", vol: 0.45 },
];

export function End() {
  const f = useT();
  const { v, W, H } = useFmt();
  const M = useM();
  const { fps } = useVideoConfig();
  const seal = desktopM.notes.pieces[0];
  const logo = M.logo;
  const btn = spring({ frame: f - 28, fps, config: { damping: 12, stiffness: 130 } });
  return (
    <AbsoluteFill>
      <PaperBg />
      {logo && (
        <div style={{ position: "absolute", left: W / 2 - logo.w, top: v ? 360 : 110, width: logo.w * 2, height: logo.h * 2, opacity: tween(f, [0, 10], [0, 1]) }}>
          <Img src={staticFile(logo.file)} style={{ width: "100%", height: "100%" }} />
        </div>
      )}
      <div style={{ position: "absolute", left: 0, width: W, top: v ? 620 : 300, textAlign: "center", ...displayStyle, fontWeight: 600, fontSize: v ? 82 : 104, letterSpacing: "-0.015em", color: C.ink }}>
        <Swipe from={10} dur={16}>
          bignifs.vercel.app
        </Swipe>
      </div>
      <div style={{ position: "absolute", left: 0, width: W, top: v ? 820 : 490, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: v ? "30px 52px" : "26px 50px",
            borderRadius: 18,
            background: C.accent,
            color: C.card,
            ...displayStyle,
            fontWeight: 600,
            fontSize: v ? 52 : 50,
            boxShadow: `0 6px 0 ${C.accentInk}, 0 26px 40px -20px rgba(27,35,51,0.5)`,
            transform: `scale(${btn}) rotate(${(1 - btn) * -4}deg)`,
          }}
        >
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke={C.card} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
          </svg>
          Book a free 30-min call
          <Draw
            viewBox="0 0 100 40"
            w="calc(100% + 32px)"
            h="calc(100% + 28px)"
            stretch
            style={{ left: -16, top: -14 }}
            d={["M3 4 C 30 2, 70 5, 97 3", "M97 3 C 98 15, 96 26, 98 37", "M98 37 C 70 39, 30 36, 2 38", "M2 38 C 3 26, 1 14, 3 4"]}
            from={40}
            dur={14}
            color={C.ink}
            width={2.4}
          />
        </div>
      </div>
      <HandText text="@big_nifs" from={52} dur={16} x={W / 2} y={v ? 1060 : 670} size={v ? 92 : 84} align="center" underline />
      <div
        style={{
          position: "absolute",
          left: 0,
          width: W,
          top: v ? H - 360 : H - 190,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
          opacity: tween(f, [70, 90], [0, 1]),
        }}
      >
        {seal && (
          // just the rosette and ribbons from the margin-notes seal (the cut-out is 708×890 px; they sit in 150–530 × 105–575)
          <div style={{ width: 380 * 0.29, height: 470 * 0.29, overflow: "hidden", position: "relative" }}>
            <Img src={staticFile(seal.file)} style={{ position: "absolute", width: 708 * 0.29, height: 890 * 0.29, left: -150 * 0.29, top: -105 * 0.29 }} />
          </div>
        )}
        <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: v ? 34 : 30, color: C.graphite, lineHeight: 1.3 }}>
          Nexus Core Innovations Limited
          <div style={{ fontWeight: 600, fontSize: "0.8em", color: C.muted }}>RC 9980742</div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
