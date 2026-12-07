/**
 * Where a device and its screen sit inside a box, worked out from the portfolio's own frames
 * (src/components/mockups/Frames.tsx), so screenshots are never stretched and spotlight arrows
 * land on the right pixel.
 */
import type { Frame, Shot } from "./model";

export type Rect = { x: number; y: number; w: number; h: number };

/* PhoneFrame: 0.9% metal, then 2.35% black glass, then a 440 × 956 screen; the status bar is 5.96% of it */
const PHONE_METAL = 0.009;
const PHONE_GLASS = 0.0235;
const PHONE_BAR = 0.0596;
/* BrowserFrame: a 4.6% (of width) toolbar over a 16:10 page, inside a 1px border */
const BROWSER_BAR = 0.046;

/** Outer height ÷ width of each frame. */
export function frameRatio(frame: Frame, shot?: Pick<Shot, "w" | "h">, minAspect = 0.62) {
  if (frame === "phone") {
    const glass = 1 - 2 * PHONE_METAL;
    const screen = glass * (1 - 2 * PHONE_GLASS);
    return (screen * 956) / 440 + 2 * PHONE_METAL + 2 * PHONE_GLASS * glass;
  }
  if (frame === "browser") return BROWSER_BAR + 0.625 + 0.002;
  // no frame: a print at the screenshot's own shape, cropped no narrower than `minAspect` (w ÷ h)
  const a = shot ? shot.w / shot.h : 16 / 10;
  return 1 / Math.max(a, minAspect);
}

/** The biggest frame that fits in a w × h box, centred (or pinned with `align`). */
export function fitFrame(frame: Frame, box: { w: number; h: number }, opts: { shot?: Shot; minAspect?: number; maxW?: number; align?: "center" | "start" | "end" } = {}): Rect {
  const r = frameRatio(frame, opts.shot, opts.minAspect);
  let w = Math.min(box.w, box.h / r, opts.maxW ?? Infinity);
  w = Math.max(0, Math.floor(w));
  const h = w * r;
  const ax = opts.align === "start" ? 0 : opts.align === "end" ? 1 : 0.5;
  return { x: (box.w - w) * ax, y: (box.h - h) / 2, w, h };
}

/** The visible screenshot area inside a frame placed at `f`. */
export function screenRect(frame: Frame, f: Rect): Rect {
  if (frame === "phone") {
    const glassW = f.w * (1 - 2 * PHONE_METAL);
    const inset = f.w * PHONE_METAL + glassW * PHONE_GLASS;
    const sw = glassW * (1 - 2 * PHONE_GLASS);
    const sh = (sw * 956) / 440;
    return { x: f.x + inset, y: f.y + inset + sh * PHONE_BAR, w: sw, h: sh * (1 - PHONE_BAR) };
  }
  if (frame === "browser") {
    const top = f.w * BROWSER_BAR + 1;
    return { x: f.x + 1, y: f.y + top + 1, w: f.w - 2, h: (f.w - 2) * 0.625 };
  }
  return f;
}

/**
 * Canvas position of the point (u, v) (0–1 across the original screenshot), with the same
 * crop as ShotImage: cover, then `zoom` about the chosen focus.
 */
export function mapPoint(shot: Shot, box: Rect, u: number, v: number) {
  const s = Math.max(box.w / shot.w, box.h / shot.h);
  const rw = shot.w * s;
  const rh = shot.h * s;
  const fx = shot.x / 100;
  const fy = shot.y / 100;
  const px = (box.w - rw) * fx + u * rw;
  const py = (box.h - rh) * fy + v * rh;
  const ox = box.w * fx;
  const oy = box.h * fy;
  return { x: box.x + ox + (px - ox) * shot.zoom, y: box.y + oy + (py - oy) * shot.zoom };
}
