/**
 * Christmas pieces, drawn as flat SVG in the notebook's colours: the Santa hat, baubles, holly,
 * fairy lights, snow, a candy cane and the wrapped gift. Each takes a box in px and fills it.
 */
import type { CSSProperties } from "react";

export const XMAS = {
  red: "#C8373C",
  redDark: "#9E262C",
  green: "#2F7D5B",
  greenDark: "#215C42",
  gold: "#FFD233",
  goldDark: "#D9A21B",
  cream: "#FBFAF6",
  fur: "#F1EFE8",
  navy: "#1F3A8A",
  navyDark: "#14275E",
};

type Box = { x: number; y: number; w: number; h?: number; rotate?: number; style?: CSSProperties; className?: string };

const place = ({ x, y, w, h, rotate = 0, style }: Box, ratio: number): CSSProperties => ({
  position: "absolute",
  left: x,
  top: y,
  width: w,
  height: h ?? w * ratio,
  transform: rotate ? `rotate(${rotate}deg)` : undefined,
  ...style,
});

/** Same numbers every render, so the snow and lights never jump between preview and file. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A Santa hat flopping to the right, fur band and pompom. */
export function SantaHat(props: Box) {
  return (
    <svg aria-hidden viewBox="0 0 120 96" className={props.className} style={place(props, 96 / 120)}>
      <path d="M12 74 C 20 42, 44 12, 72 9 C 93 7, 106 22, 107 41 C 99 31, 89 31, 85 41 C 81 53, 88 64, 97 74 Z" fill={XMAS.red} />
      <path d="M72 9 C 93 7, 106 22, 107 41 C 99 31, 89 31, 85 41 C 81 53, 88 64, 97 74 L 80 74 C 74 58, 76 40, 84 26 C 80 18, 76 13, 72 9 Z" fill={XMAS.redDark} opacity="0.55" />
      <path d="M30 40 C 40 26, 52 18, 64 15" stroke="#fff" strokeOpacity="0.22" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="107" cy="44" r="11" fill={XMAS.cream} />
      <circle cx="104" cy="41" r="4" fill="#fff" opacity="0.8" />
      <circle cx="110" cy="49" r="5" fill={XMAS.fur} />
      <rect x="4" y="68" width="104" height="22" rx="11" fill={XMAS.cream} />
      {[14, 28, 42, 56, 70, 84, 98].map((cx, i) => (
        <circle key={cx} cx={cx} cy={i % 2 ? 84 : 75} r="4.5" fill={XMAS.fur} />
      ))}
    </svg>
  );
}

const BAUBLE = { red: [XMAS.red, "#E25B5F", XMAS.redDark], gold: [XMAS.gold, "#FFE68A", XMAS.goldDark], green: [XMAS.green, "#4FA37E", XMAS.greenDark], cream: [XMAS.cream, "#FFFFFF", "#D8D3C4"] } as const;

/** A bauble on its string. `drop` is the string's length above it, in px. */
export function Bauble({ color = "red", drop = 0, mark, ...box }: Box & { color?: keyof typeof BAUBLE; drop?: number; mark?: string }) {
  const [base, light, dark] = BAUBLE[color];
  const id = `b-${color}-${Math.round(box.x)}-${Math.round(box.y)}`;
  const ink = color === "gold" || color === "cream" ? XMAS.navy : XMAS.cream;
  return (
    <div aria-hidden className={box.className} style={{ ...place(box, 1.2), height: box.w * 1.2 + drop, top: box.y - drop }}>
      <div className="absolute left-1/2 top-0 -translate-x-1/2" style={{ width: Math.max(1.5, box.w * 0.02), height: drop + box.w * 0.12, background: "rgba(255,210,51,0.75)" }} />
      <svg viewBox="0 0 100 120" className="absolute left-0" style={{ top: drop, width: box.w, height: box.w * 1.2 }}>
        <defs>
          <radialGradient id={id} cx="35%" cy="38%" r="70%">
            <stop offset="0" stopColor={light} />
            <stop offset="0.55" stopColor={base} />
            <stop offset="1" stopColor={dark} />
          </radialGradient>
        </defs>
        <circle cx="50" cy="8" r="5" fill="none" stroke={XMAS.goldDark} strokeWidth="2.5" />
        <rect x="38" y="11" width="24" height="13" rx="3" fill={XMAS.gold} />
        <path d="M42 12 V23 M48 12 V23 M54 12 V23" stroke={XMAS.goldDark} strokeWidth="1.6" />
        <circle cx="50" cy="70" r="46" fill={`url(#${id})`} />
        {/* a band of the notebook's zigzag across the middle */}
        <path d="M6 66 L14 58 L22 66 L30 58 L38 66 L46 58 L54 66 L62 58 L70 66 L78 58 L86 66 L94 58" stroke={ink} strokeOpacity="0.55" strokeWidth="3" fill="none" strokeLinejoin="round" />
        <path d="M6 80 Q 50 88 94 80" stroke={ink} strokeOpacity="0.4" strokeWidth="2.5" fill="none" />
        {mark && (
          <text x="50" y="104" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700" fontSize="15" fill={ink} fillOpacity="0.8">
            {mark}
          </text>
        )}
        <ellipse cx="33" cy="48" rx="11" ry="16" fill="#fff" opacity="0.35" transform="rotate(30 33 48)" />
        <circle cx="28" cy="40" r="4" fill="#fff" opacity="0.7" />
      </svg>
    </div>
  );
}

