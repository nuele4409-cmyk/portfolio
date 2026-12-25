"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Hand, RotateCcw, Search, Share2 } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { inkFor, type CardFor } from "./Card";
import { PAGE_URL, WRAPPED } from "./content";
import { Holly, Lights, Sparkle } from "./Decor";
import { matchScore } from "./search";
import { SoundButton } from "./Story";
import type { Fx } from "./sound";

type Entry = CardFor & { id: string; names: string[]; star: boolean };

/** One list: the ones who carried me first (with a gold star), then everyone who showed up. */
const ENTRIES: Entry[] = [
  ...WRAPPED.people.map((p, i) => ({ id: `n${i}`, name: p.name, note: p.note, doodle: p.doodle, wall: false, star: true, names: [p.name, ...(p.aka ?? [])] })),
  ...WRAPPED.wall.map((w, i) => ({ id: `n${WRAPPED.people.length + i}`, name: w.name, wall: true, star: false, names: [w.name, ...(w.aka ?? [])] })),
];
const tilt = (id: string) => (([...id].reduce((h, c) => h + c.charCodeAt(0), 0) % 7) - 3) * 0.8;

export function People({ playing, onSound, play, onReplay, onCard, cardOpen }: { playing: boolean; onSound: () => void; play: (k: Fx) => void; onReplay: () => void; onCard: (p: CardFor) => void; cardOpen: boolean }) {
  const [q, setQ] = useState("");
  const [found, setFound] = useState("");
  const [demo, setDemo] = useState(false);
  const [onList, setOnList] = useState(false);
  const [shared, setShared] = useState("");
  const listRef = useRef<HTMLElement>(null);

  const results = useMemo(
    () => (q.trim() ? ENTRIES.map((e) => ({ e, s: matchScore(q, e.names) })).filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 6).map((r) => r.e) : []),
    [q],
  );

  // the list shows how it works once (a name pops, a finger taps it); the reminder stays while it's on screen
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnList(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    const first = document.getElementById("n0");
    const demoIo = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        demoIo.disconnect();
        setDemo(true);
        setTimeout(() => setDemo(false), 2600);
      },
      { rootMargin: "-25% 0px -25% 0px", threshold: 1 },
    );
    if (first) demoIo.observe(first);
    return () => {
      io.disconnect();
      demoIo.disconnect();
    };
  }, []);

  const openCard = (p: CardFor) => {
    play("open");
    onCard(p);
  };
  const jump = (e: Entry) => {
    setQ("");
    setFound(e.id);
    document.getElementById(e.id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    setTimeout(() => setFound((f) => (f === e.id ? "" : f)), 7000);
  };
  const share = async () => {
    const url = `https://${PAGE_URL}`;
    const text = `My ${WRAPPED.year}, wrapped. Are you in it? 👀`;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setShared("Link copied. Paste it anywhere.");
      }
    } catch {}
  };

  // sits on top of the found name, never past the screen edge
  const bubble = <span className="wr-pop pointer-events-none absolute inset-x-0 -top-9 z-10 mx-auto w-fit whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-center font-sans text-[12.5px] font-bold leading-tight text-paper-card shadow-paper">That’s you! Tap it 👆</span>;

  return (
    <div className="min-h-[100svh] bg-paper text-ink">
      {WRAPPED.preview && <p className="bg-crimson py-1.5 text-center font-sans text-[12.5px] font-bold text-white">Preview · only you can see this until it goes live</p>}
      <header className="sticky top-0 z-30 border-b border-rule bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5">
          <p className="font-display text-[18px] font-semibold">My {WRAPPED.year}, <span className="font-hand text-[22px] text-accent">wrapped</span></p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onReplay} className="flex h-11 items-center gap-1.5 rounded-full border-2 border-rule-strong bg-paper-card px-3.5 font-sans text-[14px] font-bold">
              <RotateCcw aria-hidden className="size-4" /> <span className="hidden sm:inline">Watch my story</span><span className="sm:hidden">Story</span>
            </button>
            <SoundButton playing={playing} onToggle={onSound} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-16">
        <section className="relative pt-2 text-center">
          <Lights className="mx-auto max-w-xl" count={11} />
          <p className="relative mt-5 font-sans text-[13px] font-bold uppercase tracking-[0.2em] text-crimson">The people</p>
          <h1 className="display-soft relative mx-auto mt-3 max-w-[19ch] font-display text-[34px] font-semibold leading-[1.08] sm:text-[46px]">The people who carried me through, and showed up for me</h1>
          <p className="relative mx-auto mt-4 max-w-[30ch] font-hand text-[25px] leading-tight text-accent">Every name here is someone I’m grateful for. Tap yours, I made you a card ❤️</p>

          {/* one search box for every name */}
          <div className="relative z-20 mx-auto mt-6 max-w-md text-left">
            <label htmlFor="wr-find" className="sr-only">Look for your name</label>
            <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-muted" />
            <input id="wr-find" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Looking for your name?" autoComplete="off" enterKeyHint="search" onKeyDown={(e) => e.key === "Enter" && results[0] && jump(results[0])} className="h-13 w-full rounded-full border-2 border-rule-strong bg-paper-card py-3.5 pl-12 pr-4 font-sans text-[17px] font-semibold shadow-paper outline-none focus:border-accent" />
            {q.trim() && (
              <ul className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-[18px] border border-rule bg-paper-card shadow-lift">
                {results.length ? (
                  results.map((e) => (
                    <li key={e.id}>
                      <button type="button" onClick={() => jump(e)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-paper-tint">
                        {e.star ? <Sparkle size={18} /> : <span aria-hidden className="text-[15px]">❤️</span>}
                        <span className="font-sans text-[16px] font-bold">{e.name}</span>
                        <span className="ml-auto font-sans text-[13px] font-semibold text-accent">Get my card →</span>
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="px-4 py-3 font-sans text-[14.5px] font-semibold text-ink-muted">Can’t find it? You might be under a nickname. Have a scroll ❤️</li>
                )}
              </ul>
            )}
          </div>
        </section>

        {/* every name, in one place */}
        <section ref={listRef} aria-label="Everyone who carried me and showed up for me" className="mt-9">
          <p className="mx-auto flex w-fit items-center gap-2 rounded-full bg-gold/40 px-4 py-2 font-sans text-[15px] font-bold">
            <Hand aria-hidden className="size-[18px]" /> Tap your name to open your card
          </p>
          <div className="ruled-page relative mt-5 rounded-[22px] border border-rule px-2.5 pb-10 pt-10 shadow-paper sm:px-8">
            <span aria-hidden className="tape" style={{ top: -10, left: 28, width: 90, height: 24, transform: "rotate(-6deg)" }} />
            <span aria-hidden className="tape" style={{ top: -10, right: 28, width: 90, height: 24, transform: "rotate(5deg)" }} />
            <Holly className="absolute -bottom-3 -right-2" style={{ transform: "rotate(-10deg)" }} />
            <ul className="flex flex-wrap justify-center gap-x-2.5 gap-y-5">
              {ENTRIES.map((e, i) => {
                const { ink, wash } = inkFor(e.name);
                const showing = demo && i === 0;
                return (
                  <li key={e.id} id={e.id} className="relative">
                    {found === e.id && bubble}
                    {showing && (
                      <span aria-hidden className="wr-demo-card pointer-events-none absolute -top-[66px] left-1/2 z-10 whitespace-nowrap rounded-[12px] border border-rule bg-paper-card px-3 py-2 font-hand text-[20px] shadow-lift" style={{ color: ink }}>
                        Your card ❤️
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openCard(e)}
                      aria-label={`${e.name}: get your card`}
                      className={cn("relative flex items-center gap-1.5 rounded-[10px] border-2 px-3.5 font-hand leading-none shadow-paper transition-transform hover:-translate-y-0.5", e.star ? "border-solid py-2 text-[28px]" : "border-dashed py-1.5 text-[25px]", showing && "wr-demo", found === e.id && "ring-4 ring-gold")}
                      style={{ color: ink, background: e.star ? "#FFF7D6" : wash, borderColor: e.star ? "#E0B100" : ink, transform: `rotate(${tilt(e.id)}deg)` }}
                    >
                      {e.star && <Sparkle size={17} className="-ml-1" />}
                      {e.name} <span aria-hidden className="text-[16px]">❤️</span>
                      {showing && <Hand aria-hidden className="wr-finger absolute -bottom-7 right-0 size-7 text-ink" />}
                    </button>
                  </li>
                );
              })}
              {/* in the preview, show where everyone else's names will go */}
              {WRAPPED.preview && WRAPPED.wall.length === 0 &&
                [0, 1, 2].map((k) => (
                  <li key={`ph${k}`} aria-hidden className="rounded-[10px] border-2 border-dashed border-rule-strong px-3.5 py-1.5 font-hand text-[24px] leading-none text-ink-pencil" style={{ transform: `rotate(${(k - 1) * 2}deg)` }}>
                    (more names go here)
                  </li>
                ))}
            </ul>
          </div>
        </section>

        {/* the end */}
        <section className="relative mt-16 px-2 pb-6 text-center">
          <Lights className="mx-auto mb-8 max-w-md" count={9} />
          <p className="relative mx-auto max-w-[30ch] font-hand text-[29px] leading-tight text-accent">If I forgot you, it’s my memory, not my heart. Reply to my status and I’ll add you ❤️</p>
          <p className="display-soft relative mx-auto mt-8 max-w-[18ch] font-display text-[32px] font-semibold leading-tight">Thank you for being part of my {WRAPPED.year}.</p>
          <p className="relative mt-3 font-hand text-[27px] text-crimson">Merry Christmas, and here’s to {WRAPPED.year + 1}, together 🥂</p>
          <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={share} className="flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-sans text-[16.5px] font-extrabold text-paper-card shadow-paper">
              <Share2 aria-hidden className="size-[18px]" /> Share
            </button>
            <Link href="/" className="flex h-12 items-center rounded-full border-2 border-rule-strong bg-paper-card px-6 font-sans text-[16.5px] font-extrabold">See what I build</Link>
          </div>
          <p aria-live="polite" className="relative mt-2 min-h-[20px] font-sans text-[14px] font-semibold text-ink-muted">{shared}</p>
          <div className="relative mt-8 flex justify-center"><Logo /></div>
        </section>
      </main>

      {/* the reminder that stays while the names are on screen */}
      <p aria-hidden className={cn("pointer-events-none fixed inset-x-0 bottom-4 z-20 mx-auto w-max max-w-[92vw] rounded-full bg-ink px-4 py-2.5 text-center font-sans text-[14.5px] font-bold text-paper-card shadow-lift transition-all duration-300", onList && !cardOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0")}>
        Tap your name to save your card ❤️
      </p>
    </div>
  );
}
