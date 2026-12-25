"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { m } from "framer-motion";
import { Snowflake, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { GiftBox } from "@/components/christmas/Ornaments";
import { WALLPAPER, WALLPAPER_ALT, saveWallpaper } from "@/components/christmas/wallpaper";
import { setSnow, setUnwrapped, track, useHoliday } from "./store";
import { BTN, Giveaway } from "./Giveaway";
import { sendGift } from "./share";
import { Tape } from "@/components/ui/Tape";
import { useCalm } from "./HolidayDrop";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

/** The Christmas window: a present to open, with two gifts inside. */
export function HolidayModal({ onClose }: { onClose: () => void }) {
  const calm = useCalm();
  const dialog = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // focus in, Esc out, Tab stays inside, the page behind doesn't scroll
  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    dialog.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
      if (e.key !== "Tab" || !dialog.current) return;
      const els = [...dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.documentElement.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
      <m.div aria-hidden className="absolute inset-0 bg-[#0B1533]/55 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} onClick={onClose} />
      <m.div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 80, rotate: -4 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
        transition={calm ? { duration: 0.15 } : { type: "spring", stiffness: 420, damping: 26, mass: 0.8 }}
        style={{ transformOrigin: "90% 100%" }}
        className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[22px] border border-rule-strong bg-paper-card shadow-[0_30px_80px_-20px_rgba(11,21,51,0.6)] sm:max-w-[520px] sm:rounded-[22px]"
      >
        <Header titleId={titleId} onClose={onClose} calm={calm} />
        <div data-lenis-prevent className="ruled-page min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {/* a ruled notebook page with its red margin line */}
          <div className="relative min-h-full pb-[max(1.75rem,env(safe-area-inset-bottom))] pl-9 pr-5 pt-7 sm:pb-8 sm:pl-14 sm:pr-8">
            <span aria-hidden className="absolute inset-y-0 left-4 w-px bg-margin sm:left-7" />
            <Present />
          </div>
        </div>
      </m.div>
    </div>
  );
}

function Header({ titleId, onClose, calm }: { titleId: string; onClose: () => void; calm: boolean }) {
  const { snow } = useHoliday();
  return (
    // the notebook's navy cloth cover, gold stitching round the edge
    <div className="cloth relative shrink-0 bg-accent px-6 pb-7 pt-5 sm:px-8 sm:pb-8 sm:pt-6">
      <div className="relative flex items-center justify-between gap-3">
        <span className="font-hand text-[24px] leading-none text-gold">Merry Christmas! 🎄</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            role="switch"
            aria-checked={snow && !calm}
            aria-label="Snow"
            onClick={() => setSnow(!snow)}
            disabled={calm}
            className="flex h-9 items-center gap-2 rounded-full bg-black/20 px-3 text-[13px] font-bold text-[#FBFAF6] disabled:opacity-60"
          >
            <Snowflake aria-hidden className="size-4" strokeWidth={2} />
            <span aria-hidden className={cn("relative h-[18px] w-8 rounded-full transition-colors", snow && !calm ? "bg-gold" : "bg-paper-card/30")}>
              <span className={cn("absolute top-[2px] size-[14px] rounded-full bg-paper-card shadow transition-[left]", snow && !calm ? "left-[16px]" : "left-[2px]")} />
            </span>
          </button>
          <button type="button" data-autofocus onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full bg-black/20 text-[#FBFAF6] hover:bg-black/30">
            <X aria-hidden className="size-[18px]" strokeWidth={2.2} />
          </button>
        </div>
      </div>
      <h2 id={titleId} className="relative mt-2.5 font-display text-[27px] font-semibold leading-[1.08] tracking-[-0.02em] sm:mt-3 sm:text-[34px]" style={{ color: "#FBFAF6" }}>
        Big NIFS has a gift for you
      </h2>
    </div>
  );
}

/* ───────────── 1 · the gift ───────────── */

/** Confetti flying out of the box: fixed numbers, so it's the same burst every time. */
const BITS = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2;
  const d = 90 + ((i * 37) % 70);
  return { x: Math.cos(a) * d, y: Math.sin(a) * d - 90, r: (i * 47) % 360, c: ["#FFD233", "#C8373C", "#7BD389", "#FBFAF6", "#7FB2FF"][i % 5], delay: (i % 6) * 0.03 };
});

const KEYFRAMES = `
@keyframes hd-wiggle-box { 0%, 86%, 100% { transform: rotate(0); } 89% { transform: rotate(-4deg); } 93% { transform: rotate(4deg); } 96% { transform: rotate(-2deg); } }
@keyframes hd-bit { 0% { transform: translate(0, 0) rotate(0); opacity: 1; } 75% { opacity: 1; } 100% { transform: translate(var(--x), calc(var(--y) + 50px)) rotate(var(--r)); opacity: 0; } }
@keyframes hd-rise { from { transform: translateY(18px); opacity: 0; } to { transform: none; opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .hd-anim { animation: none !important; } }
`;

