/**
 * Procedural sound effects for the video: no samples, every sound is synthesised here from noise,
 * filters and envelopes, then written as 48 kHz stereo 16-bit WAV to public/audio/sfx/.
 *
 *   npm run sfx
 *
 * Deterministic (seeded), so re-running gives byte-identical files.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SR = 48000;
const OUT = join(dirname(dirname(fileURLToPath(import.meta.url))), "public", "audio", "sfx");
mkdirSync(OUT, { recursive: true });

/* ── tiny DSP kit ── */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const N = (sec) => Math.round(sec * SR);
const noise = (n, r) => Float32Array.from({ length: n }, () => r() * 2 - 1);

/** RBJ biquad; `fc` may be a number or a function of the sample index (for sweeps) */
function biquad(x, type, fc, q = 0.707) {
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  let b0, b1, b2, a1, a2;
  const set = (f) => {
    const w = (2 * Math.PI * Math.min(f, SR * 0.45)) / SR;
    const c = Math.cos(w), al = Math.sin(w) / (2 * q);
    let B0, B1, B2;
    if (type === "lp") (B0 = (1 - c) / 2), (B1 = 1 - c), (B2 = (1 - c) / 2);
    else if (type === "hp") (B0 = (1 + c) / 2), (B1 = -(1 + c)), (B2 = (1 + c) / 2);
    else (B0 = al), (B1 = 0), (B2 = -al); // band-pass (constant peak gain)
    const A0 = 1 + al;
    b0 = B0 / A0; b1 = B1 / A0; b2 = B2 / A0; a1 = (-2 * c) / A0; a2 = (1 - al) / A0;
  };
  const dyn = typeof fc === "function";
  if (!dyn) set(fc);
  for (let i = 0; i < x.length; i++) {
    if (dyn && i % 16 === 0) set(fc(i));
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
const mul = (x, env) => x.map((v, i) => v * env(i / SR, i));
const add = (a, b, gain = 1, at = 0) => {
  const out = new Float32Array(Math.max(a.length, at + b.length));
  out.set(a);
  for (let i = 0; i < b.length; i++) out[at + i] += b[i] * gain;
  return out;
};
const sine = (n, f, phase = 0) => {
  const y = new Float32Array(n);
  let p = phase;
  for (let i = 0; i < n; i++) {
    y[i] = Math.sin(p);
    p += (2 * Math.PI * (typeof f === "function" ? f(i / SR) : f)) / SR;
  }
  return y;
};
const fade = (x, inMs = 2, outMs = 8) => {
  const a = N(inMs / 1000), b = N(outMs / 1000);
  return x.map((v, i) => v * Math.min(1, i / Math.max(1, a), (x.length - i) / Math.max(1, b)));
};
const peak = (x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const norm = (x, db) => {
  const g = Math.pow(10, db / 20) / (peak(x) || 1);
  return x.map((v) => v * g);
};

function writeWav(name, L, R = L) {
  const n = L.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  const s = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(s(L[i]), 44 + i * 4);
    buf.writeInt16LE(s(R[i]), 46 + i * 4);
  }
  writeFileSync(join(OUT, name), buf);
  console.log("·", name, `${(n / SR).toFixed(2)}s`);
}
/** equal-power pan; `pan(t)` in -1..1 */
const stereo = (x, pan) => {
  const L = new Float32Array(x.length), R = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const p = (typeof pan === "function" ? pan(i / x.length) : pan) * 0.5 + 0.5;
    L[i] = x[i] * Math.cos((p * Math.PI) / 2);
    R[i] = x[i] * Math.sin((p * Math.PI) / 2);
  }
  return [L, R];
};

/* ── whoosh: band-passed noise sweeping up then settling, panned across ── */
{
  const r = rng(11), len = N(0.5);
  let x = noise(len, r);
  x = biquad(x, "bp", (i) => 350 + 2600 * Math.sin(Math.PI * Math.min(1, i / len) * 0.9), 0.9);
  x = biquad(x, "lp", 5200);
  x = mul(x, (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t / 0.5)), 1.6));
  x = norm(fade(x, 5, 40), -4);
  writeWav("whoosh.wav", ...stereo(x, (p) => -0.55 + 1.1 * p));
}

/* ── click: a mouse button, press and release ── */
{
  const r = rng(23);
  const tap = (f, dec, g) => {
    const len = N(0.03);
    const n = biquad(noise(len, r), "hp", 1800);
    const s = sine(len, f);
    return mul(add(n, s, 0.6), (t) => g * Math.exp(-t / dec));
  };
  let x = add(tap(2600, 0.0022, 1), tap(3400, 0.0016, 0.55), 1, N(0.055));
  x = add(x, new Float32Array(N(0.04)));
  x = norm(fade(x, 0.3, 10), -6);
  writeWav("click.wav", ...stereo(x, 0.05));
}

