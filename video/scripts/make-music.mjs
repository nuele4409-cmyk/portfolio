/**
 * Original background music, synthesised here (no samples, no third-party audio): a calm lo-fi
 * groove at 90 BPM in C major (Fmaj9 · Em7 · Dm9 · Cmaj9), about 110 s, written to
 * public/audio/music.mp3. Deterministic (seeded). Replace the file with your own track any time.
 *
 *   npm run music
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const SR = 48000;
const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const BPM = 90;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const BARS = 41;
const LEN = Math.ceil((BARS * BAR + 4) * SR);
const L = new Float32Array(LEN);
const R = new Float32Array(LEN);

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r = rng(7);
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
/** one-pole low-pass, in place */
const onePole = (x, fc) => {
  const a = Math.exp((-2 * Math.PI * fc) / SR);
  let y = 0;
  for (let i = 0; i < x.length; i++) x[i] = y = (1 - a) * x[i] + a * y;
  return x;
};
const hp = (x, fc) => {
  const lo = onePole(Float32Array.from(x), fc);
  for (let i = 0; i < x.length; i++) x[i] -= lo[i];
  return x;
};
function put(buf, t, gain, pan = 0) {
  const s = Math.round(t * SR);
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < buf.length && s + i < LEN; i++) {
    if (s + i < 0) continue;
    L[s + i] += buf[i] * gl;
    R[s + i] += buf[i] * gr;
  }
}

/* ── voices ── */
function keys(m, dur, vel) {
  const n = Math.round((dur + 1.6) * SR);
  const f = hz(m) * (1 + (r() - 0.5) * 0.0015);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.008) * Math.exp(-t / 1.6) * (t > dur ? Math.exp(-(t - dur) / 0.25) : 1);
    const trem = 1 + 0.06 * Math.sin(2 * Math.PI * 4.5 * t);
    b[i] = vel * env * trem * (Math.sin(2 * Math.PI * f * t) + 0.22 * Math.exp(-t / 0.25) * Math.sin(2 * Math.PI * 2 * f * t) + 0.06 * Math.sin(2 * Math.PI * 3 * f * t));
  }
  return b;
}
function pad(ms, dur) {
  const n = Math.round((dur + 1) * SR);
  const b = new Float32Array(n);
  for (const m of ms)
    for (const det of [-0.004, 0.004]) {
      const f = hz(m) * (1 + det);
      let ph = r();
      for (let i = 0; i < n; i++) {
        const t = i / SR;
        ph += f / SR;
        const saw = 2 * (ph - Math.floor(ph)) - 1;
        const env = Math.min(1, t / 1.2) * (t > dur ? Math.max(0, 1 - (t - dur) / 1) : 1);
        b[i] += saw * env * 0.05;
      }
    }
  return onePole(onePole(b, 900), 900);
}
function bass(m, dur) {
  const n = Math.round((dur + 0.1) * SR);
  const f = hz(m);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.01) * Math.exp(-t / 1.2) * Math.min(1, (dur + 0.1 - t) / 0.08);
    b[i] = env * (Math.sin(2 * Math.PI * f * t) + 0.18 * Math.sin(4 * Math.PI * f * t));
  }
  return b;
}
function kick() {
  const n = Math.round(0.45 * SR);
  const b = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (48 + 70 * Math.exp(-t / 0.035)) / SR;
    b[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t / 0.16);
  }
  return b;
}
function snare() {
  const n = Math.round(0.35 * SR);
  const ns = new Float32Array(n);
  for (let i = 0; i < n; i++) ns[i] = (r() * 2 - 1) * Math.exp(-(i / SR) / 0.07);
  onePole(hp(ns, 1200), 6000);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ns[i] = ns[i] * 1.4 + 0.35 * Math.sin(2 * Math.PI * 185 * t) * Math.exp(-t / 0.05);
  }
  return ns;
}
function hat(open) {
  const n = Math.round((open ? 0.2 : 0.06) * SR);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = (r() * 2 - 1) * Math.exp(-(i / SR) / (open ? 0.07 : 0.018));
  return hp(hp(b, 6500), 6500);
}

