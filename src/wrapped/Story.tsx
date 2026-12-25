"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { WRAPPED } from "./content";

type Slide = { key: string; label: string; title?: string; word?: string; items?: string[]; empty: string; numbered?: boolean; bridge?: boolean };

/** The story screens, built from content.ts. Empty ones say what goes there. */
export const SLIDES: Slide[] = [
  { key: "word", label: `${WRAPPED.year} in one word`, word: WRAPPED.word, empty: `Your word for ${WRAPPED.year} goes here` },
  ...WRAPPED.months.map((m, i) => ({ key: `m${i}`, label: m.label, title: "The big moments", items: m.moments, empty: `Your big moments from ${m.label.toLowerCase()} go here` })),
  { key: "wins", label: "Wins and firsts", title: "What went right", items: WRAPPED.wins, empty: "Your wins and firsts go here" },
  { key: "hard", label: "The hard parts", title: "What was tough", items: WRAPPED.hard, empty: "The hard parts of your year go here" },
  { key: "lessons", label: `What ${WRAPPED.year} taught me`, items: WRAPPED.lessons, numbered: true, empty: "Your lessons go here" },
  { key: "next", label: String(WRAPPED.year + 1), title: "What’s next", items: WRAPPED.next, empty: `Your plans for ${WRAPPED.year + 1} go here` },
  { key: "bridge", label: "", bridge: true, empty: "" },
];

function SoundButton({ playing, onToggle, dark }: { playing: boolean; onToggle: () => void; dark?: boolean }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? "Turn the sound off" : "Turn the sound on"}
      className={cn("grid size-11 shrink-0 place-items-center rounded-full border-2 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-gold", dark ? "border-gold/80 bg-accent-ink/70 text-gold" : "border-rule-strong bg-paper-card text-accent")}
    >
      {playing ? <Volume2 aria-hidden className="size-5" strokeWidth={2.2} /> : <VolumeX aria-hidden className="size-5" strokeWidth={2.2} />}
    </button>
  );
}
export { SoundButton };

