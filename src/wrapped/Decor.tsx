/**
 * Hand-drawn Christmas and New Year pieces for /wrapped: fairy lights, snow, holly,
 * confetti, fireworks, sparkles, a calendar tab and a few doodles. All decoration
 * (aria-hidden, never in the way of a tap). `still` drops the motion, for the saved card.
 */
import { cn } from "@/lib/utils";

const BULBS = ["#B8322A", "#FFD233", "#2F7D5B", "#1F3A8A", "#E58A2B"];
/** A seeded number in [0, 1), so every visit draws the same scene. */
const rnd = (i: number, k = 1) => {
  const x = Math.sin(i * 12.9898 * k + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** A string of fairy lights hanging in two loops. */
export function Lights({ className, still, count = 11, style }: { className?: string; still?: boolean; count?: number; style?: React.CSSProperties }) {
  // two quadratic loops: (0,6) → (200,12) with a dip, then (200,12) → (400,6)
  const pt = (u: number) => {
    const half = u < 0.5;
    const t = half ? u * 2 : (u - 0.5) * 2;
    const [x0, y0, cx, cy, x1, y1] = half ? [0, 6, 100, 46, 200, 12] : [200, 12, 300, 46, 400, 6];
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
    const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1;
    return [x, y];
  };
  return (
    <svg aria-hidden viewBox="0 0 400 62" className={cn("pointer-events-none block w-full", className)} style={style}>
      <path d="M0 6 Q100 46 200 12 Q300 46 400 6" fill="none" stroke="#3B4456" strokeWidth="1.6" strokeLinecap="round" />
      {Array.from({ length: count }, (_, i) => {
        const [x, y] = pt((i + 0.5) / count);
        const c = BULBS[i % BULBS.length];
        const tilt = (rnd(i) - 0.5) * 30;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${tilt})`}>
            <circle cy="11" r="11" fill={c} opacity="0.18" className={still ? undefined : "wr-twinkle"} style={still ? undefined : { animationDelay: `${(i % 4) * 0.55}s` }} />
            <rect x="-2.6" y="0" width="5.2" height="4.5" rx="1" fill="#5B6475" />
            <path d="M0 3.5 C 6 5, 6.5 15, 0 18.5 C -6.5 15, -6 5, 0 3.5 Z" fill={c} />
            <ellipse cx="-1.8" cy="9" rx="1.2" ry="2.6" fill="#fff" opacity="0.55" />
          </g>
        );
      })}
    </svg>
  );
}

function Flake({ size, color = "#9FB3D6" }: { size: number; color?: string }) {
  return (
    <svg viewBox="-10 -10 20 20" width={size} height={size} aria-hidden>
      <g stroke={color} strokeWidth="1.6" strokeLinecap="round">
        {[0, 60, 120].map((r) => (
          <g key={r} transform={`rotate(${r})`}>
            <line x1="0" y1="-9" x2="0" y2="9" />
            <line x1="0" y1="-6" x2="-2.5" y2="-8" />
            <line x1="0" y1="-6" x2="2.5" y2="-8" />
            <line x1="0" y1="6" x2="-2.5" y2="8" />
            <line x1="0" y1="6" x2="2.5" y2="8" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Soft snow drifting down the page. */
/** `edges` keeps the flakes to the sides, away from the words. */
export function Snow({ count = 14, still, scale = 1, color, edges }: { count?: number; still?: boolean; scale?: number; color?: string; edges?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => {
        const size = (8 + rnd(i, 2) * 10) * scale;
        return (
          <span
            key={i}
            className={cn("absolute", !still && "wr-snow")}
            style={{
              left: edges ? `${i % 2 ? 2 + rnd(i, 3) * 11 : 87 + rnd(i, 3) * 10}%` : `${4 + rnd(i, 3) * 92}%`,
              top: still ? `${6 + rnd(i, 5) * 86}%` : "-6%",
              opacity: 0.5 + rnd(i, 7) * 0.4,
              animationDuration: `${11 + rnd(i, 4) * 9}s`,
              animationDelay: `${-rnd(i, 6) * 18}s`,
            }}
          >
            <Flake size={size} color={color} />
          </span>
        );
      })}
    </div>
  );
}

/** Two holly leaves and three berries. */
export function Holly({ size = 64, className, style }: { size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg aria-hidden viewBox="0 0 64 48" width={size} height={size * 0.75} className={cn("pointer-events-none", className)} style={style}>
      <path d="M32 26 C 24 14, 12 18, 4 10 C 6 14, 3 17, 6 20 C 3 22, 6 26, 4 29 C 12 26, 22 32, 32 26 Z" fill="#2F7D5B" />
      <path d="M32 26 C 40 14, 52 18, 60 10 C 58 14, 61 17, 58 20 C 61 22, 58 26, 60 29 C 52 26, 42 32, 32 26 Z" fill="#3E9670" />
      <path d="M31 26 C 22 21, 14 19, 7 15 M33 26 C 42 21, 50 19, 57 15" stroke="#1F5A40" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      {[
        [27, 30],
        [35, 31],
        [31, 36],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="5.2" fill="#B8322A" />
          <circle cx={cx - 1.6} cy={cy - 1.8} r="1.4" fill="#fff" opacity="0.6" />
        </g>
      ))}
    </svg>
  );
}

/** A four-point sparkle. */
export function Sparkle({ size = 18, color = "#E0B100", className, style }: { size?: number; color?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg aria-hidden viewBox="-10 -10 20 20" width={size} height={size} className={cn("pointer-events-none", className)} style={style}>
      <path d="M0 -10 C 1 -3, 3 -1, 10 0 C 3 1, 1 3, 0 10 C -1 3, -3 1, -10 0 C -3 -1, -1 -3, 0 -10 Z" fill={color} />
    </svg>
  );
}

/** A few sparkles scattered over an area. */
export function Sparkles({ count = 6, still, color, scale = 1 }: { count?: number; still?: boolean; color?: string; scale?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: count }, (_, i) => (
        <Sparkle
          key={i}
          size={(12 + rnd(i, 8) * 14) * scale}
          color={color}
          className={cn("absolute", !still && "wr-twinkle")}
          style={{ left: `${6 + rnd(i, 9) * 86}%`, top: `${8 + rnd(i, 10) * 80}%`, animationDelay: `${rnd(i, 11) * 2.4}s` }}
        />
      ))}
    </div>
  );
}

const CONFETTI = ["#FFD233", "#B8322A", "#1F3A8A", "#2F7D5B", "#E58A2B", "#6D3D94"];
/** Paper confetti, slowly falling. */
export function Confetti({ count = 22, still, scale = 1 }: { count?: number; still?: boolean; scale?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => {
        const round = i % 3 === 0;
        const w = (round ? 7 : 6 + rnd(i, 12) * 5) * scale;
        const h = (round ? 7 : 11 + rnd(i, 13) * 6) * scale;
        return (
          <span
            key={i}
            className={cn("absolute", !still && "wr-confetti")}
            style={{
              left: `${3 + rnd(i, 14) * 94}%`,
              top: still ? `${4 + rnd(i, 15) * 90}%` : "-6%",
              width: w,
              height: h,
              borderRadius: round ? 999 : 2,
              background: CONFETTI[i % CONFETTI.length],
              transform: `rotate(${rnd(i, 16) * 180}deg)`,
              opacity: 0.85,
              animationDuration: `${8 + rnd(i, 17) * 7}s`,
              animationDelay: `${-rnd(i, 18) * 14}s`,
            }}
          />
        );
      })}
    </div>
  );
}

/** One firework burst. */
function Burst({ size, color, delay, still, style }: { size: number; color: string; delay: number; still?: boolean; style?: React.CSSProperties }) {
  return (
    <svg aria-hidden viewBox="-50 -50 100 100" width={size} height={size} className={cn("absolute", !still && "wr-burst")} style={{ animationDelay: `${delay}s`, ...style }}>
      <g stroke={color} strokeWidth="3" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="0" y1="-16" x2="0" y2={i % 2 ? -34 : -44} transform={`rotate(${i * 30})`} />
        ))}
      </g>
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx="0" cy={i % 2 ? -40 : -48} r="2.6" fill={color} transform={`rotate(${i * 30 + 15})`} />
      ))}
    </svg>
  );
}
export function Fireworks({ still }: { still?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <Burst size={150} color="#FFD233" delay={0} still={still} style={{ right: "6%", top: "11%" }} />
      <Burst size={100} color="#F29A8F" delay={1.1} still={still} style={{ left: "14%", top: "16%" }} />
      <Burst size={80} color="#9DB7F2" delay={2.0} still={still} style={{ right: "30%", top: "27%" }} />
    </div>
  );
}

/** A torn calendar page with the months on it. */
export function CalendarTab({ text, className }: { text: string; className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none inline-flex flex-col overflow-hidden rounded-[10px] border border-rule-strong bg-paper-card text-center shadow-paper", className)} style={{ transform: "rotate(4deg)" }}>
      <span className="bg-crimson px-3 py-1 font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-white">2026</span>
      <span className="px-3 py-1.5 font-display text-[15px] font-semibold text-ink">{text}</span>
    </span>
  );
}

/** A hand-drawn line under a heading. */
export function Underline({ color = "#FFD233", className }: { color?: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 14" preserveAspectRatio="none" className={cn("pointer-events-none block h-3 w-40", className)}>
      <path d="M3 9 C 40 3, 80 12, 120 6 S 180 4, 197 8" stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Small outline hearts, floating up. */
export function Hearts({ count = 7, still }: { count?: number; still?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 22"
          width={14 + rnd(i, 19) * 14}
          className={cn("absolute", !still && "wr-float")}
          style={{ left: `${6 + rnd(i, 20) * 86}%`, top: `${12 + rnd(i, 21) * 74}%`, animationDelay: `${-rnd(i, 22) * 6}s`, animationDuration: `${5 + rnd(i, 23) * 4}s` }}
        >
          <path d="M12 20 C 4 14, 1 10, 2 6.5 C 3 3, 7 1.5, 12 6 C 17 1.5, 21 3, 22 6.5 C 23 10, 20 14, 12 20 Z" fill={i % 2 ? "#F3C7C2" : "none"} stroke="#B8322A" strokeWidth="1.8" strokeLinejoin="round" opacity="0.7" />
        </svg>
      ))}
    </div>
  );
}

/** A cloud with the sun coming out behind it. */
export function SunCloud({ size = 92, className }: { size?: number; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 92 64" width={size} height={size * 0.7} className={cn("pointer-events-none", className)}>
      <g stroke="#E0A800" strokeWidth="2.4" strokeLinecap="round">
        {[0, 40, 80, 120, 160, 200, 240].map((r) => (
          <line key={r} x1="58" y1="10" x2="58" y2="3" transform={`rotate(${r - 100} 58 22)`} />
        ))}
      </g>
      <circle cx="58" cy="22" r="11" fill="#FFD233" />
      <path d="M18 56 C 6 56, 4 42, 15 40 C 15 29, 30 25, 36 33 C 42 24, 58 28, 57 40 C 68 40, 70 56, 58 56 Z" fill="#fff" stroke="#9FB3D6" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  );
}

/** A ribbon bookmark hanging from the top of the page. */
export function Ribbon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 28 90" width="28" height="90" className={cn("pointer-events-none", className)}>
      <path d="M0 0 H28 V90 L14 78 L0 90 Z" fill="#B8322A" />
      <path d="M4 0 V80" stroke="#fff" strokeOpacity="0.25" strokeWidth="1.5" />
    </svg>
  );
}