/** One spiky holly leaf from (0,0) to (len,0), as a path. */
function leaf(len: number, wid: number, spikes = 4) {
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= spikes * 2; i++) {
    const t = i / (spikes * 2);
    const bulge = Math.sin(Math.PI * t) * wid;
    const inset = i % 2 ? 0.62 : 1;
    top.push(`${(t * len).toFixed(1)} ${(-bulge * inset).toFixed(1)}`);
    bot.unshift(`${(t * len).toFixed(1)} ${(bulge * inset).toFixed(1)}`);
  }
  return `M ${top.join(" L ")} L ${bot.join(" L ")} Z`;
}

/** A sprig: two holly leaves and three berries. */
export function Holly(props: Box & { flip?: boolean }) {
  const l = leaf(70, 20);
  return (
    <svg aria-hidden viewBox="0 0 150 100" className={props.className} style={{ ...place(props, 100 / 150), transform: `${props.rotate ? `rotate(${props.rotate}deg)` : ""} ${props.flip ? "scaleX(-1)" : ""}`.trim() || undefined }}>
      <g transform="translate(72 58) rotate(-160)">
        <path d={l} fill={XMAS.green} />
        <path d="M0 0 L 66 0" stroke={XMAS.greenDark} strokeWidth="2.5" />
      </g>
      <g transform="translate(78 58) rotate(-25)">
        <path d={l} fill="#3A8F69" />
        <path d="M0 0 L 66 0" stroke={XMAS.greenDark} strokeWidth="2.5" />
      </g>
      {[
        [70, 60],
        [84, 64],
        [76, 74],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="9" fill="#D63A3A" />
          <circle cx={cx - 3} cy={cy - 3} r="2.6" fill="#fff" opacity="0.75" />
        </g>
      ))}
    </svg>
  );
}

