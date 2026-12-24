"use client";

import { SketchCard } from "@/components/mockups/ProjectVisual";
import { cn } from "@/lib/utils";
import { Device, FitTitle, HandNote, PostCanvas, Signature, sigReserve, useDark, useSize, VisualBox } from "../kit";
import { frameRatio, mapPoint, screenRect, type Rect } from "../geometry";
import type { Frame, Post, Shot } from "../model";
import { Eyebrow } from "./Showcase";

/** "Field Notes · Entry 03": the kicker on Sketch + final and the carousel cover. */
export const fieldNotes = (post: Pick<Post, "entry">) => (post.entry.trim() ? `Field Notes · Entry ${post.entry.trim()}` : "Field Notes");

/** Sizes on a 1080-wide canvas (× k): the name and the subhead stay readable at 270px wide. */
const NAME = { max: 124, min: 92 };
const SUB = { max: 46, min: 40 };

/**
 * The words at the top: the Field Notes entry, the name in the highlighter, and one line under it.
 * `row`: beside the picture (landscape), so the name may take two lines.
 */
export function FieldHead({ post, kicker, row = false, after }: { post: Post; kicker: string; row?: boolean; after?: React.ReactNode }) {
  const { k: k0 } = useSize();
  // landscape's k is generous (1.48): beside the picture the words get a narrower column
  const k = row ? k0 * 0.74 : k0;
  const title = post.title || post.name || " ";
  return (
    <div className="flex flex-col items-start">
      {kicker && <Eyebrow text={kicker} centred={false} scale={row ? (post.frame === "browser" ? 0.8 : 1) : 1.05} />}
      <FitTitle text={title.includes("*") ? title : `*${title}*`} max={NAME.max * k} min={NAME.min * k} lines={row ? 2 : 1} className="w-full" style={{ marginTop: kicker ? 14 * k : 0, paddingInline: "0.2em", marginLeft: "-0.2em", overflowWrap: "normal" }} />
      {post.subhead.trim() && <FitTitle sub text={post.subhead} max={SUB.max * k} min={SUB.min * k} lines={row ? 3 : 2} className="w-full" style={{ marginTop: 14 * k }} />}
      {after}
    </div>
  );
}

/**
 * Sketch + final: one big screen with the pencil sketch it started as taped behind it, peeking out
 * one side as on the site's case-study pages, and one handwritten note on the other side, its arrow
 * pointing at the spot you choose on the screen.
 */
export function SketchFinal({ post }: { post: Post }) {
  const s = useSize();
  const k = s.k;
  const row = s.flow === "row";
  const dark = useDark();
  // a slim footer: the signature row with a ruled line over it, ~10% of a 4:5 post
  const sigTop = s.h - s.safe.bottom - sigReserve(s) + 32 * k;
  const ruleY = sigTop - 22 * k;
  const box = { left: s.safe.left, top: s.safe.top, width: s.w - s.safe.left - s.safe.right, height: ruleY - 30 * k - s.safe.top };
  // the picture may reach past the text margins, to a thin edge
  const edge = 34 * k;
  const bleed = { l: row ? 0 : s.safe.left - edge, r: s.safe.right - edge };
  return (
    <PostCanvas>
      <div className="absolute z-10 flex" style={{ ...box, flexDirection: row ? "row" : "column", gap: (row ? 56 : 34) * k }}>
        <div className={cn("flex shrink-0 flex-col", row && "justify-center")} style={row ? { width: box.width * (post.frame === "browser" ? 0.34 : 0.42) } : undefined}>
          <FieldHead post={post} kicker={fieldNotes(post)} row={row} />
        </div>
        <VisualBox className="min-h-0 min-w-0 flex-1">{(b) => <SketchStage post={post} box={b} bleed={bleed} />}</VisualBox>
      </div>
      <span aria-hidden className={cn("absolute", dark ? "bg-gold/30" : "bg-rule-strong")} style={{ left: s.safe.left, right: s.safe.right, top: ruleY, height: 2 * k }} />
      <Signature post={post} />
    </PostCanvas>
  );
}

/** Height ÷ width of the screen as it's drawn (phone or browser frame, or the screenshot's own shape). */
const ratioOf = (frame: Frame, shot: Shot) => (frame === "none" ? Math.min(shot.h / shot.w, 2.4) : frameRatio(frame));

