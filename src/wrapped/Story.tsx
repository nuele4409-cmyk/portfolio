"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { ArrowRight, Lightbulb, Trophy, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Stamp, type CardFor } from "./Card";
import { WRAPPED, type Person } from "./content";
import { CalendarTab, Confetti, Fireworks, Hearts, Holly, Lights, Ribbon, Snow, Sparkles, SunCloud, Underline } from "./Decor";

type Kind = "word" | "month" | "list" | "bridge" | "person" | "letter" | "more";
type Slide = {
  key: string;
  kind: Kind;
  label?: string;
  title?: string;
  items?: string[];
  empty?: string;
  numbered?: boolean;
  person?: Person;
  /** paper colour for this screen */
  tint: string;
  /** dark night sky instead of paper */
  night?: boolean;
  decor: React.ReactNode;
  /** the small line at the bottom that makes you want to see the next one */
  next?: string;
};

const MONTH_TITLES = ["How it all started", "Halfway there", "The second half", "How it ended"];
const MONTH_TABS = ["Jan · Feb · Mar", "Apr · May · Jun", "Jul · Aug · Sep", "Oct · Nov · Dec"];
const MONTH_DECOR = [
  <Sparkles key="d" count={5} />,
  <Sparkles key="d" count={4} color="#E58A2B" />,
  <SunCloud key="d" className="absolute bottom-24 right-5 opacity-80" />,
  <>
    <Lights className="absolute inset-x-0 top-[68px]" />
    <Snow count={9} />
    <Holly className="absolute bottom-24 right-5" />
  </>,
];
const people = WRAPPED.people;