/** Fairy lights draped across `w` px, hanging from `pins` points along the top. */
export function Lights({ x, y, w, sag, pins = 4, bulb, seed = 3, style }: { x: number; y: number; w: number; sag: number; pins?: number; bulb: number; seed?: number; style?: CSSProperties }) {
  const colours = [XMAS.gold, "#F26B5B", "#7BD389", "#FFF3C4", "#7FB2FF"];
  const span = w / pins;
  const path: string[] = [`M 0 0`];
  const bulbs: { x: number; y: number; a: number; c: string }[] = [];
  const rnd = seeded(seed);
  const per = Math.max(3, Math.round(span / (bulb * 2.4)));
  for (let p = 0; p < pins; p++) {
    const x0 = p * span;
    path.push(`Q ${x0 + span / 2} ${sag * 2} ${x0 + span} 0`);
    for (let i = 1; i < per; i++) {
      const t = i / per;
      // point and slope on the quadratic (0,0) → (span/2, 2·sag) → (span, 0)
      const bx = x0 + span * t;
      const by = 4 * sag * t * (1 - t);
      const slope = (4 * sag * (1 - 2 * t)) / span;
      const a = (Math.atan(slope) * 180) / Math.PI + (rnd() - 0.5) * 24;
      bulbs.push({ x: bx, y: by, a, c: colours[(p * per + i) % colours.length] });
    }
  }
  return (
    <svg aria-hidden className="absolute overflow-visible" style={{ left: x, top: y, width: w, height: sag * 2 + bulb * 2, ...style }} viewBox={`0 0 ${w} ${sag * 2 + bulb * 2}`}>
      <defs>
        <filter id={`glow-${seed}`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation={bulb * 0.45} />
        </filter>
      </defs>
      <path d={path.join(" ")} stroke="#0D1A40" strokeWidth={Math.max(2, bulb * 0.12)} fill="none" />
      {bulbs.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.a})`}>
          <ellipse cx="0" cy={bulb * 0.95} rx={bulb * 0.75} ry={bulb * 0.95} fill={b.c} opacity="0.55" filter={`url(#glow-${seed})`} />
          <rect x={-bulb * 0.22} y="0" width={bulb * 0.44} height={bulb * 0.36} rx={bulb * 0.08} fill="#2A3346" />
          <ellipse cx="0" cy={bulb * 0.95} rx={bulb * 0.36} ry={bulb * 0.6} fill={b.c} />
          <ellipse cx={-bulb * 0.1} cy={bulb * 0.75} rx={bulb * 0.09} ry={bulb * 0.2} fill="#fff" opacity="0.7" />
        </g>
      ))}
    </svg>
  );
}

/** Snow over a `w`×`h` area, avoiding nothing: keep it light and behind the words. */
export function Snow({ w, h, count, size, seed = 7, opacity = 0.75 }: { w: number; h: number; count: number; size: number; seed?: number; opacity?: number }) {
  const rnd = seeded(seed);
  const flakes = Array.from({ length: count }, () => ({ x: rnd() * w, y: rnd() * h, r: (0.35 + rnd() * 0.65) * size, star: rnd() < 0.28, rot: rnd() * 60 }));
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {flakes.map((f, i) =>
        f.star ? (
          <g key={i} transform={`translate(${f.x} ${f.y}) rotate(${f.rot})`} stroke="#fff" strokeOpacity={opacity} strokeWidth={Math.max(1.2, f.r * 0.18)} strokeLinecap="round">
            {[0, 60, 120].map((a) => (
              <path key={a} d={`M ${-f.r * 1.6} 0 L ${f.r * 1.6} 0 M ${f.r * 0.9} ${-f.r * 0.5} L ${f.r * 1.3} 0 L ${f.r * 0.9} ${f.r * 0.5} M ${-f.r * 0.9} ${-f.r * 0.5} L ${-f.r * 1.3} 0 L ${-f.r * 0.9} ${f.r * 0.5}`} transform={`rotate(${a})`} fill="none" />
            ))}
          </g>
        ) : (
          <circle key={i} cx={f.x} cy={f.y} r={f.r * 0.55} fill="#fff" opacity={opacity * (0.5 + (i % 3) * 0.2)} />
        ),
      )}
    </svg>
  );
}

