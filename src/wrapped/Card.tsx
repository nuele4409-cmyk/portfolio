"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, Coffee, Download, Flower2, Heart, Laptop, Music, Smile, Star, Sun, Trophy, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { PAGE_URL, WRAPPED, type Doodle } from "./content";
import { Holly, Lights, Snow, Sparkle } from "./Decor";
import type { Fx } from "./sound";

const ORDER: Doodle[] = ["heart", "star", "sun", "book", "laptop", "music", "coffee", "trophy", "flower", "smile"];
/** Stamp colours from the notebook: pen blue, margin red, green, plum, amber. */
const INKS = [
  { ink: "#1F3A8A", wash: "#DCE5F7" },
  { ink: "#B8322A", wash: "#F6DEDB" },
  { ink: "#2F7D5B", wash: "#D9EEE4" },
  { ink: "#6D3D94", wash: "#E9DDF3" },
  { ink: "#A8620E", wash: "#F7E6CC" },
];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export const inkFor = (name: string) => INKS[hash(name) % INKS.length];
const doodleFor = (name: string, d?: Doodle): Doodle => d ?? ORDER[hash(name) % ORDER.length];

/** One of the small doodles, by name. */
function DoodleIcon({ kind, px }: { kind: Doodle; px: number }) {
  const p = { style: { width: px, height: px }, strokeWidth: 2.2 };
  switch (kind) {
    case "heart": return <Heart {...p} />;
    case "star": return <Star {...p} />;
    case "sun": return <Sun {...p} />;
    case "book": return <BookOpen {...p} />;
    case "laptop": return <Laptop {...p} />;
    case "music": return <Music {...p} />;
    case "coffee": return <Coffee {...p} />;
    case "trophy": return <Trophy {...p} />;
    case "flower": return <Flower2 {...p} />;
    default: return <Smile {...p} />;
  }
}
const initial = (name: string) => (name.replace(/^my\s+/i, "").trim()[0] ?? "?").toUpperCase();

/** The person's first letter in an inked stamp, with a small doodle. */
export function Stamp({ name, doodle, size = 64 }: { name: string; doodle?: Doodle; size?: number }) {
  const { ink, wash } = inkFor(name);
  const kind = doodleFor(name, doodle);
  return (
    <span aria-hidden className="relative inline-grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: wash, color: ink, border: `${Math.max(2, size / 28)}px dashed ${ink}`, transform: `rotate(${(hash(name) % 13) - 6}deg)` }}>
      <span className="font-display font-semibold leading-none" style={{ fontSize: size * 0.48 }}>{initial(name)}</span>
      <span className="absolute grid place-items-center rounded-full bg-paper-card shadow-paper" style={{ width: size * 0.42, height: size * 0.42, right: -size * 0.08, bottom: -size * 0.06 }}>
        <DoodleIcon kind={kind} px={size * 0.24} />
      </span>
    </span>
  );
}

export type CardFor = { name: string; note?: string; doodle?: Doodle; wall: boolean };
export const CARD_W = 1080;
export const CARD_H = 1920;

