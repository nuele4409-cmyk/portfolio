/**
 * The Christmas card, laid out per size on the navy notebook cover: fairy lights and baubles along
 * the top, "Merry Christmas" with a Santa hat on the M, "Big NIFS left a gift for you" pointing at
 * the present, and the signature on the snow. The wallpaper keeps the top clear for the clock.
 */
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { Bauble, CandyCane, GiftBox, Holly, Lights, SantaHat, Snow, Star, Tree, XMAS } from "./Ornaments";

export const CARD_SIZES = {
  portrait: { w: 1080, h: 1350 },
  square: { w: 1080, h: 1080 },
  story: { w: 1080, h: 1920 },
  og: { w: 1200, h: 630 },
  wallpaper: { w: 1170, h: 2532 },
} as const;
export type CardSize = keyof typeof CARD_SIZES;

export const GIFT_PATH = "bignifs.vercel.app/gift";

/** Navy cloth with the cover's grain and gold stitching. */
function Cover({ w, h, children, stitch = true }: { w: number; h: number; children: ReactNode; stitch?: boolean }) {
  return (
    <div className="relative overflow-hidden" style={{ width: w, height: h, background: `radial-gradient(120% 80% at 50% 0%, #2A4BA8 0%, ${XMAS.navy} 45%, ${XMAS.navyDark} 100%)`, color: XMAS.cream }}>
      <div aria-hidden className="absolute inset-0" style={{ backgroundImage: "var(--grain-light), var(--grain)", backgroundSize: "180px 180px, 220px 220px", opacity: 0.4 }} />
      {stitch && <div aria-hidden className="absolute rounded-[18px] border-[2px] border-dashed" style={{ inset: Math.round(w * 0.024), borderColor: "rgba(255,210,51,0.32)" }} />}
      {children}
    </div>
  );
}

/** "Merry Christmas", the M wearing a Santa hat, Christmas on the gold highlighter. */
function Title({ size, oneLine = false }: { size: number; oneLine?: boolean }) {
  return (
    <h1 className="font-display font-semibold" style={{ fontSize: size, lineHeight: 1.02, letterSpacing: "-0.02em", textAlign: "center", color: XMAS.cream }}>
      <span className="relative inline-block">
        <SantaHat x={-size * 0.14} y={-size * 0.16} w={size * 0.6} rotate={-14} />
        M
      </span>
      erry{oneLine ? " " : <br />}
      <span className="relative inline-block" style={{ color: XMAS.navyDark, padding: "0 0.1em" }}>
        <span aria-hidden className="absolute" style={{ left: 0, right: 0, top: "18%", bottom: "6%", background: XMAS.gold, borderRadius: size * 0.06, transform: "rotate(-1.2deg)" }} />
        <span className="relative">Christmas</span>
      </span>
    </h1>
  );
}

