"use client";

import type { ReactNode } from "react";
import { BodyLines, contentBox, FitScale, FitTitle, Kicker, Mat, PostCanvas, Signature, Sub, useSize, useTheme, VisualBox } from "../kit";
import type { Post, Size } from "../model";

/** Headline limits per size: bigger canvases get bigger type, never more than `lines` lines. */
export function titleSpec(s: Size, scale = 1) {
  const k = s.k * scale;
  switch (s.id) {
    case "landscape":
      return { max: 64 * k, min: 40 * k, lines: 3 };
    case "square":
      return { max: 78 * k, min: 50 * k, lines: 3 };
    case "portrait":
      return { max: 86 * k, min: 54 * k, lines: 3 };
    case "story":
      return { max: 96 * k, min: 60 * k, lines: 4 };
  }
}

/** Kicker, headline, subtitle and proof lines: the text block every template starts with. */
export function Head({ kicker, title, sub, lines, scale = 1, after, className }: { kicker: string; title: string; sub?: string; lines?: string[]; scale?: number; after?: ReactNode; className?: string }) {
  const s = useSize();
  const k = s.k;
  const t = titleSpec(s, scale);
  return (
    <div className={className}>
      <Kicker>{kicker}</Kicker>
      <FitTitle text={title || " "} {...t} style={{ marginTop: 18 * k }} />
      {sub?.trim() && <Sub className="mt-[0.6em] max-w-[34ch]" size={s.id === "story" ? 36 : 32}>{sub}</Sub>}
      {lines && lines.some((l) => l.trim()) && <BodyLines lines={lines} className="mt-[1em]" size={s.id === "story" ? 33 : s.id === "landscape" ? 24 : 29} />}
      {after}
    </div>
  );
}

/**
 * The page every template is laid out on: words beside the picture on landscape, above it on
 * the taller sizes; signature at the bottom; everything inside the safe area.
 */
export function Shell({
  post,
  head,
  visual,
  textRatio = 0.44,
  overlay,
  headClassName = "",
  flow,
  fill = false,
}: {
  post: Post;
  head: ReactNode;
  visual: (box: { w: number; h: number }) => ReactNode;
  textRatio?: number;
  overlay?: ReactNode;
  headClassName?: string;
  /** Override the size's own flow (e.g. two screens read better under the words on landscape) */
  flow?: "row" | "stack";
  /** The head fills its column itself (it lays out its own height); skip the fit guard */
  fill?: boolean;
}) {
  const s = useSize();
  const c = contentBox(s);
  const row = (flow ?? s.flow) === "row";
  const theme = useTheme();
  const gap = (row ? 64 : 40) * s.k;
  return (
    <PostCanvas>
      <div className="absolute flex" style={{ left: c.x, top: c.y, width: c.w, height: c.h, flexDirection: row ? "row" : "column", gap }}>
        <div className={`flex shrink-0 flex-col ${headClassName}`} style={row ? { width: c.w * textRatio } : undefined}>
          {fill ? head : row ? <FitScale className="flex-1">{head}</FitScale> : <FitScale limit={c.h * 0.6}>{head}</FitScale>}
        </div>
        {/* on the cream page the screens sit on a kraft mat, as on the site's project spreads */}
        {theme === "paper" ? (
          <Mat className="min-h-0 min-w-0 flex-1" style={{ padding: (s.id === "landscape" ? 26 : 40) * s.k }}>
            <VisualBox className="h-full w-full">{visual}</VisualBox>
          </Mat>
        ) : (
          <VisualBox className="flex-1">{visual}</VisualBox>
        )}
      </div>
      {overlay}
      <Signature post={post} />
    </PostCanvas>
  );
}

/** A screenshot slot: the shot at `i`, or the first one. */
export const shotAt = (post: Post, i = 0) => post.shots[i] ?? post.shots[0];
