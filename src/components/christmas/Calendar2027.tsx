/**
 * The 2027 calendar inside the Christmas present, drawn once into public/gift/ (see docs/holiday-drop.md):
 *   print     — A4 page on ruled notebook paper, a navy cloth band on top (the PDF)
 *   wallpaper — phone lock screen on the same white page; the navy band sits behind the clock
 * Weeks start on Sunday; Sundays are in the margin-pen red.
 */
import { Logo } from "@/components/ui/Logo";
import { Lights, SantaHat, Snow, XMAS, seeded } from "./Ornaments";

/** A firework: rays and sparks around a point. */
function Burst({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  const rays = 14;
  return (
    <svg aria-hidden className="absolute overflow-visible" style={{ left: x - r, top: y - r, width: r * 2, height: r * 2 }} viewBox="-100 -100 200 200">
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        return (
          <g key={i}>
            <line x1={c * 30} y1={s * 30} x2={c * 78} y2={s * 78} stroke={color} strokeWidth="6" strokeLinecap="round" opacity="0.9" />
            <circle cx={c * 94} cy={s * 94} r={i % 2 ? 5 : 7} fill={color} />
          </g>
        );
      })}
      <circle r="10" fill={color} />
    </svg>
  );
}

/** Little paper confetti in the site's colours, kept to the sides of the band. */
function Confetti({ w, h }: { w: number; h: number }) {
  const rnd = seeded(2027);
  const colours = [XMAS.gold, "#FF9AA0", "#8FD3FF", XMAS.cream, "#9BE7B5"];
  return (
    <>
      {Array.from({ length: 46 }, (_, i) => {
        const left = rnd() < 0.5;
        const x = left ? 40 + rnd() * 260 : w - 300 + rnd() * 260;
        const y = 90 + rnd() * (h - 160);
        const round = rnd() < 0.35;
        return (
          <span
            key={i}
            aria-hidden
            className="absolute"
            style={{ left: x, top: y, width: round ? 12 : 22, height: round ? 12 : 9, borderRadius: round ? 99 : 2, background: colours[i % colours.length], transform: `rotate(${rnd() * 180}deg)`, opacity: 0.85 }}
          />
        );
      })}
    </>
  );
}

const YEAR = 2027;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