/** The handwritten line and its arrow down to the present. */
function GiftNote({ size, arrow }: { size: number; arrow?: { w: number; h: number; flip?: boolean } }) {
  return (
    <div className="relative inline-block font-hand font-semibold" style={{ fontSize: size, lineHeight: 1.05, color: XMAS.gold, transform: "rotate(-3deg)" }}>
      Big NIFS left a gift for you
      {arrow && (
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute overflow-visible" style={{ width: arrow.w, height: arrow.h, top: "100%", ...(arrow.flip ? { left: "8%" } : { right: "6%" }) }}>
          <path d={arrow.flip ? "M10 4 C 4 40, 30 70, 70 92" : "M90 4 C 96 40, 70 70, 30 92"} stroke={XMAS.gold} strokeWidth="3.2" fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={arrow.flip ? "M56 92 L 70 92 L 64 78" : "M44 92 L 30 92 L 36 78"} stroke={XMAS.gold} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  );
}

/** Snow on the ground: a soft drift across the bottom from `top` down. */
function Drift({ w, h, top }: { w: number; h: number; top: number }) {
  const d = h - top;
  return (
    <svg aria-hidden className="absolute left-0" style={{ top, width: w, height: d }} viewBox={`0 0 ${w} ${d}`} preserveAspectRatio="none">
      <path d={`M0 ${d * 0.18} C ${w * 0.18} ${-d * 0.05}, ${w * 0.34} ${d * 0.2}, ${w * 0.52} ${d * 0.08} C ${w * 0.7} ${-d * 0.04}, ${w * 0.86} ${d * 0.16}, ${w} ${d * 0.04} L ${w} ${d} L 0 ${d} Z`} fill={XMAS.cream} />
      <path d={`M0 ${d * 0.18} C ${w * 0.18} ${-d * 0.05}, ${w * 0.34} ${d * 0.2}, ${w * 0.52} ${d * 0.08} C ${w * 0.7} ${-d * 0.04}, ${w * 0.86} ${d * 0.16}, ${w} ${d * 0.04}`} stroke="#DCE4F0" strokeWidth={Math.max(3, w * 0.004)} fill="none" />
    </svg>
  );
}

/** The logo in a Santa hat, then the handle and where to unwrap the gift. */
function Signature({ scale, line, centred = false }: { scale: number; line?: string; centred?: boolean }) {
  return (
    <div className={`flex items-center ${centred ? "flex-col text-center" : ""}`} style={{ gap: 22 * scale }}>
      <div className="relative shrink-0" style={{ width: 150 * scale, height: 50 * scale }}>
        <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${(scale * 150) / 128})` }}>
          <Logo />
        </div>
        <SantaHat x={-26 * scale} y={-34 * scale} w={64 * scale} rotate={-22} />
      </div>
      <div className="font-sans font-bold" style={{ color: XMAS.navy, fontSize: 25 * scale, lineHeight: 1.3 }}>
        <div>@_big_nifs_</div>
        {line && <div style={{ color: "#3A4458", fontWeight: 600 }}>{line}</div>}
      </div>
    </div>
  );
}

function Kicker({ size, children }: { size: number; children: ReactNode }) {
  return (
    <p className="font-sans font-bold uppercase" style={{ fontSize: size, letterSpacing: "0.2em", color: XMAS.gold, textAlign: "center" }}>
      {children}
    </p>
  );
}

const UNWRAP = `Unwrap it: ${GIFT_PATH}`;

export function XmasCard({ size }: { size: CardSize }) {
  const { w, h } = CARD_SIZES[size];

  if (size === "og") {
    return (
      <Cover w={w} h={h}>
        <Snow w={w} h={h} count={60} size={7} seed={11} opacity={0.6} />
        <Lights x={-20} y={-6} w={w + 40} sag={22} pins={5} bulb={14} seed={5} />
        <Bauble x={1080} y={64} w={64} drop={64} color="gold" />
        <Drift w={w} h={h} top={500} />
        <div className="absolute" style={{ left: 70, top: 120, width: 640 }}>
          <Kicker size={20}>Season’s greetings · 2026</Kicker>
          <div style={{ marginTop: 26 }}>
            <Title size={104} />
          </div>
          <div className="text-center" style={{ marginTop: 26 }}>
            <GiftNote size={52} />
          </div>
        </div>
        <Holly x={760} y={410} w={120} rotate={-10} />
        <GiftBox x={790} y={170} w={340} tag="for you" />
        <CandyCane x={1090} y={380} w={70} rotate={14} />
        <div className="absolute" style={{ left: 70, top: 548 }}>
          <Signature scale={0.78} line={UNWRAP} />
        </div>
      </Cover>
    );
  }

  if (size === "wallpaper") {
    // the lock screen puts the date and time in the top third (about 180–760 px), so that stays calm:
    // the baubles hang at the edges. The greeting sits under the clock, then the tree and the gifts.
    return (
      <Cover w={w} h={h} stitch={false}>
        <Snow w={w} h={h} count={150} size={11} seed={21} opacity={0.6} />
        <Lights x={-30} y={-10} w={w + 60} sag={50} pins={3} bulb={26} seed={8} />
        <Bauble x={40} y={330} w={104} drop={330} color="red" />
        <Bauble x={150} y={170} w={70} drop={170} color="cream" />
        <Bauble x={1010} y={250} w={120} drop={250} color="gold" mark="BN" />
        <Bauble x={930} y={420} w={74} drop={420} color="green" />
        <div className="absolute inset-x-0 flex flex-col items-center" style={{ top: 820 }}>
          <Title size={150} oneLine={false} />
          <p className="font-hand font-semibold" style={{ marginTop: 18, fontSize: 64, color: XMAS.gold, transform: "rotate(-2deg)" }}>
            and a happy new year!
          </p>
        </div>
        <Star x={110} y={1330} w={60} rotate={-12} />
        <Star x={1010} y={1440} w={46} rotate={10} />
        <Star x={150} y={1700} w={36} rotate={8} />
        <Tree x={(w - 680) / 2 - 40} y={1290} w={680} />
        <Drift w={w} h={h} top={2110} />
        <GiftBox x={760} y={1830} w={300} tag="for you" />
        <Holly x={60} y={2040} w={190} rotate={-8} />
        <CandyCane x={1040} y={2040} w={86} rotate={14} />
        <div className="absolute inset-x-0 flex justify-center" style={{ top: 2300 }}>
          <Signature scale={1.2} line="bignifs.vercel.app" />
        </div>
      </Cover>
    );
  }

  const L = {
    portrait: { snow: 90, lights: { sag: 46, pins: 4, bulb: 22 }, kicker: 290, title: 150, gap: 40, note: 76, giftW: 430, giftTop: 735, drift: 1150, sig: 1218, sigScale: 1, arrow: { w: 120, h: 150 } },
    square: { snow: 70, lights: { sag: 40, pins: 4, bulb: 20 }, kicker: 230, title: 128, gap: 34, note: 66, giftW: 390, giftTop: 520, drift: 890, sig: 950, sigScale: 0.92, arrow: { w: 100, h: 90 } },
    story: { snow: 130, lights: { sag: 52, pins: 3, bulb: 24 }, kicker: 420, title: 168, gap: 48, note: 84, giftW: 520, giftTop: 1040, drift: 1500, sig: 1560, sigScale: 1.05, arrow: { w: 140, h: 190 } },
  }[size];
  const oneLine = size === "square";
  return (
    <Cover w={w} h={h}>
      <Snow w={w} h={h} count={L.snow} size={10} seed={size.length * 13} opacity={0.65} />
      <Lights x={-20} y={size === "story" ? 150 : -8} w={w + 40} sag={L.lights.sag} pins={L.lights.pins} bulb={L.lights.bulb} seed={4} />
      {/* baubles hang from the lights, clear of the words */}
      <Bauble x={86} y={(size === "story" ? 190 : 30) + 90} w={84} drop={(size === "story" ? 190 : 30) + 90} color="red" />
      <Bauble x={size === "square" ? 900 : 880} y={(size === "story" ? 190 : 30) + 60} w={size === "square" ? 92 : 108} drop={(size === "story" ? 190 : 30) + 60} color="gold" mark="BN" />
      {size !== "square" && <Bauble x={770} y={(size === "story" ? 190 : 30) + 150} w={66} drop={(size === "story" ? 190 : 30) + 150} color="green" />}
      <Bauble x={230} y={(size === "story" ? 190 : 30) + 40} w={58} drop={(size === "story" ? 190 : 30) + 40} color="cream" />

      <div className="absolute inset-x-0 flex flex-col items-center" style={{ top: L.kicker }}>
        <Kicker size={size === "square" ? 26 : 30}>Season’s greetings · 2026</Kicker>
        <div style={{ marginTop: L.gap * 0.9 }}>
          <Title size={L.title} oneLine={oneLine} />
        </div>
        <div style={{ marginTop: L.gap, marginRight: L.giftW * 0.32 }}>
          <GiftNote size={L.note} arrow={L.arrow} />
        </div>
      </div>

      <Star x={130} y={L.giftTop + L.giftW * 0.2} w={58} rotate={-12} />
      <Star x={w - 190} y={L.giftTop + L.giftW * 0.05} w={44} rotate={14} />
      <Drift w={w} h={h} top={L.drift} />
      <Holly x={(w - L.giftW) / 2 - L.giftW * 0.42} y={L.drift - L.giftW * 0.2} w={L.giftW * 0.5} rotate={-6} />
      <CandyCane x={(w + L.giftW) / 2 - L.giftW * 0.02} y={L.drift - L.giftW * 0.4} w={L.giftW * 0.28} rotate={14} />
      <GiftBox x={(w - L.giftW) / 2 + L.giftW * 0.08} y={L.giftTop} w={L.giftW} tag="for you" />

      <div className="absolute inset-x-0 flex justify-center" style={{ top: L.sig }}>
        <Signature scale={L.sigScale} line={UNWRAP} />
      </div>
    </Cover>
  );
}

/** Fit a handwritten name on one line: long names get a smaller pen. */
const nameSize = (text: string, max: number, width: number) => Math.min(max, width / Math.max(1, text.length * 0.43));

/**
 * The personal card (1080×1350) people make inside the present: "Dear Ada," on the cover,
 * Merry Christmas, a wish, and who it's from. Either name can be left out.
 */
export function PersonalCard({ to, from }: { to: string; from: string }) {
  const w = 1080, h = 1350;
  const dear = to.trim() ? `Dear ${to.trim()},` : "";
  const sign = from.trim() ? `with love, ${from.trim()}` : "";
  return (
    <Cover w={w} h={h}>
      <Snow w={w} h={h} count={90} size={10} seed={31} opacity={0.65} />
      <Lights x={-20} y={-8} w={w + 40} sag={46} pins={4} bulb={22} seed={4} />
      <Bauble x={86} y={120} w={84} drop={120} color="red" />
      <Bauble x={880} y={90} w={108} drop={90} color="gold" mark="BN" />
      <Bauble x={770} y={180} w={66} drop={180} color="green" />
      <Bauble x={230} y={70} w={58} drop={70} color="cream" />

      <div className="absolute inset-x-0 flex flex-col items-center text-center" style={{ top: 280, padding: "0 90px" }}>
        <Kicker size={28}>Season’s greetings · 2026</Kicker>
        {dear && (
          <p className="whitespace-nowrap font-hand font-semibold" style={{ marginTop: 34, fontSize: nameSize(dear, 92, 860), lineHeight: 1.05, color: XMAS.gold, transform: "rotate(-2deg)" }}>
            {dear}
          </p>
        )}
        <div style={{ marginTop: dear ? 26 : 48 }}>
          <Title size={118} oneLine />
        </div>
        <p className="font-hand font-semibold" style={{ marginTop: 34, fontSize: 56, lineHeight: 1.15, color: XMAS.cream }}>
          Wishing you joy, rest and a great 2027
        </p>
        {sign && (
          <p className="whitespace-nowrap font-hand font-semibold" style={{ marginTop: 18, fontSize: nameSize(sign, 60, 820), lineHeight: 1.1, color: XMAS.gold, transform: "rotate(-2deg)" }}>
            {sign}
          </p>
        )}
      </div>

      <Star x={130} y={930} w={58} rotate={-12} />
      <Star x={w - 190} y={900} w={44} rotate={14} />
      <Drift w={w} h={h} top={1150} />
      <Holly x={250} y={1080} w={170} rotate={-6} />
      <CandyCane x={740} y={1010} w={100} rotate={14} />
      <GiftBox x={(w - 330) / 2} y={850} w={330} tag="for you" />
      <div className="absolute inset-x-0 flex justify-center" style={{ top: 1218 }}>
        <Signature scale={1} line="Made at bignifs.vercel.app/gift" />
      </div>
    </Cover>
  );
}
