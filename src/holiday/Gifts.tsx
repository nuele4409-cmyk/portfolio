"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Download, Expand, Printer, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tape } from "@/components/ui/Tape";
import { PersonalCard } from "@/components/christmas/XmasCard";
import { CALENDAR_ALT, CALENDAR_PDF, CALENDAR_WALLPAPER, WALLPAPER, WALLPAPER_ALT, saveImage, saveWallpaper } from "@/components/christmas/wallpaper";
import { BTN, Giveaway } from "./Giveaway";
import { presentLink, readGiftNames } from "./share";
import { SHARE_URL } from "./config";
import { track } from "./store";

/** Secondary button: navy outline on paper, same pressed-down shadow as the site's. */
export const BTN_LINE =
  "inline-flex items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-accent bg-paper-card font-display font-semibold text-accent shadow-[0_3px_0_rgba(31,58,138,0.85)] transition-[transform,box-shadow,background-color] duration-200 ease-editorial hover:bg-accent/[0.06] active:translate-y-[2px] active:shadow-[0_1px_0_rgba(31,58,138,0.85)] disabled:opacity-50";

const CARD = "relative rounded-2xl border border-rule bg-paper-card px-5 pb-5 pt-7 shadow-paper";
const LABEL = "text-label font-bold uppercase text-crimson";
const TITLE = "mt-2 font-display text-[22px] font-semibold leading-tight text-ink";

/** Everything inside the present: a card with your name, wallpapers + a 2027 calendar, and the giveaway. */
export function GiftsInside({ shareUrl = SHARE_URL, giveaway = true }: { shareUrl?: string; giveaway?: boolean }) {
  return (
    <div className="space-y-9">
      <CardMaker shareUrl={shareUrl} />
      <Downloads />
      {giveaway && <Giveaway label="Gift 3 · Win a free app or website" />}
    </div>
  );
}

/* ───────────── Gift 1 · a Christmas card with a name on it ───────────── */

const CARD_W = 1080;
const CARD_H = 1350;