/* ── paper rustle: crackle grains over a soft bed ── */
{
  const r = rng(37), len = N(0.65);
  let bed = biquad(biquad(noise(len, r), "bp", 2400, 0.6), "hp", 700);
  bed = mul(bed, (t) => 0.18 * Math.sin(Math.PI * Math.min(1, t / 0.65)));
  let x = bed;
  for (let k = 0; k < 70; k++) {
    const at = Math.floor(Math.pow(r(), 0.8) * (len - N(0.02)));
    const g = N(0.002 + r() * 0.008);
    const grain = mul(biquad(noise(g, r), "bp", 1800 + r() * 4500, 1.4), (t, i) => Math.sin((Math.PI * i) / g) * (0.3 + r() * 0.7));
    x = add(x, grain, 0.9 * Math.sin(Math.PI * (at / len)), at);
  }
  x = norm(fade(x, 4, 60), -5);
  writeWav("rustle.wav", ...stereo(x, (p) => 0.25 - 0.5 * p));
}

/* ── pencil scratch: high band-passed noise in stroke rhythm, plus grit ── */
const pencil = (seconds, seed, strokesPerSec) => {
  const r = rng(seed), len = N(seconds);
  let x = biquad(biquad(noise(len, r), "bp", 4200, 0.8), "hp", 1500);
  const jit = Array.from({ length: 64 }, () => 0.6 + r() * 0.4);
  x = mul(x, (t) => {
    const ph = t * strokesPerSec;
    const stroke = Math.pow(Math.abs(Math.sin(Math.PI * ph)), 0.6) * jit[Math.floor(ph) % 64];
    return stroke * Math.min(1, t / 0.02) * Math.min(1, (seconds - t) / 0.06);
  });
  for (let k = 0; k < seconds * 160; k++) {
    const at = Math.floor(r() * (len - 60));
    const imp = biquad(noise(40, r), "hp", 3000);
    x = add(x, imp, 0.25 * r(), at);
  }
  return norm(fade(x, 2, 30), -7);
};
writeWav("pencil.wav", ...stereo(pencil(0.75, 41, 6.5), 0.1));
writeWav("pencil-tick.wav", ...stereo(pencil(0.28, 43, 4), 0.15));

/* ── stamp thud: low body with a pitch drop, a paper slap on top ── */
{
  const r = rng(53), len = N(0.6);
  let body = sine(len, (t) => 48 + 70 * Math.exp(-t / 0.03));
  body = mul(body, (t) => Math.exp(-t / 0.13) * Math.min(1, t / 0.002));
  let slap = biquad(noise(N(0.07), r), "bp", 1300, 0.7);
  slap = mul(slap, (t) => Math.exp(-t / 0.012));
  let thump = biquad(noise(N(0.12), r), "lp", 260);
  thump = mul(thump, (t) => Math.exp(-t / 0.03));
  let x = add(add(body, slap, 0.55), thump, 1.4);
  x = norm(fade(x, 0.2, 80), -2);
  writeWav("thud.wav", ...stereo(x, 0));
}

/* ── count tick: a soft wooden tick for number count-ups ── */
{
  const len = N(0.06);
  let x = add(sine(len, 1850), sine(len, 3700), 0.25);
  x = mul(x, (t) => Math.exp(-t / 0.009) * Math.min(1, t / 0.0006));
  x = norm(fade(x, 0.2, 10), -12);
  writeWav("tick.wav", ...stereo(x, 0));
}

writeFileSync(
  join(OUT, "SOURCES.md"),
  `# Sound effects

Every file in this folder is synthesised by \`scripts/make-sfx.mjs\` (run \`npm run sfx\`).
No recordings or third-party samples are used, so there is nothing to license: treat them as CC0.

| File | What it is | How it's made |
| --- | --- | --- |
| whoosh.wav | soft transition whoosh (0.5s) | white noise through a band-pass sweeping 350 Hz → ~2.9 kHz, panned left to right |
| click.wav | cursor click, press + release | two high-passed noise taps with short damped sines (2.6 / 3.4 kHz) |
| rustle.wav | paper rustle for page turns | 70 band-passed noise grains over a soft filtered-noise bed |
| pencil.wav | pencil scratch for handwritten labels | high band-passed noise in a stroke rhythm, plus grit impulses |
| pencil-tick.wav | short pencil scratch for checkbox ticks | as pencil.wav, 0.28s |
| thud.wav | rubber-stamp slam | 48 Hz sine with a pitch drop, low-passed thump and a band-passed paper slap |
| tick.wav | soft tick for number count-ups | 1.85 kHz sine + octave, 9 ms decay |
`,
);
