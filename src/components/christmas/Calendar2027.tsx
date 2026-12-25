/**
 * The 2027 calendar inside the Christmas present, drawn once into public/gift/ (see docs/holiday-drop.md):
 *   print     — A4 page on ruled notebook paper, a navy cloth band on top (the PDF)
 *   wallpaper — phone lock screen on the navy cloth cover; the top stays clear for the clock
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

function Month({ m, s, dark }: { m: number; s: number; dark: boolean }) {
  const ink = dark ? XMAS.cream : "#1B2333";
  const sunday = dark ? "#FF8F86" : "#B8322A";
  return (
    <div style={{ background: dark ? "rgba(255,255,255,0.07)" : "#FFFEFC", border: dark ? "1.5px solid rgba(255,210,51,0.22)" : "1px solid #DCE4F0", borderRadius: 14 * s, padding: `${12 * s}px ${12 * s}px ${10 * s}px`, boxShadow: dark ? "none" : "0 1px 0 rgba(27,35,51,0.06)" }}>
      <p className="font-display font-semibold" style={{ fontSize: 19 * s, lineHeight: 1.1, color: dark ? XMAS.gold : "#1F3A8A", marginBottom: 6 * s }}>
        {MONTHS[m]}
      </p>
      <div className="grid grid-cols-7 text-center font-sans" style={{ rowGap: 0 }}>
        {DAYS.map((d, i) => (
          <span key={i} className="font-bold" style={{ fontSize: 9.5 * s, lineHeight: `${17 * s}px`, color: i === 0 ? sunday : dark ? "rgba(251,250,246,0.6)" : "#5B6475" }}>
            {d}
          </span>
        ))}
        {weeks(m).flat().map((d, i) => (
          <span key={i} className="font-semibold tabular-nums" style={{ fontSize: 12 * s, lineHeight: `${(dark ? 21 : 23) * s}px`, color: i % 7 === 0 ? sunday : ink }}>
            {d ?? ""}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Calendar2027({ variant }: { variant: "print" | "wallpaper" }) {
  if (variant === "wallpaper") {
    const w = 1170, h = 2532, s = 2.02;
    return (
      <div className="relative overflow-hidden" style={{ width: w, height: h, background: `radial-gradient(120% 70% at 50% 0%, #2A4BA8 0%, ${XMAS.navy} 45%, ${XMAS.navyDark} 100%)` }}>
        <div aria-hidden className="absolute inset-0" style={{ backgroundImage: "var(--grain-light), var(--grain)", backgroundSize: "180px 180px, 220px 220px", opacity: 0.4 }} />
        <Snow w={w} h={h} count={70} size={9} seed={27} opacity={0.35} />
        {/* the top ~700px stays clear: that's where the lock screen puts the time */}
        <div className="absolute inset-x-0 text-center" style={{ top: 730 }}>
          <p className="font-display font-semibold" style={{ fontSize: 150, lineHeight: 1, letterSpacing: "-0.03em", color: XMAS.cream }}>
            <span className="relative inline-block" style={{ color: XMAS.navyDark, padding: "0 0.12em" }}>
              <span aria-hidden className="absolute" style={{ left: 0, right: 0, top: "16%", bottom: "4%", background: XMAS.gold, borderRadius: 10, transform: "rotate(-1.4deg)" }} />
              <span className="relative">2027</span>
            </span>
          </p>
          <p className="mt-6 font-hand font-semibold" style={{ fontSize: 62, color: XMAS.gold, transform: "rotate(-2deg)" }}>
            Make it a good one!
          </p>
        </div>
        <div className="absolute grid grid-cols-3" style={{ left: 54, right: 54, top: 1040, columnGap: 26, rowGap: 30 }}>
          {MONTHS.map((_, m) => (
            <Month key={m} m={m} s={s * 0.79} dark />
          ))}
        </div>
        <div className="absolute inset-x-0 flex items-center justify-center gap-5" style={{ top: 2410 }}>
          <span className="relative origin-center scale-[1.5]">
            <Logo tone="gold" />
          </span>
          <span className="ml-8 font-sans font-bold" style={{ fontSize: 27, color: "rgba(251,250,246,0.85)" }}>
            bignifs.vercel.app
          </span>
        </div>
      </div>
    );
  }

  // A4 at 96 dpi
  const w = 794, h = 1123;
  return (
    <div className="relative overflow-hidden" style={{ width: w, height: h, background: "#F9F8F4", backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 31px, #E2E8F2 31px, #E2E8F2 32px)" }}>
      <span aria-hidden className="absolute inset-y-0" style={{ left: 40, width: 1, background: "rgba(184,50,42,0.35)" }} />
      {/* the notebook's cloth cover, as a band across the top */}
      <div className="absolute overflow-hidden" style={{ left: 58, right: 36, top: 34, height: 132, borderRadius: 16, background: `radial-gradient(120% 120% at 30% 0%, #2A4BA8 0%, ${XMAS.navy} 55%, ${XMAS.navyDark} 100%)` }}>
        <div aria-hidden className="absolute inset-0" style={{ backgroundImage: "var(--grain-light), var(--grain)", backgroundSize: "180px 180px, 220px 220px", opacity: 0.4 }} />
        <div aria-hidden className="absolute rounded-[10px] border-[1.5px] border-dashed" style={{ inset: 7, borderColor: "rgba(255,210,51,0.35)" }} />
        <div className="absolute inset-0 flex items-center justify-between" style={{ padding: "0 34px" }}>
          <div>
            <p className="font-sans font-bold uppercase" style={{ fontSize: 11, letterSpacing: "0.2em", color: XMAS.gold }}>Year planner</p>
            <p className="font-display font-semibold" style={{ fontSize: 70, lineHeight: 1, letterSpacing: "-0.03em", color: XMAS.cream }}>2027</p>
          </div>
          <div className="text-right">
            <p className="font-hand font-semibold" style={{ fontSize: 34, lineHeight: 1, color: XMAS.gold, transform: "rotate(-2deg)" }}>Make it a good one!</p>
            <div className="relative mt-4 inline-block">
              <Logo tone="gold" />
              <SantaHat x={-12} y={-18} w={34} rotate={-20} />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute grid grid-cols-3" style={{ left: 58, right: 36, top: 192, columnGap: 16, rowGap: 14 }}>
        {MONTHS.map((_, m) => (
          <Month key={m} m={m} s={1} dark={false} />
        ))}
      </div>
      <p className="absolute inset-x-0 text-center font-sans font-bold" style={{ top: 1080, fontSize: 11, letterSpacing: "0.14em", color: "#5B6475" }}>
        BIG NIFS · APPS &amp; WEBSITES · BIGNIFS.VERCEL.APP
      </p>
    </div>
  );
}