/** The cover, then one screen at a time: tap the right side for the next, the left side to go back. */
export function Story({ at, setAt, onStart, onPeople, playing, onSound, tap }: { at: number; setAt: (i: number) => void; onStart: () => void; onPeople: () => void; playing: boolean; onSound: () => void; tap: () => void }) {
  const [hint, setHint] = useState(true);
  const last = SLIDES.length; // screens are 1..last; 0 is the cover
  const go = (i: number) => {
    if (i > last) return onPeople();
    if (i < 1) return;
    tap();
    setHint(false);
    setAt(i);
  };

  useEffect(() => {
    if (at === 0) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        go(at + 1);
      } else if (e.key === "ArrowLeft") go(at - 1);
      else if (e.key === "Escape") onPeople();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  if (at === 0)
    return (
      <section className="cloth fixed inset-0 z-40 flex flex-col items-center justify-center bg-accent px-7 text-center">
        <div className="absolute right-4 top-4">
          <SoundButton playing={playing} onToggle={onSound} dark />
        </div>
        <p className="font-sans text-[13px] font-bold uppercase tracking-[0.24em] text-gold">Big NIFS</p>
        <h1 className="mt-4 font-display text-[64px] font-semibold leading-[0.95] text-paper-card sm:text-[84px]">
          My {WRAPPED.year},
          <span className="mt-1 block font-hand text-[60px] font-semibold text-gold sm:text-[76px]" style={{ transform: "rotate(-3deg)" }}>wrapped</span>
        </h1>
        <p className="mt-6 max-w-[30ch] font-sans text-[16.5px] font-semibold leading-relaxed text-paper-card/85">The moments, the lessons and the people who made my year.</p>
        <button type="button" onClick={onStart} className="wr-breathe mt-10 h-14 rounded-full bg-gold px-10 font-sans text-[18px] font-extrabold text-ink shadow-[0_10px_30px_rgba(0,0,0,0.3)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-paper-card">
          Tap to start
        </button>
        <p className="mt-3 font-sans text-[13.5px] font-semibold text-paper-card/70">Best with sound on 🔊</p>
        <button type="button" onClick={onPeople} className="mt-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-sans text-[15.5px] font-bold text-paper-card underline underline-offset-4">
          Find your name and get your card <ArrowRight aria-hidden className="size-4" />
        </button>
      </section>
    );

  const s = SLIDES[at - 1];
  const list = s.items ?? [];
  return (
    <section aria-roledescription="story" aria-label={`Screen ${at} of ${last}`} className="cloth fixed inset-0 z-40 flex justify-center bg-accent sm:py-6">
      <div className="ruled-page relative flex h-full w-full max-w-[480px] flex-col overflow-hidden sm:rounded-[26px] sm:shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
        <span aria-hidden className="absolute inset-y-0 left-7 w-px bg-margin" />
        {/* the bars, like a status */}
        <div className="relative z-20 flex gap-1 px-3 pt-3">
          {SLIDES.map((x, i) => (
            <span key={x.key} className="h-[3px] flex-1 overflow-hidden rounded-full bg-ink/15">
              <span className={cn("block h-full rounded-full bg-accent", i < at ? "w-full" : "w-0")} />
            </span>
          ))}
        </div>
        <div className="relative z-20 flex items-center justify-between px-3 pt-2">
          <p className="pl-6 font-sans text-[12.5px] font-bold uppercase tracking-[0.18em] text-ink-muted">My {WRAPPED.year}</p>
          <div className="flex gap-2">
            <SoundButton playing={playing} onToggle={onSound} />
            <button type="button" onClick={onPeople} aria-label="Skip to the people" className="grid size-11 place-items-center rounded-full border-2 border-rule-strong bg-paper-card text-ink">
              <X aria-hidden className="size-5" />
            </button>
          </div>
        </div>

        {/* tap zones: left goes back, right goes on */}
        <button type="button" aria-label="Back" onClick={() => go(at - 1)} className="absolute inset-y-0 left-0 z-10 w-[30%] cursor-w-resize focus:outline-none" />
        <button type="button" aria-label={at === last ? "Meet the people" : "Next"} onClick={() => go(at + 1)} className="absolute inset-y-0 right-0 z-10 w-[70%] cursor-e-resize focus:outline-none" />

        <div key={s.key} aria-live="polite" className="wr-in pointer-events-none relative z-[15] flex flex-1 flex-col justify-center pb-16 pl-12 pr-7">
          {s.bridge ? (
            <>
              <p className="display-soft font-display text-[44px] font-semibold leading-[1.05] text-ink">And none of this happened alone…</p>
              <p className="mt-6 font-hand text-[30px] leading-tight text-accent">These are the people who made my {WRAPPED.year} ❤️</p>
              <span className="pointer-events-auto relative mt-10 self-start">
                <button type="button" onClick={() => go(at + 1)} className="flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-sans text-[16.5px] font-extrabold text-paper-card shadow-paper">
                  Meet them <ArrowRight aria-hidden className="size-[18px]" />
                </button>
              </span>
            </>
          ) : (
            <>
              <p className="font-sans text-[13px] font-bold uppercase tracking-[0.2em] text-crimson">{s.label}</p>
              {s.title && <h2 className="display-soft mt-3 font-display text-[38px] font-semibold leading-[1.05] text-ink">{s.title}</h2>}
              {"word" in s ? (
                <p className={cn("mt-8 font-display text-[64px] font-semibold leading-none", s.word ? "text-ink" : "font-hand text-[34px] font-normal leading-tight text-ink-pencil")}>
                  {s.word ? <span className="highlight-mark">{s.word}</span> : `(${s.empty})`}
                </p>
              ) : list.length ? (
                <ol className="mt-6 space-y-3">
                  {list.map((t, i) => (
                    <li key={i} className="flex gap-3 font-hand text-[28px] leading-[1.15] text-ink">
                      <span aria-hidden className="shrink-0 text-accent">{s.numbered ? `${i + 1}.` : "✓"}</span>
                      {t}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-6 font-hand text-[30px] leading-tight text-ink-pencil">({s.empty})</p>
              )}
            </>
          )}
        </div>
        {hint && at === 1 && <p className="wr-hint pointer-events-none absolute inset-x-0 bottom-6 z-0 text-center font-sans text-[14px] font-bold text-ink-muted">Tap to continue →</p>}
      </div>
    </section>
  );
}
