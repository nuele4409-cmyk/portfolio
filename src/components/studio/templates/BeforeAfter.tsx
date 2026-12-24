"use client";

import { SketchCard } from "@/components/mockups/ProjectVisual";
import { ARROWS } from "@/components/ui/Annotation";
import { Device, HandNote, useSize } from "../kit";
import { fitFrame, type Rect } from "../geometry";
import type { Frame, Post, Shot } from "../model";
import { Head, Shell } from "./parts";

/** Height ÷ width of the sketch card (the site's: 9:19.5 phone, 16:11 browser). */
const sketchRatio = (f: Frame) => (f === "phone" ? 19.5 / 9 : 11 / 16);

/**
 * Before / after: two screens labelled by hand. With one screenshot, "before" is the pencil
 * sketch it started as (sketch v0.1), so every project has a before.
 */
export function BeforeAfter({ post }: { post: Post }) {
  const s = useSize();
  const [a, b] = post.shots.length >= 2 ? [post.shots[0], post.shots[1]] : [undefined, post.shots[0]];
  return (
    <Shell
      post={post}
      flow="stack"
      head={<Head kicker={`Before / after · ${post.name}`} title={post.title} sub={post.subtitle} scale={s.flow === "row" ? 0.62 : 0.94} />}
      visual={(box) => <PairVisual post={post} box={box} a={a} b={b} beforeLabel={post.beforeLabel} afterLabel={post.afterLabel} />}
    />
  );
}

/**
 * The pair: "before" (a screenshot, or the pencil sketch it started as) and "after", side by side or
 * stacked (whichever shows them bigger), labelled by hand with an arrow between. Shared with the
 * carousel's "Sketch to final" slide.
 */
export function PairVisual({ post, box, a, b, beforeLabel, afterLabel }: { post: Post; box: { w: number; h: number }; a?: Shot; b?: Shot; beforeLabel: string; afterLabel: string }) {
  const s = useSize();
  const k = s.k;
  const frame: Frame = post.frame === "none" ? (b && b.h > b.w ? "phone" : "browser") : post.frame;
    if (!b) return null;
    // labels set to fit above their screen on one line
    const longest = Math.max(beforeLabel.length, afterLabel.length, 6);
    const gap = 70 * k;
    const roughW = s.flow === "row" ? (box.w - gap) / 2 : box.w;
    let labelSize = Math.min(52, roughW / k / (longest * 0.42), s.flow === "row" ? 44 : 52);
    const labelH = labelSize * 1.35 * k;
    const ratio = Math.max(sketchRatio(frame), fitFrame(frame, { w: 100, h: 1e6 }, { shot: b }).h / 100);
    // side by side or stacked: whichever gives the bigger screens
    const sideW = Math.min((box.w - gap) / 2, (box.h - labelH) / ratio);
    const stackW = Math.min(box.w, (box.h - 2 * labelH - gap) / 2 / ratio);
    const side = sideW >= stackW;
    const w = Math.floor(side ? sideW : stackW);
    const h = w * ratio;
    // narrow screens side by side: each label gets its screen's width plus half the gap, no more
    if (side) labelSize = Math.min(labelSize, (w + gap * 0.8) / k / (longest * 0.44));
    const slots: Rect[] = side
      ? [0, 1].map((i) => ({ x: (box.w - 2 * w - gap) / 2 + i * (w + gap), y: labelH + (box.h - labelH - h) / 2, w, h }))
      : [0, 1].map((i) => ({ x: (box.w - w) / 2, y: (box.h - 2 * (h + labelH) - gap) / 2 + labelH + i * (h + labelH + gap), w, h }));
    const label = (r: Rect, text: string, i: number) => (
      <div className="absolute flex items-end justify-center" style={{ left: r.x - (side ? gap * 0.4 : 40 * k), width: r.w + (side ? gap * 0.8 : 80 * k), top: r.y - labelH - 6 * k, height: labelH }}>
        <HandNote text={text} size={labelSize} rotate={i ? 3 : -4} align="center" className="whitespace-nowrap" />
      </div>
    );
    const fit = (r: Rect) => {
      const f = fitFrame(frame, { w: r.w, h: r.h }, { shot: b });
      return { ...f, x: r.x + f.x, y: r.y + f.y };
    };
    return (
      <>
        {a ? (
          <Device frame={frame} rect={fit(slots[0])} shot={a} post={post} />
        ) : (
          <div className="absolute" style={{ left: slots[0].x, top: slots[0].y + (slots[0].h - slots[0].w * sketchRatio(frame)) / 2, width: slots[0].w, rotate: "-2deg" }}>
            <SketchCard title={post.name} kind={frame === "phone" ? "phone" : "browser"} />
          </div>
        )}
        <Device frame={frame} rect={fit(slots[1])} shot={b} post={post} />
        {label(slots[0], beforeLabel, 0)}
        {label(slots[1], afterLabel, 1)}
        {/* the arrow between them */}
        <svg aria-hidden className="absolute text-crimson" viewBox="0 0 90 40" fill="none"
          style={side
            ? { left: slots[0].x + w + gap / 2 - 50 * k, top: slots[0].y + h / 2 - 22 * k, width: 100 * k, height: 44 * k }
            : { left: box.w / 2 - 50 * k, top: slots[1].y - labelH - gap / 2 - 22 * k, width: 100 * k, height: 44 * k, rotate: "90deg" }}>
          <path d={ARROWS.right.d} stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
          <path d={ARROWS.right.head} stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </>
    );
}
