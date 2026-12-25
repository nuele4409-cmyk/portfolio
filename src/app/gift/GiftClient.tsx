"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Volume2, VolumeX } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { GiftBox, Lights, SantaHat, Snow, XMAS } from "@/components/christmas/Ornaments";
import { HOLIDAY_DROP_ENABLED, SITE_URL } from "@/holiday/config";
import { GiftsInside } from "@/holiday/Gifts";
import { track } from "@/holiday/store";


/** Confetti pieces flying out of the box: fixed numbers, so it's the same burst every time. */
const BITS = Array.from({ length: 26 }, (_, i) => {
  const a = (i / 26) * Math.PI * 2;
  const d = 120 + ((i * 37) % 90);
  return { x: Math.cos(a) * d, y: Math.sin(a) * d - 120, r: (i * 47) % 360, c: [XMAS.gold, XMAS.red, "#7BD389", XMAS.cream, "#7FB2FF"][i % 5], delay: (i % 6) * 0.03 };
});

/** The page's sound: the lid pop and a sparkle, then Jingle Bells (made for this page; the tune is from 1857). Plays once. */
const SOUND = "/gift/christmas-sound.mp3";
const MUSIC_FROM = 0.9; // playing again skips the lid pop
const SOUND_KEY = "hd-sound"; // "off" once someone turns the music off

