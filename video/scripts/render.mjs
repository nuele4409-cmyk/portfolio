/**
 * Full render + audio master.
 *   npm run render            → out/portfolio-tour-16x9.mp4 + out/cover.png
 *   npm run render:vertical   → out/portfolio-tour-9x16.mp4
 *
 * 1. Remotion renders H.264 / yuv420p video with AAC 48 kHz stereo audio (out/raw-*.mp4, git-ignored).
 * 2. Two-pass EBU R128 loudness normalisation to -14 LUFS integrated, true peak ceiling -1.5 dBTP
 *    (a little under -1 so the AAC encode can't push peaks over). The video is re-encoded once to
 *    standard-range yuv420p BT.709 (Remotion's JPEG frames come out full-range yuvj420p, which some
 *    players and upload pipelines handle badly).
 * 3. Measures the result and prints it.
 */
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { BROWSER, makeBundle } from "./bundle.mjs";
import { ROOT, SCENES, TL } from "./timeline.mjs";

const fmt = process.argv[2] === "9x16" ? "9x16" : "16x9";
const id = fmt === "9x16" ? "Tour9x16" : "Tour16x9";
const out = join(ROOT, "out");
mkdirSync(out, { recursive: true });
const raw = join(out, `raw-${fmt}.mp4`);
const final = join(out, `portfolio-tour-${fmt}.mp4`);
const browserExecutable = existsSync(BROWSER) ? BROWSER : null;

const serveUrl = await makeBundle();
const composition = await selectComposition({ serveUrl, id, browserExecutable });

let last = -1;
const t0 = Date.now();
// MASTER_ONLY=1 re-runs just the audio/video master on an existing out/raw-*.mp4
if (!process.env.MASTER_ONLY) await renderMedia({
  serveUrl,
  composition,
  codec: "h264",
  crf: 17,
  pixelFormat: "yuv420p",
  audioCodec: "aac",
  audioBitrate: "320k",
  outputLocation: raw,
  browserExecutable,
  concurrency: Number(process.env.CONCURRENCY || 4),
  imageFormat: "jpeg",
  jpegQuality: 94,
  overwrite: true,
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 20);
    if (p !== last) (last = p), console.log(`· rendering ${Math.round(progress * 100)}%  (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  },
});

/* ── loudness: measure, then apply ── */
const ff = (args) => spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 64 << 20 });
const TARGET = { I: -14, TP: -1.5, LRA: 11 };
const pass1 = ff(["-i", raw, "-af", `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}:print_format=json`, "-f", "null", "-"]).stderr;
const m = JSON.parse(pass1.slice(pass1.lastIndexOf("{"), pass1.lastIndexOf("}") + 1));
console.log(`· measured: ${m.input_i} LUFS, true peak ${m.input_tp} dBTP, LRA ${m.input_lra}`);
const filter =
  `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}:measured_I=${m.input_i}:measured_TP=${m.input_tp}` +
  `:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`;
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", raw, "-map", "0:v", "-map", "0:a",
  "-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p",
  "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-profile:v", "high", "-level", "4.2",
  "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
  "-af", filter, "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", final]);

const check = ff(["-i", final, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr;
const I = check.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop();
const P = check.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop();
const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=codec_name,pix_fmt,width,height,sample_rate,channels,r_frame_rate", "-of", "json", final]).toString());

/* ── cover image for the X post (the hook frame) ── */
if (fmt === "16x9") {
  await renderStill({ serveUrl, composition, frame: TL.coverFrame, output: join(out, "cover.png"), browserExecutable, overwrite: true });
  console.log("· out/cover.png");
}

const mb = (f) => (statSync(f).size / 1048576).toFixed(1) + " MB";
console.log("\n" + final.replace(ROOT + "/", ""));
console.log(`  duration ${(+probe.format.duration).toFixed(2)}s · ${mb(final)} · ${probe.streams.map((s) => (s.width ? `${s.codec_name} ${s.width}x${s.height} ${s.pix_fmt} ${s.r_frame_rate}` : `${s.codec_name} ${s.sample_rate} Hz ${s.channels}ch`)).join(" · ")}`);
console.log(`  loudness ${I?.replace(/\s+/g, " ")} · true ${P?.replace(/\s+/g, " ")}`);
console.log(`  rendered in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
let at = 0;
console.log("\n  scene                 start   length");
for (const [name, dur] of SCENES) {
  console.log(`  ${name.padEnd(20)} ${(at / 30).toFixed(1).padStart(6)}s ${(dur / 30).toFixed(1).padStart(6)}s`);
  at += dur;
}