/**
 * The picture: the final screen, its sketch behind it, the note and its arrow. Laid out in `box`
 * (from VisualBox); `bleed` is how far past it the picture may reach.
 */
export function SketchStage({ post, box, bleed = { l: 0, r: 0 }, shot = post.shots[0] }: { post: Post; box: { w: number; h: number }; bleed?: { l: number; r: number }; shot?: Shot }) {
  const { k, flow } = useSize();
  const row = flow === "row";
  const dark = useDark();
  if (!shot) return null;
  const X0 = -bleed.l;
  const W = box.w + bleed.l + bleed.r;
  const tall = post.frame === "phone" || (post.frame === "none" && shot.h > shot.w);
  const r = ratioOf(post.frame, shot);
  const note = post.notes[0] ?? { text: "", x: 0.5, y: 0.3 };
  const text = note.text.trim();
  const left = post.noteSide !== "right";
  const fs0 = (tall || !row ? 46 : 36) * k;
  let device: Rect;
  let sketch: Rect & { rotate: number };
  let region: Rect;
  let align: "left" | "right";
  if (tall) {
    // the phone and the half of the sketch that shows, as big as the height allows, with room for the note
    const noteMin = text ? 250 * k : 0;
    const pw = Math.min((box.h * 0.97) / r, (W - noteMin) / 1.5, W * (text ? 0.46 : 0.6));
    const ph = pw * r;
    const group = pw * 1.48;
    const free = W - group;
    const lead = text ? free * 0.88 : free / 2;
    const x = left ? X0 + lead + 0 : X0 + (free - lead) + pw * 0.48;
    device = { x, y: (box.h - ph) / 2, w: pw, h: ph };
    const sw = pw * 0.94;
    const sh = sw * (19.5 / 9);
    sketch = { x: left ? x + pw * 0.54 : x + pw - pw * 0.54 - sw, y: device.y + ph * 0.03, w: sw, h: sh, rotate: left ? 9 : -9 };
    region = left ? { x: X0, y: 0, w: x - 28 * k - X0, h: box.h } : { x: x + pw + 28 * k, y: 0, w: X0 + W - (x + pw + 28 * k), h: box.h };
    align = left ? "right" : "left";
  } else {
    // a browser: the sketch peeks out over its top corner; the note sits underneath
    const noteH = text ? fs0 * 2.3 + 34 * k : 0;
    const lift = 0.15;
    const bw = Math.min(W * 0.94, (box.h - noteH) / (r + lift));
    const bh = bw * r;
    const top = bw * lift + (box.h - noteH - bh - bw * lift) / 2;
    device = { x: X0 + (W - bw) / 2, y: top, w: bw, h: bh };
    // the sketch shows well above the browser's top corner, label and tape included
    const sw = bw * 0.56;
    const sh = sw * (11 / 16);
    sketch = { x: left ? device.x + bw - sw + bw * 0.04 : device.x - bw * 0.04, y: device.y - bw * lift * 0.95, w: sw, h: sh, rotate: left ? 5 : -5 };
    region = { x: left ? X0 : X0 + W * 0.4, y: device.y + bh + 26 * k, w: W * 0.6, h: box.h - (device.y + bh + 26 * k) };
    align = left ? "left" : "right";
  }

  // the note: as big as fits its space in three lines at most
  const perLine = (fs: number) => Math.max(1, Math.floor(region.w / (fs * 0.45)));
  const linesAt = (fs: number) => wrapCount(text, perLine(fs));
  let fs = fs0;
  while (text && fs > 30 * k && linesAt(fs) > 3) fs -= 2 * k;
  const lines = text ? linesAt(fs) : 0;
  const noteH = lines * fs * 1.02;
  // the arrow's tip: the chosen spot on the screenshot itself
  const scr = screenRect(post.frame, device);
  const tip = mapPoint(shot, scr, clamp01(note.x), clamp01(note.y));
  const noteTop = tall ? clamp(tip.y + device.h * 0.1 - noteH / 2, 0, box.h - noteH) : region.y;
  const textW = Math.min(region.w, Math.max(...wrapLines(text, perLine(fs)).map((l) => l.length)) * fs * 0.45);
  const from = tall
    ? { x: left ? region.x + region.w + 8 * k : region.x - 8 * k, y: noteTop + Math.min(noteH / 2, fs * 0.6) }
    : { x: align === "left" ? region.x + Math.min(textW * 0.5, region.w * 0.4) : region.x + region.w - Math.min(textW * 0.5, region.w * 0.4), y: region.y - 10 * k };
  const kind = tall ? "phone" : "browser";
  return (
    <>
      {/* the sketch, taped, behind the final screen */}
      <div aria-hidden className="absolute" style={{ left: sketch.x, top: sketch.y, width: sketch.w, rotate: `${sketch.rotate}deg` }}>
        <div className="relative">
          <SketchCard title={post.name} kind={kind} />
          <span className={cn("tape absolute z-10", tall ? "-top-[2.5%] left-[28%] h-[7%] w-[44%]" : "-top-[6%] left-[30%] h-[14%] w-[40%]")} style={{ rotate: "-4deg" }} />
        </div>
      </div>
      <Device frame={post.frame} rect={device} shot={shot} post={post} className="z-[2]" />
      {text && (
        <>
          <div className="absolute z-[3] flex" style={{ left: region.x, top: noteTop, width: region.w, justifyContent: align === "right" ? "flex-end" : "flex-start" }}>
            <HandNote text={text} size={fs / k} rotate={-4} align={align} />
          </div>
          <Arrow from={from} to={tip} tone={dark ? "gold" : "red"} bend={left ? -1 : 1} />
        </>
      )}
    </>
  );
}