function soundWanted() {
  try {
    return localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}
function rememberSound(on: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {}
}

/**
 * Tap the present, the lid comes off, and inside are the same gifts as the present on the site:
 * a card to make for someone, a 2027 calendar and wallpapers, and the giveaway.
 */
export function GiftClient({ from = "" }: { from?: string }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  // one step for /admin/holiday: they reached the gift page
  useEffect(() => track("gift_page_viewed", { sent: !!from }), [from]);

  // load the sound early, so the pop lands with the tap; pause it when they leave the page (e.g. to send the card)
  useEffect(() => {
    const a = new Audio(SOUND);
    a.preload = "auto";
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    a.addEventListener("play", on);
    a.addEventListener("pause", off);
    a.addEventListener("ended", off);
    audio.current = a;
    const away = () => document.hidden && a.pause();
    document.addEventListener("visibilitychange", away);
    return () => {
      document.removeEventListener("visibilitychange", away);
      a.pause();
      a.removeAttribute("src");
      audio.current = null;
    };
  }, []);

  // browsers only allow sound after a tap: the gift tap starts it, this button stops or replays it
  const toggleSound = () => {
    const a = audio.current;
    if (!a) return;
    if (!a.paused) {
      a.pause();
      rememberSound(false);
      return;
    }
    if (a.ended || a.currentTime < MUSIC_FROM) a.currentTime = MUSIC_FROM;
    a.play().catch(() => {});
    rememberSound(true);
  };

  const unwrap = () => {
    if (open) return;
    const a = audio.current;
    if (a && a.paused && soundWanted()) {
      a.currentTime = 0;
      a.play().catch(() => {});
    }
    setOpen(true);
    track("gift_opened", { where: "page" });
    setTimeout(() => setShown(true), 650);
  };

  // smooth for most people, instant with reduced motion; focus moves to the heading for keyboard users
  const toGiveaway = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("gift-3");
    if (!target) return;
    e.preventDefault();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // a set gap above Gift 3 (the site's header offset doesn't apply here: this page has no header)
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 24, behavior: calm ? "instant" : "smooth" });
    document.getElementById("hd-win")?.focus({ preventScroll: true });
  };

  return (
    <main className="relative min-h-[100svh] overflow-hidden text-center" style={{ background: `radial-gradient(120% 70% at 50% 0%, #2A4BA8 0%, ${XMAS.navy} 45%, ${XMAS.navyDark} 100%)`, color: XMAS.cream }}>
      <style>{`
        @keyframes gift-snow { from { transform: translateY(-50%); } to { transform: translateY(0); } }
        @keyframes gift-wiggle { 0%, 86%, 100% { transform: rotate(0); } 89% { transform: rotate(-4deg); } 93% { transform: rotate(4deg); } 96% { transform: rotate(-2deg); } }
        @keyframes gift-bit { 0% { transform: translate(0, 0) rotate(0); opacity: 1; } 75% { opacity: 1; } 100% { transform: translate(var(--x), calc(var(--y) + 60px)) rotate(var(--r)); opacity: 0; } }
        @keyframes gift-rise { from { transform: translateY(24px); opacity: 0; } to { transform: none; opacity: 1; } }
        @media (prefers-reduced-motion: reduce) { .gift-anim { animation: none !important; } }
      `}</style>
      <div aria-hidden className="absolute inset-0" style={{ backgroundImage: "var(--grain-light), var(--grain)", backgroundSize: "180px 180px, 220px 220px", opacity: 0.4 }} />
      {/* falling snow: two screens of flakes sliding down forever */}
      <div aria-hidden className="gift-anim pointer-events-none absolute inset-x-0 top-0" style={{ height: "200%", animation: "gift-snow 26s linear infinite" }}>
        <div className="relative h-1/2">
          <Snow w={1400} h={1000} count={90} size={8} seed={3} opacity={0.6} />
        </div>
        <div className="relative h-1/2">
          <Snow w={1400} h={1000} count={90} size={8} seed={3} opacity={0.6} />
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
        <div className="relative" style={{ width: 1400, height: 90 }}>
          <Lights x={0} y={-6} w={1400} sag={28} pins={6} bulb={16} seed={9} />
        </div>
      </div>

      <button
        type="button"
        onClick={toggleSound}
        aria-label={playing ? "Turn the music off" : "Play the music"}
        title={playing ? "Music off" : "Play music"}
        className="fixed right-3 top-3 z-30 grid size-11 place-items-center rounded-full border-2 shadow-[0_6px_18px_rgba(0,0,0,0.35)] backdrop-blur-sm focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-gold"
        style={{ background: "rgba(14,26,66,0.85)", borderColor: XMAS.gold, color: XMAS.gold }}
      >
        {playing ? <Volume2 aria-hidden className="size-5" strokeWidth={2.2} /> : <VolumeX aria-hidden className="size-5" strokeWidth={2.2} />}
      </button>

      <div className="relative mx-auto flex min-h-[100svh] max-w-[560px] flex-col items-center px-5 pb-10 pt-20">
        <p className="font-sans text-[13px] font-bold uppercase tracking-[0.22em]" style={{ color: XMAS.gold }}>
          Season’s greetings · 2026
        </p>
        <h1 className="mt-3 font-hand text-[44px] font-semibold leading-[1.05] sm:text-[54px]" style={{ color: XMAS.gold, transform: "rotate(-2deg)" }}>
          {from ? `${from} left you a gift` : "Big NIFS left a gift for you"}
        </h1>

        {!shown ? (
          <>
            <button
              type="button"
              onClick={unwrap}
              aria-label="Open the gift"
              className="relative mt-10 block w-[min(78vw,340px)] cursor-pointer rounded-[24px] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              <div className="gift-anim relative aspect-square" style={{ animation: open ? undefined : "gift-wiggle 3.2s ease-in-out infinite" }}>
                <GiftBox x={0} y={0} w={0} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} tag="for you" lidLift={open ? 130 : 0} lidTilt={open ? -18 : 0} />
              </div>
              {open && (
                <div aria-hidden className="absolute left-1/2 top-[38%]">
                  {BITS.map((b, i) => (
                    <span
                      key={i}
                      className="gift-anim absolute block rounded-[2px]"
                      style={{ width: 10, height: 16, background: b.c, ["--x" as string]: `${b.x}px`, ["--y" as string]: `${b.y}px`, ["--r" as string]: `${b.r}deg`, animation: `gift-bit 1.3s ${b.delay}s cubic-bezier(.15,.7,.3,1) forwards` }}
                    />
                  ))}
                </div>
              )}
            </button>
            <p className="mt-6 font-sans text-[17px] font-bold" style={{ color: XMAS.cream }}>
              Tap the gift to open it
            </p>
          </>
        ) : (
          <div className="gift-anim mt-6 flex w-full flex-col items-center" style={{ animation: "gift-rise 0.6s ease-out both" }}>
            <h2 className="font-display text-[46px] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-[56px]" style={{ color: XMAS.cream }}>
              <span className="relative inline-block">
                <SantaHat x={-8} y={-10} w={30} rotate={-14} />M
              </span>
              erry{" "}
              <span className="relative inline-block px-[0.1em]" style={{ color: XMAS.navyDark }}>
                <span aria-hidden className="absolute inset-x-0 bottom-[6%] top-[18%] -rotate-[1.2deg] rounded-[4px]" style={{ background: XMAS.gold }} />
                <span className="relative">Christmas!</span>
              </span>
            </h2>
            <p className="mt-4 max-w-[32ch] font-sans text-[17px] font-semibold leading-relaxed" style={{ color: "rgba(251,250,246,0.88)" }}>
              Thank you for using, testing and sharing what I build this year. Here are 3 gifts for you.
            </p>
            {HOLIDAY_DROP_ENABLED && (
              <a href="#gift-3" onClick={toGiveaway} className="mt-2 rounded-full px-4 py-2 text-[15px] font-bold underline underline-offset-4">
                Win a free app or website ↓
              </a>
            )}

            {/* the same gifts as the present in the site's window, on a notebook page */}
            <div className="ruled-page relative mt-9 w-full rounded-[22px] border border-rule-strong pb-6 pl-9 pr-5 pt-8 text-left text-ink shadow-[0_24px_60px_rgba(0,0,0,0.35)] sm:pl-14 sm:pr-8">
              <span aria-hidden className="absolute inset-y-0 left-4 w-px bg-margin sm:left-7" />
              <GiftsInside shareUrl={`${SITE_URL}/gift?utm_source=giveaway&utm_medium=gift`} giveaway={HOLIDAY_DROP_ENABLED} />
            </div>
            <Link href="/" className="mt-6 rounded-full px-4 py-2 text-[15px] font-bold underline underline-offset-4">
              See what I build →
            </Link>
          </div>
        )}

        <div className="mt-auto flex items-center gap-3 pt-12">
          <span className="relative">
            <Logo tone="gold" />
            <SantaHat x={-14} y={-22} w={40} rotate={-20} />
          </span>
          <span className="font-sans text-[15px] font-bold" style={{ color: "rgba(251,250,246,0.85)" }}>
            @_big_nifs_
          </span>
        </div>
      </div>
    </main>
  );
}