/**
 * The present. Tap it and the lid comes off: inside are two gifts, a Christmas wallpaper and the
 * chance to win an app or website. Once unwrapped (or entered) it stays open on later visits.
 */
function Present() {
  const calm = useCalm();
  const { unwrapped, ticket } = useHoliday();
  const [opening, setOpening] = useState(false);
  const [burst, setBurst] = useState(false);
  const [note, setNote] = useState("");
  const isOpen = unwrapped || Boolean(ticket);

  const unwrap = () => {
    if (opening) return;
    setOpening(true);
    track("gift_opened");
    if (calm) return setUnwrapped();
    setBurst(true);
    setTimeout(setUnwrapped, 700);
    setTimeout(() => setBurst(false), 1500);
  };

  return (
    <div className="relative">
      <style>{KEYFRAMES}</style>
      {burst && (
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-[150px] z-10">
          {BITS.map((b, i) => (
            <span
              key={i}
              className="hd-anim absolute block rounded-[2px]"
              style={{ width: 9, height: 14, background: b.c, ["--x" as string]: `${b.x}px`, ["--y" as string]: `${b.y}px`, ["--r" as string]: `${b.r}deg`, animation: `hd-bit 1.3s ${b.delay}s cubic-bezier(.15,.7,.3,1) forwards` }}
            />
          ))}
        </div>
      )}

      {!isOpen ? (
        <section aria-labelledby="hd-gift" className="relative rounded-2xl border border-rule bg-paper-card px-5 pb-6 pt-7 text-center shadow-paper">
          <Tape className="-top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-[3deg]" />
          <p className="text-label font-bold uppercase text-crimson">2 gifts inside</p>
          <h3 id="hd-gift" className="mt-2 font-display text-[22px] font-semibold leading-tight text-ink">Tap the present to open it</h3>
          <button
            type="button"
            onClick={unwrap}
            aria-label="Open the present"
            className="mx-auto mt-3 block w-[min(58vw,220px)] cursor-pointer rounded-[20px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <div className="hd-anim relative aspect-square" style={{ animation: opening ? undefined : "hd-wiggle-box 3.2s ease-in-out infinite" }}>
              <GiftBox x={0} y={0} w={0} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} tag="for you" lidLift={opening ? 110 : 0} lidTilt={opening ? -18 : 0} />
            </div>
          </button>
        </section>
      ) : (
        <div className="hd-anim" style={{ animation: calm ? undefined : "hd-rise 0.5s ease-out both" }}>
          <section aria-labelledby="hd-gift" className="relative rounded-2xl border border-rule bg-paper-card px-5 pb-5 pt-7 text-center shadow-paper">
            <Tape className="-top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-[3deg]" />
            <p className="text-label font-bold uppercase text-crimson">Gift 1 · For your phone</p>
            <h3 id="hd-gift" className="mt-2 font-display text-[22px] font-semibold leading-tight text-ink">A Christmas wallpaper, drawn by me</h3>
            {/* the wallpaper in a phone, so it reads as one; press and hold also saves it */}
            <div className="mx-auto mt-4 w-[min(46vw,170px)] rounded-[28px] bg-[#0B1430] p-[7px] shadow-[0_18px_40px_-14px_rgba(11,20,48,0.6)]">
              <Image src={WALLPAPER} alt={WALLPAPER_ALT} width={1170} height={2532} sizes="170px" className="block h-auto w-full rounded-[22px]" />
            </div>
            <button
              type="button"
              onClick={async () => {
                const msg = await saveWallpaper();
                if (msg) setNote(msg);
              }}
              className={cn(BTN, "mt-5 h-12 w-full text-[17px]")}
            >
              Save wallpaper
            </button>
            <button
              type="button"
              onClick={async () => setNote(await sendGift())}
              className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-[14px] border-[1.5px] border-accent bg-paper-card font-display text-[17px] font-semibold text-accent shadow-[0_3px_0_rgba(31,58,138,0.85)] transition-[transform,box-shadow] duration-200 ease-editorial hover:bg-accent/[0.06] active:translate-y-[2px] active:shadow-[0_1px_0_rgba(31,58,138,0.85)]"
            >
              Send this gift to a friend 🎁
            </button>
            <p aria-live="polite" className="mt-2 min-h-[20px] text-[14px] font-semibold text-ink-muted">{note}</p>
          </section>
          <div className="mt-9">
            <Giveaway label="Gift 2 · Win a free app or website" />
          </div>
        </div>
      )}
    </div>
  );
}
