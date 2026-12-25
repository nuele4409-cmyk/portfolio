"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Hand, RotateCcw, Search, Share2 } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { CardModal, Stamp, inkFor, type CardFor } from "./Card";
import { PAGE_URL, WRAPPED } from "./content";
import { matchScore } from "./search";
import { SoundButton } from "./Story";
import type { Fx } from "./sound";

type Entry = CardFor & { id: string; names: string[] };

/** Every name, cards first, for the search. */
const ENTRIES: Entry[] = [
  ...WRAPPED.people.map((p, i) => ({ id: `p${i}`, name: p.name, note: p.note, doodle: p.doodle, wall: false, names: [p.name, ...(p.aka ?? [])] })),
  ...WRAPPED.wall.map((w, i) => ({ id: `w${i}`, name: w.name, wall: true, names: [w.name, ...(w.aka ?? [])] })),
];
const tilt = (id: string) => (([...id].reduce((h, c) => h + c.charCodeAt(0), 0) % 7) - 3) * 0.8;

export function People({ playing, onSound, play, onReplay }: { playing: boolean; onSound: () => void; play: (k: Fx) => void; onReplay: () => void }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<CardFor | null>(null);
  const [found, setFound] = useState("");
  const [demo, setDemo] = useState(false);
  const [onWall, setOnWall] = useState(false);
  const [shared, setShared] = useState("");
  const wall = useRef<HTMLElement>(null);

  const results = useMemo(
    () => (q.trim() ? ENTRIES.map((e) => ({ e, s: matchScore(q, e.names) })).filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 6).map((r) => r.e) : []),
    [q],
  );

  // the wall shows how it works once (a name pops, a finger taps it), and the reminder stays while it's on screen
  useEffect(() => {
    const el = wall.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnWall(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    // the demo waits until the first name is well inside the screen, not at the edge
    const first = document.getElementById("w0");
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
    setOpen(p);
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

  // sits on top of the found card or name, never past the screen edge
  const bubble = <span className="wr-pop pointer-events-none absolute -top-4 left-1/2 z-10 w-max max-w-[calc(100%+8px)] -translate-x-1/2 rounded-full bg-ink px-3 py-1.5 text-center font-sans text-[12.5px] font-bold leading-tight text-paper-card shadow-paper">That’s you! Tap it 👆</span>;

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

      <main className="mx-auto max-w-5xl px-4 pb-16">
        <section className="pt-10 text-center">
          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.2em] text-crimson">The people</p>
          <h1 className="display-soft mx-auto mt-3 max-w-[18ch] font-display text-[36px] font-semibold leading-[1.05] sm:text-[48px]">The ones who carried me through {WRAPPED.year}</h1>

          {/* one search box for the cards and the wall together */}
          <div className="relative mx-auto mt-7 max-w-md text-left">
            <label htmlFor="wr-find" className="sr-only">Find your name</label>
            <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-muted" />
            <input id="wr-find" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find your name" autoComplete="off" enterKeyHint="search" onKeyDown={(e) => e.key === "Enter" && results[0] && jump(results[0])} className="h-13 w-full rounded-full border-2 border-rule-strong bg-paper-card py-3.5 pl-12 pr-4 font-sans text-[17px] font-semibold shadow-paper outline-none focus:border-accent" />
            {q.trim() && (
              <ul className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-[18px] border border-rule bg-paper-card shadow-lift">
                {results.length ? (
                  results.map((e) => (
                    <li key={e.id}>
                      <button type="button" onClick={() => jump(e)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-paper-tint">
                        <Stamp name={e.name} doodle={e.doodle} size={36} />
                        <span className="font-sans text-[16px] font-bold">{e.name}</span>
                        <span className="ml-auto font-sans text-[13px] font-semibold text-ink-muted">{e.wall ? "on the wall" : "has a card"}</span>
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

        {/* the cards */}
        <ul className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5">
          {ENTRIES.filter((e) => !e.wall).map((e) => (
            <li key={e.id} id={e.id} className="relative">
              {found === e.id && bubble}
              <button type="button" onClick={() => openCard(e)} className={cn("ruled-page relative flex h-full w-full flex-col items-start rounded-[18px] border border-rule p-4 pt-6 text-left shadow-paper transition-transform hover:-translate-y-0.5 sm:p-5 sm:pt-7", found === e.id && "ring-4 ring-gold")} style={{ transform: `rotate(${tilt(e.id) * 0.5}deg)` }}>
                <span aria-hidden className="tape" style={{ top: -9, left: "50%", width: 64, height: 18, transform: "translateX(-50%) rotate(-3deg)" }} />
                <Stamp name={e.name} doodle={e.doodle} size={56} />
                <span className="mt-4 font-display text-[21px] font-semibold leading-tight sm:text-[24px]">{e.name}</span>
                <span className={cn("mt-2 font-hand text-[21px] leading-[1.15]", e.note ? "text-ink" : "text-ink-pencil")}>{e.note || `(your note for ${e.name} goes here)`}</span>
                <span className="mt-auto pt-4 font-sans text-[12.5px] font-bold text-accent">Tap for your card →</span>
              </button>
            </li>
          ))}
        </ul>

        {/* the wall */}
        {WRAPPED.wall.length > 0 && (
          <section ref={wall} aria-labelledby="wr-wall" className="mt-16">
            <div className="text-center">
              <h2 id="wr-wall" className="display-soft mx-auto max-w-[20ch] font-display text-[30px] font-semibold leading-tight sm:text-[38px]">And everyone who showed up for me this year ❤️</h2>
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-gold/40 px-4 py-2 font-sans text-[15.5px] font-bold">
                <Hand aria-hidden className="size-[18px]" /> Found your name? Tap it to get your card
              </p>
            </div>
            <ul className="ruled-page mt-6 flex flex-wrap justify-center gap-x-3 gap-y-4 rounded-[22px] border border-rule px-4 py-8 shadow-paper sm:px-8">
              {ENTRIES.filter((e) => e.wall).map((e, i) => {
                const { ink, wash } = inkFor(e.name);
                const showing = demo && i === 0;
                return (
                  <li key={e.id} id={e.id} className="relative">
                    {found === e.id && bubble}
                    {showing && (
                      <span aria-hidden className="wr-demo-card pointer-events-none absolute -top-[74px] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-[12px] border border-rule bg-paper-card px-3 py-2 font-hand text-[20px] shadow-lift" style={{ color: ink }}>
                        Your card ❤️
                      </span>
                    )}
                    <button type="button" onClick={() => openCard(e)} className={cn("relative flex items-center gap-1.5 rounded-[10px] border-2 border-dashed px-3.5 py-1.5 font-hand text-[26px] leading-none shadow-paper transition-transform hover:-translate-y-0.5", showing && "wr-demo", found === e.id && "ring-4 ring-gold")} style={{ color: ink, background: wash, borderColor: ink, transform: `rotate(${tilt(e.id)}deg)` }}>
                      {e.name} <span aria-hidden className="text-[16px]">❤️</span>
                      {showing && <Hand aria-hidden className="wr-finger absolute -bottom-7 right-0 size-7 text-ink" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* the end */}
        <section className="mt-16 text-center">
          <p className="mx-auto max-w-[30ch] font-hand text-[30px] leading-tight text-accent">If I forgot you, it’s my memory, not my heart. Reply to my status and I’ll add you ❤️</p>
          <p className="display-soft mt-8 font-display text-[34px] font-semibold">Thank you for my {WRAPPED.year}.</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={share} className="flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-sans text-[16.5px] font-extrabold text-paper-card shadow-paper">
              <Share2 aria-hidden className="size-[18px]" /> Share
            </button>
            <Link href="/" className="flex h-12 items-center rounded-full border-2 border-rule-strong bg-paper-card px-6 font-sans text-[16.5px] font-extrabold">See what I build</Link>
          </div>
          <p aria-live="polite" className="mt-2 min-h-[20px] font-sans text-[14px] font-semibold text-ink-muted">{shared}</p>
          <div className="mt-10 flex justify-center"><Logo /></div>
        </section>
      </main>

      {/* the reminder that stays while the wall is on screen */}
      <p aria-hidden className={cn("pointer-events-none fixed inset-x-0 bottom-4 z-20 mx-auto w-max max-w-[92vw] rounded-full bg-ink px-4 py-2.5 text-center font-sans text-[14.5px] font-bold text-paper-card shadow-lift transition-all duration-300", onWall && !open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0")}>
        Tap your name to save your card ❤️
      </p>

      {open && <CardModal p={open} onClose={() => setOpen(null)} play={play} />}
    </div>
  );
}
