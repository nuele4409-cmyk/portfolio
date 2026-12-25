"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { GiftBox, Holly, Lights, SantaHat, Snow, XMAS } from "@/components/christmas/Ornaments";

const WALLPAPER = "/gift/big-nifs-christmas-wallpaper.jpg";
const WALLPAPER_NAME = "big-nifs-christmas-wallpaper.jpg";

/** Confetti pieces flying out of the box: fixed numbers, so it's the same burst every time. */
const BITS = Array.from({ length: 26 }, (_, i) => {
  const a = (i / 26) * Math.PI * 2;
  const d = 120 + ((i * 37) % 90);
  return { x: Math.cos(a) * d, y: Math.sin(a) * d - 120, r: (i * 47) % 360, c: [XMAS.gold, XMAS.red, "#7BD389", XMAS.cream, "#7FB2FF"][i % 5], delay: (i % 6) * 0.03 };
});

/**
 * Tap the present, the lid comes off, and the gift is a Christmas wallpaper. On a phone, "Save
 * wallpaper" opens the share sheet (Save Image / Photos); elsewhere it downloads.
 */
export function GiftClient() {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [note, setNote] = useState("");

  const unwrap = () => {
    if (open) return;
    setOpen(true);
    setTimeout(() => setShown(true), 650);
  };

  const save = async () => {
    try {
      const blob = await (await fetch(WALLPAPER)).blob();
      const file = new File([blob], WALLPAPER_NAME, { type: "image/jpeg" });
      const phone = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
      if (phone && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        setNote("Saved? Open Photos, pick it and choose “Use as Wallpaper”.");
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = WALLPAPER_NAME;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
      setNote("Downloaded. Set it as your wallpaper from your photos.");
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
      setNote("Press and hold the picture and choose Save to Photos.");
    }
  };

  const pass = async () => {
    const url = window.location.href;
    const text = "Big NIFS left a gift for you 🎁 Unwrap it:";
    try {
      if (navigator.share) return await navigator.share({ title: "A gift for you", text, url });
      await navigator.clipboard.writeText(`${text} ${url}`);
      setNote("Link copied. Paste it to a friend.");
    } catch {
      /* closed the share sheet */
    }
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

      <div className="relative mx-auto flex min-h-[100svh] max-w-[560px] flex-col items-center px-5 pb-10 pt-20">
        <p className="font-sans text-[13px] font-bold uppercase tracking-[0.22em]" style={{ color: XMAS.gold }}>
          Season’s greetings · 2026
        </p>
        <h1 className="mt-3 font-hand text-[44px] font-semibold leading-[1.05] sm:text-[54px]" style={{ color: XMAS.gold, transform: "rotate(-2deg)" }}>
          Big NIFS left a gift for you
        </h1>

        {!shown ? (
          <>
            <button
              type="button"
              onClick={unwrap}
              aria-label="Unwrap the present"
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
              Tap the present to unwrap it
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
            <p className="mt-4 max-w-[30ch] font-sans text-[17px] font-semibold leading-relaxed" style={{ color: "rgba(251,250,246,0.88)" }}>
              Thank you for using, testing and sharing what I build this year. Your gift: a Christmas wallpaper for your phone, drawn by me.
            </p>

            {/* the wallpaper in a phone, so it reads as one; press and hold also saves it */}
            <div className="relative mt-7 w-[min(62vw,250px)] rounded-[38px] bg-[#0B1430] p-[9px] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={WALLPAPER} alt="Christmas wallpaper: Merry Christmas, a wrapped present and the Big NIFS logo in a Santa hat" className="block w-full rounded-[30px]" />
              <Holly x={-46} y={-26} w={96} rotate={-18} />
            </div>

            <button type="button" onClick={save} className="mt-7 h-12 w-full max-w-[320px] rounded-[14px] font-display text-[18px] font-semibold shadow-[0_3px_0_#D9A21B] active:translate-y-[2px]" style={{ background: XMAS.gold, color: XMAS.navyDark }}>
              Save wallpaper
            </button>
            {note && (
              <p role="status" className="mt-3 text-[14px] font-bold" style={{ color: XMAS.gold }}>
                {note}
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[15px] font-bold">
              <button type="button" onClick={pass} className="rounded-full border-[1.5px] px-4 py-2" style={{ borderColor: "rgba(251,250,246,0.5)" }}>
                Send a gift to a friend 🎁
              </button>
              <Link href="/" className="rounded-full px-4 py-2 underline underline-offset-4">
                See what I build →
              </Link>
            </div>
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
