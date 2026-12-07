"use client";

import { Device, HandArrow, HandNote, useSize } from "../kit";
import { fitFrame, mapPoint, screenRect, type Rect } from "../geometry";
import type { Post } from "../model";
import { Head, Shell, shotAt } from "./parts";

/**
 * Feature spotlight: one screen, close up, with two or three handwritten notes pointing at the
 * details. Each note's x/y is the spot on the screenshot its arrow lands on.
 */
export function Spotlight({ post }: { post: Post }) {
  const s = useSize();
  const k = s.k;
  const shot = shotAt(post);
  const notes = post.notes.filter((n) => n.text.trim()).slice(0, 3);
  return (
    <Shell
      post={post}
      textRatio={0.34}
      head={<Head kicker={`Feature · ${post.name}`} title={post.title} sub={post.subtitle} scale={s.flow === "row" ? 1.02 : 0.96} />}
      visual={(box) => {
        if (!shot) return null;
        const gutter = (s.flow === "row" ? 250 : 270) * k;
        // close-up: an unframed shot is cropped near square; a framed one shows the whole screen
        const minAspect = Math.max(0.8, Math.min(1.1, (box.w - gutter) / box.h));
        const opts = { shot, minAspect };
        const one = fitFrame(post.frame, { w: box.w - gutter, h: box.h }, { ...opts, align: "start" });
        const both = fitFrame(post.frame, { w: box.w - 2 * gutter, h: box.h }, opts);
        const twoSides = notes.length > 1 && both.w > one.w * 0.92;
        const f: Rect = twoSides ? { ...both, x: (box.w - both.w) / 2 } : one;
        const scr = screenRect(post.frame, f);
        const placed = notes.map((n, i) => ({ n, i, to: mapPoint(shot, scr, n.x, n.y), right: twoSides ? i % 2 === 1 : true }));
        // spread notes on each side so they never overlap: sort by target height
        const noteH = 120 * k;
        const ys = new Map<number, number>();
        for (const side of [true, false]) {
          const list = placed.filter((p) => p.right === side).sort((a, b) => a.to.y - b.to.y);
          let y = 0;
          for (const p of list) {
            const want = Math.min(Math.max(p.to.y - noteH * 0.6, y), box.h - noteH);
            ys.set(p.i, want);
            y = want + noteH + 26 * k;
          }
        }
        return (
          <>
            <Device frame={post.frame} rect={f} shot={shot} post={post} />
            {placed.map((p) => {
              const y = ys.get(p.i) ?? 0;
              const x0 = p.right ? f.x + f.w + 34 * k : 0;
              const w = p.right ? box.w - x0 : f.x - 34 * k;
              const from = { x: p.right ? x0 - 6 * k : w + 6 * k, y: y + noteH * 0.35 };
              return (
                <div key={p.i}>
                  <HandArrow from={from} to={p.to} w={box.w} h={box.h} bend={p.right ? -0.18 : 0.18} />
                  <div className="absolute flex items-start" style={{ left: x0, top: y, width: w, height: noteH, justifyContent: p.right ? "flex-start" : "flex-end" }}>
                    <HandNote text={p.n.text} size={s.flow === "row" ? 40 : 46} rotate={p.right ? -4 : 4} align={p.right ? "left" : "right"} />
                  </div>
                </div>
              );
            })}
          </>
        );
      }}
    />
  );
}