function weeks(m: number): (number | null)[][] {
  const first = new Date(YEAR, m, 1).getDay();
  const count = new Date(YEAR, m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

function Month({ m, s, row = 23 * s }: { m: number; s: number; row?: number }) {
  return (
    <div style={{ background: "#FFFEFC", border: `${1.5 * s}px solid #C9D4E5`, borderRadius: 14 * s, padding: `${11 * s}px ${12 * s}px ${9 * s}px`, boxShadow: `0 ${2 * s}px 0 rgba(27,35,51,0.08)` }}>
      <p className="font-display font-bold" style={{ fontSize: 22 * s, lineHeight: 1.1, color: "#1F3A8A", marginBottom: 6 * s }}>
        {MONTHS[m]}
      </p>
      <div className="grid grid-cols-7 text-center font-sans">
        {DAYS.map((d, i) => (
          <span key={i} className="font-extrabold" style={{ fontSize: 10.5 * s, lineHeight: `${18 * s}px`, color: i === 0 ? "#B8322A" : "#3A4356" }}>
            {d}
          </span>
        ))}
        {weeks(m).flat().map((d, i) => (
          <span key={i} className="font-bold tabular-nums" style={{ fontSize: 14 * s, lineHeight: `${row}px`, color: i % 7 === 0 ? "#B8322A" : "#1B2333" }}>
            {d ?? ""}
          </span>
        ))}
      </div>
    </div>
  );
}

/** The navy cloth band with gold stitching, as on the notebook's cover. */
function Band({ style, radius, inset, children }: { style: React.CSSProperties; radius: number; inset: number; children: React.ReactNode }) {
  return (
    <div className="absolute overflow-hidden" style={{ ...style, borderRadius: radius, background: `radial-gradient(120% 120% at 30% 0%, #2A4BA8 0%, ${XMAS.navy} 55%, ${XMAS.navyDark} 100%)` }}>
      <div aria-hidden className="absolute inset-0" style={{ backgroundImage: "var(--grain-light), var(--grain)", backgroundSize: "180px 180px, 220px 220px", opacity: 0.4 }} />
      <div aria-hidden className="absolute border-dashed" style={{ inset, borderWidth: Math.max(1.5, inset / 5), borderRadius: Math.max(8, radius - inset), borderColor: "rgba(255,210,51,0.4)" }} />
      {children}
    </div>
  );
}

const PAPER = { background: "#F9F8F4" } as const;
const ruled = (gap: number) => ({ ...PAPER, backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${gap - 1}px, #E2E8F2 ${gap - 1}px, #E2E8F2 ${gap}px)` });

export function Calendar2027({ variant }: { variant: "print" | "wallpaper" }) {
  if (variant === "wallpaper") {
    // white notebook page; the navy band sits behind the lock-screen clock so it stays readable.
    // Dates are as big as 3 months a row allows, so they read on the phone itself.
    const w = 1170, h = 2532, s = 2;
    return (
      <div className="relative overflow-hidden" style={{ width: w, height: h, ...ruled(48) }}>
        <Band style={{ left: 0, right: 0, top: 0, height: 770 }} radius={0} inset={18}>
          <Snow w={w} h={770} count={30} size={8} seed={27} opacity={0.3} />
          {/* new-year fireworks and confetti at the sides; the middle is where the phone's clock goes */}
          <Confetti w={w} h={770} />
          <Burst x={150} y={250} r={120} color={XMAS.gold} />
          <Burst x={1040} y={180} r={95} color="#FF9AA0" />
          <Burst x={1000} y={470} r={70} color={XMAS.cream} />
          <Burst x={90} y={520} r={60} color="#8FD3FF" />
          <Lights x={-30} y={-10} w={w + 60} sag={44} pins={3} bulb={24} seed={12} />
          <div className="absolute inset-x-0 flex items-center justify-center" style={{ top: 555, gap: 30 }}>
            <p className="relative font-display font-bold" style={{ fontSize: 170, lineHeight: 0.9, letterSpacing: "-0.04em", color: XMAS.gold }}>
              2027
              <SantaHat x={-34} y={-40} w={92} rotate={-18} />
            </p>
            <div style={{ transform: "rotate(-3deg)" }}>
              <p className="font-sans font-extrabold uppercase" style={{ fontSize: 24, letterSpacing: "0.24em", color: "rgba(251,250,246,0.8)" }}>Year planner</p>
              <p className="font-hand font-bold" style={{ fontSize: 66, lineHeight: 1, color: XMAS.cream }}>Make it a</p>
              <p className="font-hand font-bold" style={{ fontSize: 66, lineHeight: 1, color: XMAS.cream }}>good one!</p>
            </div>
          </div>
        </Band>
        <div className="absolute grid grid-cols-3" style={{ left: 40, right: 40, top: 800, columnGap: 18, rowGap: 16 }}>
          {MONTHS.map((_, m) => (
            <Month key={m} m={m} s={s} row={38} />
          ))}
        </div>
        <p className="absolute inset-x-0 text-center font-sans font-extrabold" style={{ top: 2400, fontSize: 30, color: "#3A4356" }}>
          Big NIFS · bignifs.vercel.app
        </p>
      </div>
    );
  }

  // A4 at 96 dpi
  const w = 794, h = 1123;
  return (
    <div className="relative overflow-hidden" style={{ width: w, height: h, ...ruled(32) }}>
      <span aria-hidden className="absolute inset-y-0" style={{ left: 40, width: 1, background: "rgba(184,50,42,0.35)" }} />
      <Band style={{ left: 58, right: 36, top: 30, height: 128 }} radius={16} inset={7}>
        <div className="absolute inset-0 flex items-center justify-between" style={{ padding: "0 34px" }}>
          <div>
            <p className="font-sans font-extrabold uppercase" style={{ fontSize: 11.5, letterSpacing: "0.2em", color: XMAS.gold }}>Year planner</p>
            <p className="font-display font-bold" style={{ fontSize: 72, lineHeight: 1, letterSpacing: "-0.03em", color: XMAS.cream }}>2027</p>
          </div>
          <div className="text-right">
            <p className="font-hand font-bold" style={{ fontSize: 36, lineHeight: 1, color: XMAS.gold, transform: "rotate(-2deg)" }}>Make it a good one!</p>
            <div className="relative mt-4 inline-block">
              <Logo tone="gold" />
              <SantaHat x={-12} y={-18} w={34} rotate={-20} />
            </div>
          </div>
        </div>
      </Band>
      <div className="absolute grid grid-cols-3" style={{ left: 58, right: 36, top: 180, columnGap: 14, rowGap: 12 }}>
        {MONTHS.map((_, m) => (
          <Month key={m} m={m} s={1} />
        ))}
      </div>
      <p className="absolute inset-x-0 text-center font-sans font-extrabold" style={{ top: 1086, fontSize: 11, letterSpacing: "0.14em", color: "#3A4356" }}>
        BIG NIFS · APPS &amp; WEBSITES · BIGNIFS.VERCEL.APP
      </p>
    </div>
  );
}
