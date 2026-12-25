"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Snowflake } from "lucide-react";
import { HOLIDAY_DROP_ENABLED } from "./config";
import { setMode, setSnow, track, useHoliday } from "./store";

// Nothing below loads until someone opens the gift (or had it open before, for the snow).
const HolidayModal = dynamic(() => import("./HolidayModal").then((m) => m.HolidayModal), { ssr: false });
const Snowfall = dynamic(() => import("./Snowfall").then((m) => m.Snowfall), { ssr: false });

const CALM = "(prefers-reduced-motion: reduce)";
const watchCalm = (change: () => void) => {
  const q = window.matchMedia(CALM);
  q.addEventListener("change", change);
  return () => q.removeEventListener("change", change);
};
export const useCalm = () => useSyncExternalStore(watchCalm, () => window.matchMedia(CALM).matches, () => true);

/**
 * The Christmas gift in the corner. It opens by itself only from a shared link (?giveaway=1).
 * The first open turns on the snow and a twinkle on buttons, which the visitor can switch off
 * from the window or the little snowflake beside the gift.
 */
export function HolidayDrop() {
  if (!HOLIDAY_DROP_ENABLED) return null;
  return <Drop />;
}

function Drop() {
  const { mode, snow } = useHoliday();
  const calm = useCalm();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  const show = useCallback(() => {
    setOpen(true);
    setMode(true);
    track("holiday_modal_opened");
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }, []);

  // a shared ticket link opens the giveaway straight away
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- opening from the shared link on arrival
    if (q.has("giveaway") || q.get("drop") === "ticket") show();
  }, [show]);

  useEffect(() => {
    document.documentElement.classList.toggle("holiday-mode", mode);
    return () => document.documentElement.classList.remove("holiday-mode");
  }, [mode]);

  return (
    <>
      <style>{TWINKLE}</style>
      {mode && snow && !calm && <Snowfall />}
      <div className="fixed bottom-4 right-4 z-[70] flex items-end gap-2 sm:bottom-6 sm:right-6 print:hidden">
        {mode && (
          <button
            type="button"
            onClick={() => setSnow(!snow)}
            aria-pressed={snow}
            aria-label={snow ? "Turn the snow off" : "Turn the snow on"}
            title={snow ? "Snow off" : "Snow on"}
            className="grid size-10 place-items-center rounded-full border border-rule-strong bg-paper-card/95 text-accent shadow-[0_2px_0_rgba(20,39,94,0.18)] backdrop-blur transition-colors hover:border-accent"
          >
            <Snowflake aria-hidden className={snow ? "size-[18px]" : "size-[18px] opacity-40"} strokeWidth={1.9} />
            {!snow && <span aria-hidden className="absolute h-[2px] w-5 rotate-45 rounded bg-accent/60" />}
          </button>
        )}
        <button
          ref={trigger}
          type="button"
          onClick={show}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label="Open your Christmas gift from Big NIFS"
          className="hd-gift cloth group relative grid size-14 place-items-center rounded-[16px] bg-accent after:hidden shadow-[0_3px_0_#14275E,0_10px_24px_-10px_rgba(20,39,94,0.6)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-[2px] sm:size-[60px]"
        >
          <GiftIcon />
          <span className="pointer-events-none absolute -top-2 right-[-6px] rounded-full bg-crimson px-1.5 py-[1px] font-display text-[11px] font-bold leading-[16px] text-paper-card shadow-sm">
            Gift
          </span>
        </button>
      </div>
      {open && <HolidayModal onClose={close} />}
    </>
  );
}

/** A small present: ribbon cross and a bow that lifts on hover. */
function GiftIcon() {
  return (
    <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden className="overflow-visible">
      <rect x="7" y="17" width="26" height="17" rx="2.5" fill="#B8322A" />
      <rect x="18" y="17" width="4" height="17" fill="#FFD233" />
      <g className="origin-[20px_15px] transition-transform duration-300 ease-[cubic-bezier(.2,.9,.3,1.4)] group-hover:-translate-y-[3px] group-hover:-rotate-6">
        <rect x="5" y="12" width="30" height="6" rx="2" fill="#D9473E" />
        <rect x="18" y="12" width="4" height="6" fill="#FFD233" />
        <path d="M20 12c-3.5-5.5-9-5-8.5-1.5.4 2.6 5 2.2 8.5 1.5Zm0 0c3.5-5.5 9-5 8.5-1.5-.4 2.6-5 2.2-8.5 1.5Z" fill="#FFD233" stroke="#E0B21E" strokeWidth=".8" />
      </g>
    </svg>
  );
}

/** Holiday Mode's twinkle: only while html.holiday-mode is on, and still (just a glow) for reduced motion. */
const TWINKLE = `
@keyframes hd-twinkle { 0%, 100% { opacity: 0; transform: scale(.4) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(90deg); } }
@keyframes hd-wiggle { 0%, 88%, 100% { transform: rotate(0); } 91% { transform: rotate(-7deg); } 94% { transform: rotate(6deg); } 97% { transform: rotate(-3deg); } }
.hd-gift { animation: hd-wiggle 6s 3s ease-in-out infinite; }
html.holiday-mode main a.bg-accent:hover, html.holiday-mode main a.bg-gold:hover, html.holiday-mode main button.bg-accent:hover {
  box-shadow: 0 3px 0 #14275E, 0 0 0 3px rgba(255, 210, 51, .45), 0 0 22px rgba(255, 210, 51, .45);
}
html.holiday-mode main a.bg-accent::before, html.holiday-mode main a.bg-gold::before {
  content: "✦"; position: absolute; top: -9px; right: -5px; font-size: 15px; line-height: 1; color: #FFD233;
  text-shadow: 0 0 6px rgba(255, 210, 51, .9); opacity: 0; pointer-events: none;
}
html.holiday-mode main a.bg-accent:hover::before, html.holiday-mode main a.bg-gold:hover::before { animation: hd-twinkle 1.1s ease-in-out infinite; }
html.holiday-mode main p a:hover, html.holiday-mode footer a:hover { text-shadow: 0 0 12px rgba(255, 210, 51, .85); }
@media (prefers-reduced-motion: reduce) {
  .hd-gift { animation: none; }
  html.holiday-mode main a.bg-accent:hover::before, html.holiday-mode main a.bg-gold:hover::before { animation: none; opacity: 1; transform: none; }
}
`;
