import { Easing } from "remotion";

/** The site's own tokens (tailwind.config.ts) */
export const C = {
  paper: "#F9F8F4",
  card: "#FFFEFC",
  ink: "#1B2333",
  graphite: "#3A4356",
  muted: "#5B6475",
  pencil: "#8C93A1",
  rule: "#DCE4F0",
  ruleStrong: "#C3CFE2",
  accent: "#1F3A8A",
  accentInk: "#14275E",
  accentSoft: "#DCE5F7",
  crimson: "#B8322A",
  gold: "#FFD233",
  highlighter: "rgba(255, 210, 51, 0.55)",
  margin: "rgba(184, 50, 42, 0.30)",
  kraft: "#E7EBF2",
};

export const F = {
  display: "Fraunces, Glyph, Georgia, serif",
  body: "Quicksand, Glyph, system-ui, sans-serif",
  hand: "Caveat, Glyph, cursive",
};

/** Fraunces as the site sets it */
export const displayStyle = { fontFamily: F.display, fontVariationSettings: '"SOFT" 100, "WONK" 0' } as const;

export const FPS = 30;
export const EASE = Easing.bezier(0.22, 1, 0.36, 1); // the site's "editorial" ease
export const IN_OUT = Easing.bezier(0.65, 0, 0.35, 1); // camera moves
export const SNAP = Easing.bezier(0.6, 0, 0.2, 1); // paper slides