/** The picture they save for their status (1080 × 1920), drawn at full size and shown scaled down. */
function ShareCard({ p, cardRef, scale }: { p: CardFor; cardRef: React.Ref<HTMLDivElement>; scale: number }) {
  const { ink } = inkFor(p.name);
  return (
    <div style={{ width: CARD_W * scale, height: CARD_H * scale }} className="overflow-hidden rounded-[18px] shadow-[0_18px_50px_rgba(0,0,0,0.35)]">
      <div ref={cardRef} className="cloth relative bg-accent" style={{ width: CARD_W, height: CARD_H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
        <div className="ruled-page absolute flex flex-col items-center text-center text-ink" style={{ inset: 70, borderRadius: 36, padding: "150px 90px 120px" }}>
          <span aria-hidden className="absolute inset-y-0 bg-margin" style={{ left: 64, width: 3 }} />
          {/* Christmas and New Year touches, drawn still so the saved picture is sharp */}
          <Lights still className="absolute" count={11} style={{ top: 0, left: 0, right: 0 }} />
          <Snow still edges count={12} scale={3} />
          <Holly size={190} className="absolute" style={{ right: 40, bottom: 200, transform: "rotate(-12deg)" }} />
          <Sparkle size={56} className="absolute" style={{ left: 120, top: 520 }} />
          <Sparkle size={40} className="absolute" style={{ right: 150, top: 610 }} />
          <span aria-hidden className="tape" style={{ top: -26, left: "50%", width: 260, height: 64, transform: "translateX(-50%) rotate(-3deg)" }} />
          <p className="relative font-sans font-bold uppercase text-crimson" style={{ fontSize: 30, letterSpacing: "0.2em", marginTop: 90 }}>Big NIFS · My {WRAPPED.year}, wrapped</p>
          <div className="relative flex flex-1 flex-col items-center justify-center">
          <div>
            <Stamp name={p.name} doodle={p.doodle} size={300} />
          </div>
          <p className="font-hand" style={{ marginTop: 90, fontSize: 60, lineHeight: 1.1, color: ink }}>
            {p.wall ? `You showed up for me in ${WRAPPED.year} ❤️` : `You carried me through ${WRAPPED.year} ❤️`}
          </p>
          <p className="display-soft font-display font-semibold" style={{ marginTop: 40, fontSize: p.name.length > 14 ? 100 : 130, lineHeight: 1 }}>{p.name}</p>
          {!p.wall && (
            <p className={cn("font-hand", !p.note && "opacity-45")} style={{ marginTop: 60, fontSize: 52, lineHeight: 1.25, maxWidth: 780 }}>
              {p.note || `(what you want ${p.name} to know goes here)`}
            </p>
          )}
          <p className="font-hand text-crimson" style={{ marginTop: 70, fontSize: 46 }}>Merry Christmas & a happy {WRAPPED.year + 1} ✨</p>
          </div>
          <div className="relative flex items-center" style={{ gap: 24 }}>
            <Logo style={{ transform: "scale(1.7)", transformOrigin: "right center", marginRight: 70 }} />
            <span className="font-sans font-extrabold text-ink" style={{ fontSize: 34 }}>{PAGE_URL}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const PHONE = "(hover: none) and (pointer: coarse)";
const fileName = (name: string) => `my-2026-with-big-nifs-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`;

/** The window that opens when they tap their card or their name on the wall. */
export function CardModal({ p, onClose, play }: { p: CardFor; onClose: () => void; play: (k: Fx) => void }) {
  const card = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const ready = useRef<File | null>(null);
  const job = useRef<Promise<File | null> | null>(null);
  const [state, setState] = useState<"" | "drawing" | "again">("");
  const [note, setNote] = useState("");
  const [scale, setScale] = useState(0.3);

  // phones only open the share menu straight after a tap, so the picture is drawn as soon as the window opens
  const draw = () => {
    if (job.current) return job.current;
    job.current = (async () => {
      try {
        const { domToJpeg } = await import("modern-screenshot");
        await document.fonts.ready;
        const node = card.current;
        if (!node) return null;
        const opts = { width: CARD_W, height: CARD_H, scale: 1, quality: 0.92, style: { transform: "none" } };
        if (/Safari/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent)) await domToJpeg(node, opts);
        const blob = await (await fetch(await domToJpeg(node, opts))).blob();
        ready.current = new File([blob], fileName(p.name), { type: "image/jpeg" });
        return ready.current;
      } catch {
        job.current = null;
        return null;
      }
    })();
    return job.current;
  };

  useEffect(() => {
    const fit = () => setScale(Math.min(0.32, (window.innerWidth - 48) / CARD_W, (window.innerHeight - 190) / CARD_H));
    fit();
    window.addEventListener("resize", fit);
    close.current?.focus();
    const t = setTimeout(() => void draw(), 350);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    const body = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", fit);
      window.removeEventListener("keydown", esc);
      document.body.style.overflow = body;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per opened card
  }, []);

  const download = (file: File) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  };

  const save = async () => {
    setNote("");
    const phone = window.matchMedia(PHONE).matches;
    let file = ready.current;
    if (!file) {
      setState("drawing");
      file = await draw();
      if (!file) {
        setState("");
        setNote("Couldn’t make the picture. Take a screenshot instead.");
        return;
      }
      if (phone) {
        setState("again"); // the tap was used up while drawing: one more tap opens the share menu
        return;
      }
    }
    setState("");
    if (phone && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        play("save");
        setNote("Post it on your status ❤️");
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return;
        if (e instanceof Error && e.name === "NotAllowedError") return setState("again");
        download(file);
        setNote("Saved to your downloads. Post it on your status ❤️");
      }
      return;
    }
    download(file);
    play("save");
    setNote("Saved to your downloads. Post it on your status ❤️");
  };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${p.name}’s card`} className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-4 bg-ink/80 px-4 py-6 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <button ref={close} type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-paper-card text-ink shadow-paper">
        <X aria-hidden className="size-5" />
      </button>
      <div className="wr-pop">
        <ShareCard p={p} cardRef={card} scale={scale} />
      </div>
      <button type="button" onClick={save} disabled={state === "drawing"} className="flex h-12 items-center gap-2 rounded-full bg-gold px-6 font-sans text-[16.5px] font-extrabold text-ink shadow-paper disabled:opacity-70">
        <Download aria-hidden className="size-[18px]" strokeWidth={2.4} />
        {state === "drawing" ? "Getting your card ready…" : state === "again" ? "Tap to save" : "Save my card"}
      </button>
      <p aria-live="polite" className="min-h-[20px] text-center font-sans text-[14.5px] font-semibold text-paper-card">
        {state === "again" ? "Your card is ready. Tap the button again." : note}
      </p>
    </div>,
    document.body,
  );
}