/** A candy cane, red stripes on white. */
export function CandyCane(props: Box) {
  const d = "M 30 112 L 30 38 C 30 14, 70 14, 70 38 L 70 46";
  return (
    <svg aria-hidden viewBox="0 0 100 120" className={props.className} style={place(props, 1.2)}>
      <path d={d} stroke="#E9E4D8" strokeWidth="19" fill="none" strokeLinecap="round" transform="translate(2 3)" opacity="0.35" />
      <path d={d} stroke={XMAS.cream} strokeWidth="17" fill="none" strokeLinecap="round" />
      <path d={d} stroke={XMAS.red} strokeWidth="17" fill="none" strokeDasharray="9 10" />
      <path d="M 26 110 L 26 40 C 26 22, 44 16, 56 20" stroke="#fff" strokeOpacity="0.45" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** A gold star, slightly hand-drawn. */
export function Star(props: Box) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={props.className} style={place(props, 1)}>
      <path d="M50 6 L61 37 L94 38 L68 58 L78 91 L50 72 L22 91 L32 58 L6 38 L39 37 Z" fill={XMAS.gold} stroke={XMAS.goldDark} strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 18 L57 40" stroke="#fff" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The wrapped present: red paper with cream dots, a gold ribbon and bow, and a tag on a string.
 * `open` lifts the lid off (the gift page animates between the two).
 */
export function GiftBox({ tag, lidLift = 0, lidTilt = 0, ...box }: Box & { tag?: string; lidLift?: number; lidTilt?: number }) {
  const dots: [number, number][] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) dots.push([52 + c * 33 + (r % 2) * 16, 150 + r * 30]);
  return (
    <svg aria-hidden viewBox="0 0 300 300" className={box.className} style={{ ...place(box, 1), overflow: "visible" }}>
      <defs>
        <clipPath id="gift-body">
          <rect x="44" y="132" width="212" height="152" rx="6" />
        </clipPath>
      </defs>
      <ellipse cx="150" cy="288" rx="128" ry="10" fill="#000" opacity="0.22" />
      {/* box */}
      <rect x="44" y="132" width="212" height="152" rx="6" fill={XMAS.red} />
      <g clipPath="url(#gift-body)">
        {dots.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.5" fill={XMAS.cream} opacity="0.32" />
        ))}
        <rect x="200" y="132" width="56" height="152" fill="#000" opacity="0.12" />
      </g>
      <rect x="136" y="132" width="28" height="152" fill={XMAS.gold} />
      <rect x="156" y="132" width="8" height="152" fill={XMAS.goldDark} opacity="0.5" />
      {/* lid, with the bow on it */}
      <g style={{ transform: `translateY(${-lidLift}px) rotate(${lidTilt}deg)`, transformOrigin: "150px 120px", transition: "transform 0.7s cubic-bezier(.2,.9,.3,1.2)" }}>
        <rect x="32" y="104" width="236" height="40" rx="6" fill={XMAS.redDark} />
        <rect x="32" y="104" width="236" height="10" rx="5" fill="#fff" opacity="0.12" />
        <rect x="134" y="104" width="32" height="40" fill={XMAS.gold} />
        <path d="M148 104 C 118 70, 76 70, 84 92 C 90 108, 126 108, 148 104 Z" fill={XMAS.gold} stroke={XMAS.goldDark} strokeWidth="3" />
        <path d="M152 104 C 182 70, 224 70, 216 92 C 210 108, 174 108, 152 104 Z" fill={XMAS.gold} stroke={XMAS.goldDark} strokeWidth="3" />
        <path d="M146 102 C 124 84, 102 84, 104 94" stroke={XMAS.goldDark} strokeWidth="3" fill="none" opacity="0.7" />
        <path d="M154 102 C 176 84, 198 84, 196 94" stroke={XMAS.goldDark} strokeWidth="3" fill="none" opacity="0.7" />
        <rect x="138" y="92" width="24" height="18" rx="7" fill={XMAS.goldDark} />
        {tag && (
          <g transform="translate(206 118) rotate(14)">
            <path d="M-46 -20 C -20 -16, -6 -8, 0 0" stroke={XMAS.cream} strokeWidth="2" fill="none" />
            <path d="M0 -14 L 74 -14 L 74 22 L 0 22 L -12 4 Z" fill={XMAS.cream} stroke="#D8D3C4" strokeWidth="2" />
            <circle cx="-2" cy="4" r="3.5" fill="#D8D3C4" />
            {/* longer tags ("for Mummy") shrink so they stay on the tag */}
            <text x="36" y="11" textAnchor="middle" fontFamily="var(--font-hand)" fontWeight="600" fontSize={tag.length > 7 ? Math.max(15, 150 / tag.length) : 22} textLength={tag.length > 7 ? 64 : undefined} lengthAdjust="spacingAndGlyphs" fill={XMAS.red}>
              {tag}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

/**
 * A decorated Christmas tree: three tiers of green, a gold garland, baubles, little lights and a
 * star on top, with two small presents (gold and green) at its feet. viewBox 600×760.
 */
export function Tree(props: Box) {
  const tiers = [
    { top: 90, base: 300, half: 170 },
    { top: 210, base: 470, half: 230 },
    { top: 350, base: 640, half: 285 },
  ];
  const scallop = (base: number, half: number) => {
    const n = 5, step = (half * 2) / n;
    let d = "";
    for (let i = 0; i < n; i++) d += ` Q ${300 + half - step * i - step / 2} ${base + 26} ${300 + half - step * (i + 1)} ${base}`;
    return d;
  };
  const baubles: [number, number, string][] = [
    [250, 250, XMAS.red], [355, 280, XMAS.gold], [195, 420, XMAS.gold], [320, 440, XMAS.red], [430, 405, "#FBFAF6"],
    [140, 600, XMAS.red], [260, 610, "#FBFAF6"], [385, 595, XMAS.gold], [490, 590, XMAS.red], [300, 200, "#FBFAF6"],
  ];
  const lights: [number, number, string][] = [
    [285, 150, "#FFE68A"], [215, 330, "#8FD3FF"], [400, 340, "#FF9AA0"], [250, 520, "#FFE68A"], [370, 520, "#9BE7B5"],
    [455, 500, "#8FD3FF"], [165, 515, "#FF9AA0"], [205, 650, "#9BE7B5"], [330, 660, "#FFE68A"], [440, 650, "#8FD3FF"],
  ];
  return (
    <svg aria-hidden viewBox="0 0 600 760" className={props.className} style={{ ...place(props, 760 / 600), overflow: "visible" }}>
      <ellipse cx="300" cy="742" rx="250" ry="16" fill="#000" opacity="0.2" />
      <rect x="270" y="640" width="60" height="80" rx="6" fill="#7A4A2A" />
      <rect x="270" y="640" width="18" height="80" fill="#5E3820" />
      {[...tiers].reverse().map((t, i) => (
        <g key={i}>
          <path d={`M 300 ${t.top} L ${300 + t.half} ${t.base}${scallop(t.base, t.half)} Z`} fill={XMAS.green} />
          <path d={`M 300 ${t.top} L ${300 - t.half} ${t.base} Q ${300 - t.half * 0.6} ${t.base + 26} ${300 - t.half * 0.4} ${t.base} Z`} fill={XMAS.greenDark} opacity="0.55" />
          <path d={`M 300 ${t.top} L ${300 + t.half} ${t.base}${scallop(t.base, t.half)} Z`} fill="none" stroke={XMAS.greenDark} strokeWidth="4" strokeLinejoin="round" />
        </g>
      ))}
      {/* garland */}
      {[
        "M 215 245 Q 300 300 395 255",
        "M 150 395 Q 300 475 470 395",
        "M 85 560 Q 300 660 525 560",
      ].map((d) => (
        <path key={d} d={d} stroke={XMAS.gold} strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray="2 14" />
      ))}
      {lights.map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="13" fill={c} opacity="0.3" />
          <circle cx={x} cy={y} r="6" fill={c} />
        </g>
      ))}
      {baubles.map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="17" fill={c} stroke="rgba(0,0,0,0.18)" strokeWidth="2" />
          <circle cx={x - 6} cy={y - 6} r="5" fill="#fff" opacity="0.55" />
        </g>
      ))}
      {/* star */}
      <path d="M300 22 L314 62 L356 63 L322 88 L335 129 L300 104 L265 129 L278 88 L244 63 L286 62 Z" fill={XMAS.gold} stroke={XMAS.goldDark} strokeWidth="4" strokeLinejoin="round" />
      {/* two little presents */}
      <g>
        <rect x="70" y="650" width="130" height="92" rx="6" fill={XMAS.gold} />
        <rect x="70" y="650" width="130" height="24" rx="4" fill={XMAS.goldDark} />
        <rect x="126" y="650" width="18" height="92" fill={XMAS.red} />
        <path d="M135 650 C 110 620, 96 640, 135 650 C 174 640, 160 620, 135 650" fill="none" stroke={XMAS.red} strokeWidth="8" strokeLinecap="round" />
      </g>
      <g>
        <rect x="410" y="672" width="112" height="70" rx="6" fill={XMAS.green} />
        <rect x="410" y="672" width="112" height="20" rx="4" fill={XMAS.greenDark} />
        <rect x="458" y="672" width="16" height="70" fill="#FBFAF6" />
        <path d="M466 672 C 444 646, 432 664, 466 672 C 500 664, 488 646, 466 672" fill="none" stroke="#FBFAF6" strokeWidth="7" strokeLinecap="round" />
      </g>
    </svg>
  );
}
