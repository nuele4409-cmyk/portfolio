/**
 * The 2027 calendar inside the Christmas present, drawn once into public/gift/ (see docs/holiday-drop.md):
 *   print     — A4 page on ruled notebook paper, a navy cloth band on top (the PDF)
 *   wallpaper — phone lock screen on the same white page; the navy band sits behind the clock
 * Weeks start on Sunday; Sundays are in the margin-pen red.
 */
import { Logo } from "@/components/ui/Logo";
import { SantaHat, Snow, XMAS } from "./Ornaments";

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
          <Snow w={w} h={770} count={36} size={9} seed={27} opacity={0.35} />
          <div className="absolute inset-x-0 flex items-baseline justify-center" style={{ top: 640, gap: 26 }}>
            <p className="font-display font-bold" style={{ fontSize: 96, lineHeight: 1, letterSpacing: "-0.03em", color: XMAS.gold }}>2027</p>
            <p className="font-hand font-bold" style={{ fontSize: 54, lineHeight: 1, color: XMAS.cream, transform: "rotate(-2deg)" }}>Make it a good one!</p>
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
