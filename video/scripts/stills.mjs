/**
 * Renders the busiest frames as PNG stills (out/stills/) for checking text sharpness, clipping and
 * caption placement before the full render.  `npm run stills` (add `9x16` for the vertical cut).
 */
import { renderStill, selectComposition } from "@remotion/renderer";
import { existsSync } from "node:fs";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { makeBundle, BROWSER } from "./bundle.mjs";
import { ROOT, START, TL } from "./timeline.mjs";

const fmt = process.argv[2] === "9x16" ? "9x16" : "16x9";
const id = fmt === "9x16" ? "Tour9x16" : "Tour16x9";
const extra = process.argv.slice(3).map(Number).filter((n) => !Number.isNaN(n));
const frames = extra.length
  ? extra.map((f) => [`frame-${f}`, f])
  : [
      ["1-hook", TL.coverFrame],
      ["2-work-flip", START["04"] + 54],
      ["3-margin-notes-board", START["07"] + 205],
      ["4-stamp-slam", START["08"] + 139],
      ["5-end-card", START["13"] + 150],
    ];
const out = join(ROOT, "out", "stills");
mkdirSync(out, { recursive: true });
const serveUrl = await makeBundle();
const composition = await selectComposition({ serveUrl, id, browserExecutable: existsSync(BROWSER) ? BROWSER : null });
for (const [name, frame] of frames) {
  const file = join(out, `${fmt}-${name}.png`);
  await renderStill({ serveUrl, composition, frame, output: file, browserExecutable: existsSync(BROWSER) ? BROWSER : null, overwrite: true });
  console.log("·", file, `(frame ${frame})`);
}