function CardMaker({ shareUrl }: { shareUrl: string }) {
  // a present someone sent: their card arrives already made
  const [to, setTo] = useState(() => readGiftNames().to);
  const [from, setFrom] = useState(() => readGiftNames().from);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const frame = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);

  // the full-size card, shrunk to fit the page; the saved picture is made at full size
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / CARD_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fileName = `christmas-card${to.trim() ? `-for-${to.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : ""}.jpg`;
  const link = presentLink(shareUrl, to, from); // opens the whole gift for them, with this card already inside
  const message = `I sent you a Christmas gift on Big NIFS’s portfolio 🎁 Here’s your card, and 2 more gifts are waiting for you: ${link}`;

  // Phones only open the share menu straight after a tap, so the picture is drawn ahead of time,
  // a moment after the names stop changing. Tapping then shares at once.
  const ready = useRef<{ key: string; file: File } | null>(null);
  const drawing = useRef<{ key: string; job: Promise<File | null> } | null>(null);
  const [again, setAgain] = useState<"" | "send" | "save">("");
  const key = `${to.trim()}|${from.trim()}`;

  const draw = (k: string): Promise<File | null> => {
    if (ready.current?.key === k) return Promise.resolve(ready.current.file);
    if (drawing.current?.key === k) return drawing.current.job;
    const job = (async () => {
      try {
        const { domToJpeg } = await import("modern-screenshot");
        await document.fonts.ready;
        const node = card.current;
        if (!node) return null;
        const opts = { width: CARD_W, height: CARD_H, scale: 1, quality: 0.92, style: { transform: "none" } };
        // Safari sometimes paints fonts on the second pass only: warm up once, keep the second
        if (/Safari/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent)) await domToJpeg(node, opts);
        const blob = await (await fetch(await domToJpeg(node, opts))).blob();
        const file = new File([blob], fileName, { type: "image/jpeg" });
        if (`${to.trim()}|${from.trim()}` === k) ready.current = { key: k, file };
        return file;
      } catch {
        return null;
      }
    })();
    drawing.current = { key: k, job };
    return job;
  };

  useEffect(() => {
    const t = setTimeout(() => void draw(key), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- redraw only when the names change
  }, [key]);

  const cancelled = (e: unknown) => e instanceof Error && e.name === "AbortError";
  const blocked = (e: unknown) => e instanceof Error && e.name === "NotAllowedError";

  /** No share menu at all (some in-app browsers): open WhatsApp with the message; the link carries the card. */
  const whatsapp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener");
    setNote("WhatsApp opened with your message. Their card is in the link.");
  };

  const send = async () => {
    setNote("");
    setAgain("");
    const file = ready.current?.key === key ? ready.current.file : null;
    if (!file) setBusy(true);
    try {
      const pic = file ?? (await draw(key));
      setBusy(false);
      if (pic && navigator.canShare?.({ files: [pic] })) {
        try {
          await navigator.share({ files: [pic], text: message });
          track("card_made", { how: "send" });
          return;
        } catch (e) {
          if (cancelled(e)) return;
          // the picture took too long and the phone wants a fresh tap: it's ready now
          if (blocked(e)) return setAgain("send");
          // this phone can't send pictures here: send the link, which shows their card
        }
      }
      if (navigator.share) {
        try {
          await navigator.share({ text: message });
          track("card_made", { how: "send-link" });
          return;
        } catch (e) {
          if (cancelled(e)) return;
          if (blocked(e)) return setAgain("send");
        }
      }
      if (pic && !window.matchMedia("(hover: none) and (pointer: coarse)").matches) {
        // computer: download the card and copy the message to paste anywhere
        await saveImage(pic, fileName);
        const copied = await navigator.clipboard?.writeText(message).then(() => true, () => false);
        setNote(copied ? "Card downloaded and message copied. Send both to them on WhatsApp or anywhere." : "Card downloaded. Send it to them with this link: " + link);
      } else {
        whatsapp();
      }
      track("card_made", { how: "send-fallback" });
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setNote("");
    setAgain("");
    const file = ready.current?.key === key ? ready.current.file : null;
    if (!file) setBusy(true);
    try {
      const pic = file ?? (await draw(key));
      setBusy(false);
      if (!pic) return setNote("Take a screenshot of the card above to keep it.");
      const phone = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
      if (phone && navigator.canShare?.({ files: [pic] })) {
        try {
          await navigator.share({ files: [pic] });
          setNote("Choose “Save Image” to keep it in your photos.");
        } catch (e) {
          if (cancelled(e)) return;
          if (blocked(e)) return setAgain("save");
          await saveImage(pic, fileName);
        }
      } else {
        const msg = await saveImage(pic, fileName);
        if (msg) setNote(msg.replace(" Open Photos, pick it and choose “Use as Wallpaper”.", ""));
      }
      track("card_made", { how: "save" });
    } finally {
      setBusy(false);
    }
  };

  const input = "mt-1.5 block h-12 w-full rounded-[14px] border-[1.5px] border-rule-strong bg-paper-card px-4 text-[16px] text-ink placeholder:text-ink-pencil focus:border-accent focus:outline-none";
  return (
    <section aria-labelledby="hd-card" className={CARD}>
      <Tape className="-top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-[3deg]" />
      <p className={LABEL}>Gift 1 · A card with a name on it</p>
      <h3 id="hd-card" className={TITLE}>Make a Christmas card for someone you love</h3>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="block font-display text-[16px] font-semibold text-ink">
          To
          <input value={to} onChange={(e) => (setTo(e.target.value), setAgain(""))} maxLength={22} autoComplete="off" placeholder="Their name" className={input} />
        </label>
        <label className="block font-display text-[16px] font-semibold text-ink">
          From
          <input value={from} onChange={(e) => (setFrom(e.target.value), setAgain(""))} maxLength={22} autoComplete="given-name" placeholder="Your name" className={input} />
        </label>
      </div>
      <div ref={frame} className="relative mt-4 overflow-hidden rounded-[12px] shadow-[0_14px_30px_-14px_rgba(11,20,48,0.55)]" style={{ aspectRatio: `${CARD_W} / ${CARD_H}` }}>
        <div ref={card} aria-hidden className="absolute left-0 top-0 origin-top-left" style={{ width: CARD_W, height: CARD_H, transform: `scale(${scale})` }}>
          <PersonalCard to={to} from={from} />
        </div>
        <p className="sr-only">
          Preview: a navy Christmas card{to.trim() ? ` for ${to.trim()}` : ""}{from.trim() ? `, from ${from.trim()}` : ""}.
        </p>
      </div>
      <div className="mt-4 grid gap-2.5">
        <button type="button" onClick={send} disabled={busy} className={cn(BTN, "h-12 text-[16.5px]")}>
          <Send aria-hidden className="size-[17px]" strokeWidth={2} />
          {again === "send" ? "Tap to send" : "Send all 3 gifts"}
        </button>
        <button type="button" onClick={save} disabled={busy} className={cn(BTN_LINE, "h-12 text-[16.5px]")}>
          <Download aria-hidden className="size-[17px]" strokeWidth={2} />
          {again === "save" ? "Tap to save" : "Save"}
        </button>
      </div>
      <p aria-live="polite" className="mt-2 min-h-[20px] text-center text-[14px] font-semibold text-ink-muted">
        {busy
          ? "Getting your card ready…"
          : again
            ? "Your card is ready. Tap the button again."
            : note || "They get this card, and a link that opens the calendar and the giveaway for them."}
      </p>
    </section>
  );
}

/* ───────────── Gift 2 · wallpapers and a 2027 calendar ───────────── */

type Phone = { src: string; alt: string; label: string; name: string; event: string };

function Downloads() {
  const [note, setNote] = useState("");
  const [big, setBig] = useState<Phone | null>(null);
  const save = async (p: Phone) => {
    const msg = await saveWallpaper(p.src, p.name);
    if (msg) setNote(msg);
    track("wallpaper_saved", { which: p.event });
  };
  const phones: Phone[] = [
    { src: CALENDAR_WALLPAPER, alt: CALENDAR_ALT, label: "2027 calendar", name: "big-nifs-2027-calendar-wallpaper.jpg", event: "calendar_wallpaper" },
    { src: WALLPAPER, alt: WALLPAPER_ALT, label: "Christmas", name: "big-nifs-christmas-wallpaper.jpg", event: "christmas_wallpaper" },
  ];
  return (
    <section aria-labelledby="hd-downloads" className={cn(CARD, "text-center")}>
      <Tape className="-top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[2deg]" />
      <p className={LABEL}>Gift 2 · For your phone and wall</p>
      <h3 id="hd-downloads" className={TITLE}>A 2027 calendar and a Christmas wallpaper</h3>
      <div className="mt-4 grid grid-cols-2 gap-4">
        {phones.map((p) => (
          <div key={p.src} className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => setBig(p)}
              aria-label={`See the ${p.label.toLowerCase()} wallpaper big`}
              className="group relative w-full max-w-[150px] rounded-[24px] bg-[#0B1430] p-[6px] shadow-[0_14px_30px_-12px_rgba(11,20,48,0.6)] transition-transform hover:-translate-y-0.5"
            >
              <Image src={p.src} alt={p.alt} width={1170} height={2532} sizes="150px" className="block h-auto w-full rounded-[19px]" />
              <span className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-ink/80 px-2.5 py-1 text-[12px] font-bold text-paper">
                <Expand aria-hidden className="size-3" strokeWidth={2.4} />
                See it big
              </span>
            </button>
            <button
              type="button"
              onClick={() => save(p)}
              aria-label={`Save the ${p.label} wallpaper`}
              className={cn(BTN_LINE, "mt-3 h-11 w-full max-w-[160px] whitespace-nowrap text-[15px]")}
            >
              <Download aria-hidden className="size-4" strokeWidth={2} />
              Save
            </button>
          </div>
        ))}
      </div>
      <a href={CALENDAR_PDF} download onClick={() => track("calendar_printed")} aria-label="Download the printable 2027 calendar (PDF)" className={cn(BTN, "mt-4 h-12 w-full whitespace-nowrap text-[16.5px]")}>
        <Printer aria-hidden className="size-[18px]" strokeWidth={2} />
        Printable PDF
      </a>
      <p aria-live="polite" className="mt-2 min-h-[20px] text-[14px] font-semibold text-ink-muted">{note}</p>
      {big && <BigView phone={big} onSave={() => save(big)} onClose={() => setBig(null)} />}
    </section>
  );
}

/** The wallpaper at full phone size, on top of the gift window. Esc, the button or a tap outside closes it. */
function BigView({ phone, onSave, onClose }: { phone: Phone; onSave: () => void; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", key, true);
    return () => {
      window.removeEventListener("keydown", key, true);
      back?.focus();
    };
  }, [onClose]);
  // on the page itself, so the gift window's animation can't box it in
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${phone.label} wallpaper`}
      data-lenis-prevent
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }} className="fixed inset-0 z-[90] flex flex-col items-center overflow-y-auto bg-[#0B1430]/90 px-4 py-5 backdrop-blur-sm">
      <div className="flex w-full max-w-[420px] items-center justify-between gap-3" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onSave} className={cn(BTN, "h-11 px-5 text-[15.5px]")}>
          <Download aria-hidden className="size-4" strokeWidth={2} />
          Save this wallpaper
        </button>
        <button ref={close} type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-white/15 text-paper hover:bg-white/25">
          <X aria-hidden className="size-5" strokeWidth={2.2} />
        </button>
      </div>
      <Image src={phone.src} alt={phone.alt} width={1170} height={2532} sizes="420px" priority onClick={(e) => e.stopPropagation()} className="mt-4 h-auto w-full max-w-[420px] rounded-[28px] shadow-[0_30px_80px_rgba(0,0,0,0.5)]" />
    </div>,
    document.body,
  );
}
