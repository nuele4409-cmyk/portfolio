"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Download, Printer, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tape } from "@/components/ui/Tape";
import { PersonalCard } from "@/components/christmas/XmasCard";
import { CALENDAR_ALT, CALENDAR_PDF, CALENDAR_WALLPAPER, WALLPAPER, WALLPAPER_ALT, saveImage, saveWallpaper } from "@/components/christmas/wallpaper";
import { BTN, Giveaway } from "./Giveaway";
import { GIFT_TEXT, sendGift } from "./share";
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
  const [note, setNote] = useState("");
  return (
    <div className="space-y-9">
      <CardMaker shareUrl={shareUrl} />
      <Downloads />
      <div className="text-center">
        <button type="button" onClick={async () => setNote(await sendGift(GIFT_TEXT, shareUrl))} className={cn(BTN_LINE, "h-12 w-full text-[17px]")}>
          Send this present to a friend 🎁
        </button>
        <p aria-live="polite" className="mt-2 min-h-[20px] text-[14px] font-semibold text-ink-muted">{note}</p>
      </div>
      {giveaway && <Giveaway label="Gift 3 · Win a free app or website" />}
    </div>
  );
}

/* ───────────── Gift 1 · a Christmas card with a name on it ───────────── */

const CARD_W = 1080;
const CARD_H = 1350;

function CardMaker({ shareUrl }: { shareUrl: string }) {
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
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

  const picture = async () => {
    const { domToJpeg } = await import("modern-screenshot");
    await document.fonts.ready;
    const url = await domToJpeg(card.current!, { width: CARD_W, height: CARD_H, scale: 1, quality: 0.92, style: { transform: "none" } });
    return (await fetch(url)).blob();
  };
  const fileName = `christmas-card${to.trim() ? `-for-${to.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : ""}.jpg`;

  const save = async () => {
    setBusy(true);
    setNote("");
    try {
      const msg = await saveImage(await picture(), fileName);
      if (msg) setNote(msg.replace("“Use as Wallpaper”", "share it"));
      track("card_made", { how: "save" });
    } catch {
      setNote("That didn’t work. You can take a screenshot instead.");
    } finally {
      setBusy(false);
    }
  };

  const send = async () => {
    setBusy(true);
    setNote("");
    try {
      const file = new File([await picture()], fileName, { type: "image/jpeg" });
      const text = `I made you a Christmas card on Big NIFS’s portfolio 🎁 There are more gifts for you here:`;
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${text} ${shareUrl}` });
      } else {
        await saveImage(file, fileName);
        await navigator.clipboard?.writeText(`${text} ${shareUrl}`).catch(() => {});
        setNote("Card downloaded and message copied. Send both to your friend.");
      }
      track("card_made", { how: "send" });
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError")) setNote("That didn’t work. You can take a screenshot instead.");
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
          <input value={to} onChange={(e) => setTo(e.target.value)} maxLength={22} autoComplete="off" placeholder="Their name" className={input} />
        </label>
        <label className="block font-display text-[16px] font-semibold text-ink">
          From
          <input value={from} onChange={(e) => setFrom(e.target.value)} maxLength={22} autoComplete="given-name" placeholder="Your name" className={input} />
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
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button type="button" onClick={send} disabled={busy} className={cn(BTN, "h-12 text-[16.5px]")}>
          <Send aria-hidden className="size-[17px]" strokeWidth={2} />
          Send it
        </button>
        <button type="button" onClick={save} disabled={busy} className={cn(BTN_LINE, "h-12 text-[16.5px]")}>
          <Download aria-hidden className="size-[17px]" strokeWidth={2} />
          Save
        </button>
      </div>
      <p aria-live="polite" className="mt-2 min-h-[20px] text-center text-[14px] font-semibold text-ink-muted">{busy ? "Making your card…" : note}</p>
    </section>
  );
}

/* ───────────── Gift 2 · wallpapers and a 2027 calendar ───────────── */

function Downloads() {
  const [note, setNote] = useState("");
  const phones = [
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
            <div className="w-full max-w-[150px] rounded-[24px] bg-[#0B1430] p-[6px] shadow-[0_14px_30px_-12px_rgba(11,20,48,0.6)]">
              <Image src={p.src} alt={p.alt} width={1170} height={2532} sizes="150px" className="block h-auto w-full rounded-[19px]" />
            </div>
            <button
              type="button"
              onClick={async () => {
                const msg = await saveWallpaper(p.src, p.name);
                if (msg) setNote(msg);
                track("wallpaper_saved", { which: p.event });
              }}
              className={cn(BTN_LINE, "mt-3 h-11 w-full max-w-[160px] text-[15px]")}
            >
              <Download aria-hidden className="size-4" strokeWidth={2} />
              {p.label}
            </button>
          </div>
        ))}
      </div>
      <a href={CALENDAR_PDF} download onClick={() => track("calendar_printed")} className={cn(BTN, "mt-4 h-12 w-full text-[16.5px]")}>
        <Printer aria-hidden className="size-[18px]" strokeWidth={2} />
        Printable 2027 calendar (PDF)
      </a>
      <p aria-live="polite" className="mt-2 min-h-[20px] text-[14px] font-semibold text-ink-muted">{note}</p>
    </section>
  );
}