/** A hand-drawn arrow from a note to the exact spot it's about, curving a little on the way. */
function Arrow({ from, to, tone, bend }: { from: { x: number; y: number }; to: { x: number; y: number }; tone: "red" | "gold"; bend: number }) {
  const { k } = useSize();
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  // stop just short of the spot, so the head doesn't hide it
  const end = { x: to.x - (dx / len) * 10 * k, y: to.y - (dy / len) * 10 * k };
  const c = { x: (from.x + end.x) / 2 + (-dy / len) * len * 0.22 * bend, y: (from.y + end.y) / 2 + (dx / len) * len * 0.22 * bend };
  const a = Math.atan2(end.y - c.y, end.x - c.x);
  const head = 22 * k;
  const wing = (t: number) => `${end.x - head * Math.cos(a + t)} ${end.y - head * Math.sin(a + t)}`;
  const minX = Math.min(from.x, end.x, c.x) - 40 * k;
  const minY = Math.min(from.y, end.y, c.y) - 40 * k;
  const w = Math.max(from.x, end.x, c.x) + 40 * k - minX;
  const h = Math.max(from.y, end.y, c.y) + 40 * k - minY;
  const stroke = tone === "gold" ? "#FFD233" : "#C8373C";
  return (
    <svg aria-hidden className="pointer-events-none absolute z-[4] overflow-visible" style={{ left: minX, top: minY, width: w, height: h }} viewBox={`${minX} ${minY} ${w} ${h}`} fill="none">
      {/* a pale edge keeps the line clear where it crosses the screen */}
      <g stroke="rgba(255,255,255,0.75)" strokeWidth={7 * k} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M ${from.x} ${from.y} Q ${c.x} ${c.y} ${end.x} ${end.y}`} />
        <path d={`M ${wing(0.5)} L ${end.x} ${end.y} L ${wing(-0.5)}`} />
      </g>
      <g stroke={stroke} strokeWidth={3.4 * k} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M ${from.x} ${from.y} Q ${c.x} ${c.y} ${end.x} ${end.y}`} />
        <path d={`M ${wing(0.5)} L ${end.x} ${end.y} L ${wing(-0.5)}`} />
      </g>
    </svg>
  );
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const clamp01 = (v: number) => clamp(Number.isFinite(v) ? v : 0.5, 0, 1);

/** Words wrapped at `per` characters a line (an estimate for laying out the note). */
function wrapLines(text: string, per: number) {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (line && (line + " " + word).length > per) {
      out.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) out.push(line);
  return out.length ? out : [""];
}
const wrapCount = (text: string, per: number) => (text ? wrapLines(text, per).length : 0);
