/**
 * Audio-only refresh: re-renders just the soundtrack (music + SFX + voiceover, with ducking) and
 * swaps it into the already-rendered out/portfolio-tour-*.mp4, video stream copied untouched.
 * Use after adding or changing public/audio/music.mp3 or voiceover.mp3 — about a minute instead
 * of a full render.
 *
 *   npm run remix            (both cuts that exist)
 *   npm run remix -- 16x9    (one cut)
 */
import { renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, renameSync, statSync } from "node:fs";
import { join } from "node:path";
import { BROWSER, makeBundle } from "./bundle.mjs";
import { ROOT } from "./timeline.mjs";

const fmts = process.argv[2] ? [process.argv[2]] : ["16x9", "9x16"];
const out = join(ROOT, "out");
const browserExecutable = existsSync(BROWSER) ? BROWSER : null;
const serveUrl = await makeBundle();
const ff = (args) => spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 64 << 20 });

for (const fmt of fmts) {
  const final = join(out, `portfolio-tour-${fmt}.mp4`);
  if (!existsSync(final)) { console.log(`· skip ${fmt}: no ${final}`); continue; }
  const composition = await selectComposition({ serveUrl, id: fmt === "9x16" ? "Tour9x16" : "Tour16x9", browserExecutable });
  const wav = join(out, `mix-${fmt}.wav`);
  await renderMedia({ serveUrl, composition, codec: "wav", outputLocation: wav, browserExecutable, overwrite: true });
  const p1 = ff(["-i", wav, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]).stderr;
  const m = JSON.parse(p1.slice(p1.lastIndexOf("{"), p1.lastIndexOf("}") + 1));
  const filter = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`;
  const tmp = join(out, `remix-${fmt}.mp4`);
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", final, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
    "-af", filter, "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-shortest", "-movflags", "+faststart", tmp]);
  renameSync(tmp, final);
  const check = ff(["-i", final, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr;
  console.log(`· ${fmt}: ${(statSync(final).size / 1048576).toFixed(1)} MB · ${check.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop()} · true ${check.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop()}`);
}
