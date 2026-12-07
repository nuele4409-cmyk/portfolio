"use client";

import { Device, NoteArrow, SketchSplit, Stamp, useSize } from "../kit";
import { fitFrame, screenRect } from "../geometry";
import type { Post } from "../model";
import { Head, Shell, shotAt } from "./parts";

/**
 * Now building: the screen is still half pencil sketch ("sketch v0.1"), half the real thing,
 * with a handwritten note at the seam and an IN PROGRESS stamp.
 */
export function NowBuilding({ post }: { post: Post }) {
  const s = useSize();
  const k = s.k;
  const shot = shotAt(post);
  const frame = post.frame === "none" ? "phone" : post.frame;
  const note = post.notes[0]?.text ?? "";
  return (
    <Shell
      post={post}
      head={<Head kicker={`Now building · ${post.name}`} title={post.title} sub={post.subtitle} lines={post.body} />}
      visual={(box) => {
        if (!shot) return null;
        const phone = frame === "phone";
        // a browser keeps a strip above it for the note; a phone leaves room beside it
        const noteH = phone ? 0 : 150 * k;
        const f = fitFrame(frame, { w: box.w, h: box.h - noteH }, { maxW: phone ? box.w * 0.62 : undefined, align: phone && s.flow === "row" ? "end" : "center" });
        f.y += noteH;
        const scr = screenRect(frame, f);
        const seam = phone ? scr.y + (scr.h * post.split) / 100 : 0;
        // in proportion to the device, so a small phone isn't hidden under it
        const stamp = Math.min(210, (f.w * 0.62) / k);
        return (
          <>
            <Device frame={frame} rect={f} post={post} screen={<SketchSplit frame={frame} shot={shot} split={post.split} title={post.name} />} />
            {phone ? (
              // note in the wider gutter, arrow pointing at the seam
              <NoteArrow
                text={note}
                arrow="right"
                style={{ right: box.w - f.x + 4 * k, top: seam - 60 * k, maxWidth: Math.max(160 * k, f.x - 10 * k) }}
              />
            ) : (
              <NoteArrow text={note} arrow="down-right" style={{ left: f.x + scr.w * (post.split / 100) * 0.5, top: 0 }} />
            )}
            {/* low on the real half, so the sketch stays in view */}
            <Stamp text={post.stamp} size={stamp} rotate={-9} style={{ left: Math.min(f.x + f.w - stamp * k * 0.42, box.w - stamp * k), top: Math.min(f.y + f.h - stamp * k * 0.8, box.h - stamp * k) }} />
          </>
        );
      }}
    />
  );
}