/** The story screens, built from content.ts. Empty ones say what goes there. */
export const SLIDES: Slide[] = [
  {
    key: "word",
    kind: "word",
    label: `${WRAPPED.year} in one word`,
    title: "If this year were one word…",
    empty: `Your word for ${WRAPPED.year} goes here`,
    tint: "#FFFDF7",
    decor: (
      <>
        <Lights className="absolute inset-x-0 top-[68px]" />
        <Snow />
      </>
    ),
    next: "how the year really went",
  },
  ...WRAPPED.months.map(
    (m, i): Slide => ({
      key: `m${i}`,
      kind: "month",
      label: m.label,
      title: MONTH_TITLES[i],
      items: m.moments,
      empty: `Your moments from ${m.label.toLowerCase()} go here`,
      tint: ["#FDF6EA", "#F1F5FC", "#F0F7F2", "#FCF1EE"][i],
      decor: (
        <>
          {MONTH_DECOR[i]}
          <CalendarTab text={MONTH_TABS[i]} className={cn("absolute right-5", i === 3 ? "top-[136px]" : "top-[84px]")} />
        </>
      ),
      next: i < 3 ? WRAPPED.months[i + 1].label : "the wins 🏆",
    }),
  ),
  {
    key: "wins",
    kind: "list",
    label: "Wins and firsts",
    title: "The moments I’m proud of",
    items: WRAPPED.wins,
    empty: "Your wins and firsts go here",
    tint: "#FFF9E6",
    decor: (
      <>
        <Sparkles count={9} />
        <span className="absolute right-5 top-[84px] grid size-16 rotate-6 place-items-center rounded-full border-2 border-dashed border-[#E0A800] bg-gold/40 text-[#8A6400]">
          <Trophy aria-hidden className="size-8" strokeWidth={2} />
        </span>
      </>
    ),
    next: "the hard parts",
  },
  {
    key: "hard",
    kind: "list",
    label: "The hard parts",
    title: "It wasn’t all easy",
    items: WRAPPED.hard,
    empty: "The hard parts of your year go here",
    tint: "#F1F5FC",
    decor: <SunCloud className="absolute right-5 top-[84px]" />,
    next: "what it taught me",
  },
  {
    key: "lessons",
    kind: "list",
    label: `What ${WRAPPED.year} taught me`,
    title: "Lessons I’m keeping",
    items: WRAPPED.lessons,
    numbered: true,
    empty: "Your lessons go here",
    tint: "#F0F7F2",
    decor: (
      <>
        <Ribbon className="absolute right-[124px] top-0" />
        <span className="absolute bottom-24 right-6 grid size-14 -rotate-6 place-items-center rounded-full border-2 border-dashed border-[#2F7D5B] bg-[#D9EEE4] text-[#2F7D5B]">
          <Lightbulb aria-hidden className="size-7" strokeWidth={2} />
        </span>
      </>
    ),
    next: `${WRAPPED.year + 1} ✨`,
  },
  {
    key: "next",
    kind: "list",
    label: `Hello, ${WRAPPED.year + 1}`,
    title: `What I’m taking into ${WRAPPED.year + 1}`,
    items: WRAPPED.next,
    empty: `Your hopes for ${WRAPPED.year + 1} go here`,
    tint: "#14275E",
    night: true,
    decor: (
      <>
        <Fireworks />
        <Confetti count={18} />
      </>
    ),
    next: "the people 👀",
  },
  {
    key: "bridge",
    kind: "bridge",
    tint: "#FCF1EE",
    decor: (
      <>
        <Lights className="absolute inset-x-0 top-[68px]" />
        <Hearts />
      </>
    ),
    next: "someone special… is it you? 👀",
  },
  // each of the ones who carried me gets two screens: how they showed up, then my note to them
  ...people.flatMap((p, i): Slide[] => {
    const tint = ["#FFFDF7", "#FCF1EE", "#F1F5FC", "#FDF6EA"][i % 4];
    return [
      {
        key: `p${i}`,
        kind: "person",
        person: p,
        tint,
        decor: (
          <>
            <Snow count={8} />
            <Holly className="absolute right-4 top-[80px]" style={{ transform: "rotate(12deg)" }} />
          </>
        ),
        next: `a note for ${p.name} ❤️`,
      },
      {
        key: `l${i}`,
        kind: "letter",
        person: p,
        tint,
        decor: (
          <>
            <Hearts count={5} />
            <Holly className="absolute bottom-24 right-4" style={{ transform: "rotate(-14deg)" }} />
          </>
        ),
        next: i < people.length - 1 ? "someone else who carried me 👀" : "everyone who showed up for me ❤️",
      },
    ];
  }),
  {
    key: "more",
    kind: "more",
    tint: "#FFF9E6",
    decor: (
      <>
        <Lights className="absolute inset-x-0 top-[68px]" />
        <Confetti count={16} />
      </>
    ),
  },
];