/* ── arrangement ── */
const CHORDS = [
  { root: 41, notes: [53, 57, 60, 64, 67] }, // Fmaj9
  { root: 40, notes: [52, 55, 59, 62, 67] }, // Em7
  { root: 38, notes: [50, 53, 57, 60, 64] }, // Dm9
  { root: 36, notes: [48, 52, 55, 59, 62] }, // Cmaj9
];
const MELODY = [ // [beat in 4-bar phrase, midi, beats]
  [0.5, 76, 1], [1.5, 74, 0.5], [2, 72, 1.5], [6, 74, 1], [7, 76, 1], [8.5, 72, 1], [9.5, 69, 1.5],
  [12, 71, 0.5], [12.5, 72, 0.5], [13, 74, 2],
];
const K = kick(), S = snare(), HC = hat(false), HO = hat(true);
const swing = (b8) => (b8 % 2 ? BEAT * 0.5 + BEAT * 0.08 : 0);
for (let bar = 0; bar < BARS; bar++) {
  const t0 = bar * BAR;
  const c = CHORDS[bar % 4];
  const intro = bar < 4;
  const breath = bar >= 24 && bar < 28;
  const last = bar === BARS - 1;
  // keys: chord on 1, softer re-hit on the "and" of 3
  c.notes.forEach((m, k) => {
    const pan = (k - 2) * 0.18;
    put(keys(m, last ? BAR * 1.5 : BEAT * 2.4, 0.11), t0 + k * 0.012 + (r() - 0.5) * 0.004, 1, pan);
    if (!last) put(keys(m, BEAT * 1.2, 0.06), t0 + BEAT * 2.5 + swing(1) - BEAT * 0.5 + k * 0.01, 1, pan);
  });
  put(pad(c.notes.slice(0, 4), BAR), t0, intro || breath ? 0.9 : 0.45, 0);
  if (intro) continue;
  // bass
  put(bass(c.root, BEAT * 1.6), t0, 0.32);
  if (!last) put(bass(c.root + (bar % 2 ? 7 : 12), BEAT * 0.9), t0 + BEAT * 2.5 + BEAT * 0.08, 0.22);
  if (last) continue;
  // melody on alternate phrases, once the groove is settled
  const phrase = Math.floor((bar - 4) / 4);
  if (bar >= 8 && phrase % 2 === 1 && !breath)
    for (const [b, m, d] of MELODY) {
      const bt = b - (bar % 4) * 4;
      if (bt >= 0 && bt < 4) put(keys(m + 12, d * BEAT, 0.05), t0 + bt * BEAT + (b % 1 ? BEAT * 0.08 : 0), 1, 0.25);
    }
  // drums
  if (!breath) {
    put(K, t0, 0.55);
    put(K, t0 + BEAT * 2.5 + BEAT * 0.08, 0.35);
    put(S, t0 + BEAT, 0.16, -0.05);
    put(S, t0 + BEAT * 3, 0.16, -0.05);
  }
  for (let e = 0; e < 8; e++) {
    const open = e === 7 && bar % 4 === 3;
    put(open ? HO : HC, t0 + Math.floor(e / 2) * BEAT + swing(e), (e % 2 ? 0.035 : 0.05) * (breath ? 0.6 : 1), 0.3);
  }
}
// vinyl: soft hiss and the odd crackle
for (let i = 0; i < LEN; i++) {
  const h = (r() * 2 - 1) * 0.004;
  const crackle = r() < 0.00012 ? (r() * 2 - 1) * 0.06 : 0;
  L[i] += h + crackle;
  R[i] += h * 0.9 + crackle * 0.7;
}
// warm it up and fade the tail
onePole(L, 9000), onePole(R, 9000);
const tail = Math.round(3 * SR);
for (let i = 0; i < tail; i++) L[LEN - 1 - i] *= i / tail, R[LEN - 1 - i] *= i / tail;
let peak = 0;
for (let i = 0; i < LEN; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.89 / peak;

const wav = Buffer.alloc(44 + LEN * 4);
wav.write("RIFF", 0), wav.writeUInt32LE(36 + LEN * 4, 4), wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16), wav.writeUInt16LE(1, 20), wav.writeUInt16LE(2, 22), wav.writeUInt32LE(SR, 24);
wav.writeUInt32LE(SR * 4, 28), wav.writeUInt16LE(4, 32), wav.writeUInt16LE(16, 34), wav.write("data", 36), wav.writeUInt32LE(LEN * 4, 40);
for (let i = 0; i < LEN; i++) {
  wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4);
  wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4);
}
const tmp = join(tmpdir(), "music-src.wav");
writeFileSync(tmp, wav);
mkdirSync(join(ROOT, "public", "audio"), { recursive: true });
const out = join(ROOT, "public", "audio", "music.mp3");
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-18:TP=-2:LRA=11", "-ar", "48000", "-c:a", "libmp3lame", "-b:a", "256k", out]);
console.log(`· public/audio/music.mp3 (${(LEN / SR).toFixed(1)} s, ${BPM} BPM)`);
