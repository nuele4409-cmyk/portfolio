import React from "react";
import { BAR, BrowserFrame, PhoneFrame, useFmt } from "./common";

export type Dev = { kind: "browser" | "phone"; x: number; y: number; w: number; h: number; cw: number; ch: number; s: number };

/** 16:9 shows the desktop site in a browser window; 9:16 shows the mobile site in a phone */
export function useDevice(opts: { w?: number; y?: number; x?: number } = {}): Dev {
  const { v, W, H } = useFmt();
  if (!v) {
    const w = opts.w ?? 1640;
    const x = opts.x ?? (W - w) / 2;
    const y = opts.y ?? 122;
    const h = H - y + 40;
    return { kind: "browser", x, y, w, h, cw: w, ch: h - BAR, s: w / 1440 };
  }
  const w = opts.w ?? 860;
  const x = opts.x ?? (W - w) / 2;
  const y = opts.y ?? 220;
  const { sw, sh, h } = PhoneFrame.screen(w);
  return { kind: "phone", x, y, w, h, cw: sw, ch: sh, s: sw / 375 };
}

export function Device({ d, path, children, style }: { d: Dev; path?: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return d.kind === "browser" ? (
    <BrowserFrame x={d.x} y={d.y} w={d.w} h={d.h} path={path} style={style}>
      {children}
    </BrowserFrame>
  ) : (
    <PhoneFrame x={d.x} y={d.y} w={d.w} style={style}>
      {children}
    </PhoneFrame>
  );
}