/** A part of a person's screen: a small label, then your words (or what goes there). */
function Part({ label, text, empty }: { label: string; text: string; empty: string }) {
  return (
    <div className="mt-6 [@media(max-height:740px)]:mt-3">
      <p className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-ink-muted">{label}</p>
      <p className={cn("mt-1.5 font-hand leading-[1.18]", "text-[26px] [@media(max-height:740px)]:text-[23px]", text ? "text-ink" : "text-ink-pencil")}>{text || `(${empty})`}</p>
    </div>
  );
}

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
export function Story({ at, setAt, onStart, onPeople, playing, onSound, tap, onCard, cardOpen }: { at: number; setAt: (i: number) => void; onStart: () => void; onPeople: () => void; playing: boolean; onSound: () => void; tap: () => void; onCard: (p: CardFor) => void; cardOpen: boolean }) {
  const scroller = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  // if a screen's words are longer than the screen, make them a little smaller (never below 72%)
  useLayoutEffect(() => {
    const fit = () => {
      const sc = scroller.current;
      const el = body.current;
      if (!sc || !el) return;
      el.style.zoom = "1";
      const pad = sc.firstElementChild ? parseFloat(getComputedStyle(sc.firstElementChild).paddingTop) + parseFloat(getComputedStyle(sc.firstElementChild).paddingBottom) : 0;
      const room = sc.clientHeight - pad;
      const need = el.offsetHeight;
      if (need > room) el.style.zoom = String(Math.max(0.72, Math.floor((room / need) * 100) / 100));
    };
    fit();
    window.addEventListener("resize", fit);
    document.fonts?.ready.then(fit);
    return () => window.removeEventListener("resize", fit);
  }, [at]);
  const last = SLIDES.length; // screens are 1..last; 0 is the cover
  const go = (i: number) => {
    if (i > last) return onPeople();
    if (i < 1) return;
    tap();
    setAt(i);
  };

  useEffect(() => {
    if (at === 0 || cardOpen) return; // the card window has its own keys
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
      <section className="cloth fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-accent px-7 text-center">
        <Lights className="absolute inset-x-0 top-0 max-w-none" count={13} />
        <Snow count={16} color="#DCE5F7" />
        <div className="absolute right-4 top-16 z-10">
          <SoundButton playing={playing} onToggle={onSound} dark />
        </div>
        <p className="relative font-sans text-[13px] font-bold uppercase tracking-[0.24em] text-gold">Big NIFS</p>
        <h1 className="relative mt-4 font-display text-[64px] font-semibold leading-[0.95] text-paper-card sm:text-[84px]">
          My {WRAPPED.year},
          <span className="mt-1 block font-hand text-[60px] font-semibold text-gold sm:text-[76px]" style={{ transform: "rotate(-3deg)" }}>wrapped</span>
        </h1>
        <p className="relative mt-6 max-w-[30ch] font-sans text-[16.5px] font-semibold leading-relaxed text-paper-card/85">The moments, the lessons, and the people who held me through it all.</p>
        <button type="button" onClick={onStart} className="wr-breathe relative mt-10 h-14 rounded-full bg-gold px-10 font-sans text-[18px] font-extrabold text-ink shadow-[0_10px_30px_rgba(0,0,0,0.3)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-paper-card">
          Tap to start
        </button>
        <p className="relative mt-3 font-sans text-[13.5px] font-semibold text-paper-card/70">Best with sound on 🔊</p>
        <button type="button" onClick={onPeople} className="relative mt-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-sans text-[15.5px] font-bold text-paper-card underline underline-offset-4">
          See the people who made my year <ArrowRight aria-hidden className="size-4" />
        </button>
      </section>
    );

  const s = SLIDES[at - 1];
  const list = s.items ?? [];
  const night = !!s.night;
  const tapAt = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    const r = e.currentTarget.getBoundingClientRect();
    go(e.clientX - r.left < r.width * 0.3 ? at - 1 : at + 1);
  };
  const ink = night ? "text-paper-card" : "text-ink";
  const kicker = cn("font-sans text-[13px] font-bold uppercase tracking-[0.2em]", night ? "text-gold" : "text-crimson");
  const big = cn("display-soft font-display font-semibold leading-[1.05]", ink);
  const hand = cn("font-hand leading-tight", night ? "text-gold" : "text-accent");
  const cta = "flex h-12 items-center gap-2 rounded-full px-6 font-sans text-[16.5px] font-extrabold shadow-paper";

  return (
    <section aria-roledescription="story" aria-label={`Screen ${at} of ${last}`} className="cloth fixed inset-0 z-40 flex justify-center bg-accent sm:py-6">
      <div
        className={cn("relative flex h-full w-full max-w-[480px] flex-col overflow-hidden transition-colors duration-500 sm:rounded-[26px] sm:shadow-[0_24px_60px_rgba(0,0,0,0.35)]", night ? "cloth" : "ruled-page")}
        style={{ backgroundColor: s.tint }}
      >
        {!night && <span aria-hidden className="absolute inset-y-0 left-7 w-px bg-margin" />}
        {/* the decorations for this screen */}
        <div key={`d-${s.key}`} aria-hidden className="wr-fade pointer-events-none absolute inset-0 z-[5]">
          {s.decor}
        </div>

        {/* the bars, like a status */}
        <div className="relative z-20 flex gap-1 px-3 pt-3">
          {SLIDES.map((x, i) => (
            <span key={x.key} className={cn("h-[3px] flex-1 overflow-hidden rounded-full", night ? "bg-white/20" : "bg-ink/15")}>
              <span className={cn("block h-full rounded-full", night ? "bg-gold" : "bg-accent", i < at ? "w-full" : "w-0")} />
            </span>
          ))}
        </div>
        <div className="relative z-20 flex items-center justify-between px-3 pt-2">
          <p className={cn("pl-6 font-sans text-[12.5px] font-bold uppercase tracking-[0.18em]", night ? "text-paper-card/70" : "text-ink-muted")}>My {WRAPPED.year}</p>
          <div className="flex gap-2">
            <SoundButton playing={playing} onToggle={onSound} dark={night} />
            <button type="button" onClick={onPeople} aria-label="Skip to the people" className={cn("grid size-11 place-items-center rounded-full border-2", night ? "border-gold/80 bg-accent-ink/70 text-gold" : "border-rule-strong bg-paper-card text-ink")}>
              <X aria-hidden className="size-5" />
            </button>
          </div>
        </div>

        {/* tap zones: left goes back, right goes on */}
        <button type="button" aria-label="Back" onClick={() => go(at - 1)} className="absolute inset-y-0 left-0 z-10 w-[30%] cursor-w-resize focus:outline-none" />
        <button type="button" aria-label={at === last ? "See the people" : "Next"} onClick={() => go(at + 1)} className="absolute inset-y-0 right-0 z-10 w-[70%] cursor-e-resize focus:outline-none" />

        {/* long words scroll; a tap (not a scroll) still goes back or on, by which side it lands */}
        <div key={s.key} ref={scroller} aria-live="polite" onClick={tapAt} className="wr-in relative z-[15] min-h-0 flex-1 cursor-pointer overflow-y-auto overscroll-contain">
          <div className="flex min-h-full flex-col justify-center pb-20 pl-12 pr-7 pt-14 [@media(max-height:740px)]:pt-4">
            <div ref={body} className="flex flex-col">
            {s.kind === "bridge" ? (
              <>
                <p className={cn(big, "text-[42px] [@media(max-height:740px)]:text-[34px]")}>I didn’t get through this year alone…</p>
                <p className={cn(hand, "mt-6 text-[29px] [@media(max-height:740px)]:mt-4 [@media(max-height:740px)]:text-[24px]")}>Some people carried me. Some simply showed up. Every one of them mattered ❤️</p>
                <span className="relative mt-10 self-start [@media(max-height:740px)]:mt-6">
                  <button type="button" onClick={() => go(at + 1)} className={cn(cta, "bg-accent text-paper-card")}>
                    Meet them <ArrowRight aria-hidden className="size-[18px]" />
                  </button>
                </span>
              </>
            ) : s.kind === "person" && s.person ? (
              <>
                <p className={kicker}>Someone who carried me</p>
                <div className="mt-4 flex items-center gap-4 [@media(max-height:740px)]:mt-3">
                  <Stamp name={s.person.name} doodle={s.person.doodle} size={70} />
                  <h2 className={cn(big, "text-[38px] [@media(max-height:740px)]:text-[31px]")}>{s.person.name}</h2>
                </div>
                <Part label="How you showed up for me" text={s.person.showedUp} empty={`how ${s.person.name} showed up for you goes here`} />
              </>
            ) : s.kind === "letter" && s.person ? (
              <>
                <div className="flex items-center gap-3">
                  <Stamp name={s.person.name} doodle={s.person.doodle} size={46} />
                  <p className={kicker}>A note for {s.person.name}</p>
                </div>
                {/* the note reads like a little letter, taped in */}
                <div className="relative mt-6 rounded-[6px] px-5 pb-5 pt-6 shadow-paper [@media(max-height:740px)]:mt-4 [@media(max-height:740px)]:pb-4 [@media(max-height:740px)]:pt-5" style={{ background: "#FFF4C2", transform: "rotate(-1.2deg)" }}>
                  <span aria-hidden className="tape tape-clear" style={{ top: -9, left: "50%", width: 70, height: 20, transform: "translateX(-50%) rotate(3deg)" }} />
                  <p className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-[#8A6400]">What I want you to know</p>
                  <p className={cn("mt-1.5 font-hand leading-[1.18]", "text-[25px] [@media(max-height:740px)]:text-[22px]", s.person.note ? "text-ink" : "text-ink-pencil")}>
                    {s.person.note || `(what you want ${s.person.name} to know goes here)`}
                  </p>
                </div>
                <span className="relative mt-7 self-start [@media(max-height:740px)]:mt-4">
                  <button type="button" onClick={() => onCard({ name: s.person!.name, note: s.person!.note, doodle: s.person!.doodle, wall: false })} className={cn(cta, "bg-gold text-[16px] text-ink")}>
                    Is this you? Save your card
                  </button>
                </span>
              </>
            ) : s.kind === "more" ? (
              <>
                <p className={cn(big, "text-[38px] [@media(max-height:740px)]:text-[31px]")}>And to everyone who showed up for me, in big ways and small…</p>
                <p className={cn(hand, "mt-6 text-[29px] [@media(max-height:740px)]:mt-4 [@media(max-height:740px)]:text-[24px]")}>I didn’t forget you. You’re part of this story too, and I made a card just for you ❤️</p>
                <span className="relative mt-10 self-start [@media(max-height:740px)]:mt-6">
                  <button type="button" onClick={onPeople} className={cn(cta, "bg-accent text-paper-card")}>
                    This part is for you ❤️
                  </button>
                </span>
              </>
            ) : (
              <>
                <p className={kicker}>{s.label}</p>
                {s.title && <h2 className={cn(big, "mt-3 max-w-[14ch] text-[38px]")}>{s.title}</h2>}
                <Underline color={night ? "#FFD233" : s.kind === "word" ? "#FFD233" : "#F29A8F"} className="mt-2" />
                {s.kind === "word" ? (
                  <p className={cn("mt-8 font-display text-[64px] font-semibold leading-none", WRAPPED.word ? ink : "font-hand text-[34px] font-normal leading-tight text-ink-pencil")}>
                    {WRAPPED.word ? <span className="highlight-mark">{WRAPPED.word}</span> : `(${s.empty})`}
                  </p>
                ) : list.length ? (
                  <ol className="mt-6 space-y-3">
                    {list.map((t, i) => (
                      <li key={i} className={cn("flex gap-3 font-hand text-[28px] leading-[1.15]", ink)}>
                        <span aria-hidden className={cn("shrink-0", night ? "text-gold" : "text-accent")}>{s.numbered ? `${i + 1}.` : night ? "✦" : "✓"}</span>
                        {t}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className={cn("mt-6 font-hand text-[30px] leading-tight", night ? "text-paper-card/55" : "text-ink-pencil")}>({s.empty})</p>
                )}
              </>
            )}
            </div>
          </div>
        </div>

        {/* what's next, so you want to keep going */}
        {s.next && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[16] pb-5 pl-12 pr-6 pt-8" style={{ background: night ? "linear-gradient(to top, rgba(20,39,94,.95), rgba(20,39,94,0))" : `linear-gradient(to top, ${s.tint}, ${s.tint}00)` }}>
            {at === 1 && <p className={cn("font-sans text-[12.5px] font-bold uppercase tracking-[0.14em]", night ? "text-paper-card/60" : "text-ink-muted")}>Tap to continue</p>}
            <p className={cn("font-hand text-[23px] leading-tight", night ? "text-gold" : "text-accent")}>
              Up next: {s.next} <ArrowRight aria-hidden className="wr-nudge inline size-[18px] align-[-2px]" />
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
