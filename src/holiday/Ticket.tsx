"use client";

import { useState } from "react";
import { Download, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { RubberStamp } from "@/components/ui/RubberStamp";
import { DRAW_LABEL, SHARE_URL } from "./config";
import { track, type TicketSummary } from "./store";

const STOCK = "#F6F8FC"; // the site's "Admit one" ticket paper

/** The giveaway ticket: the site's "Admit one" stub (gold stub, perforation), with a red stamp. */
export function TicketCard({ t, cardRef }: { t: TicketSummary; cardRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={cardRef} className="relative mx-auto w-full max-w-[400px] pt-3">
      <div
        role="img"
        aria-label={`Giveaway ticket ${t.serial} for ${t.name}. Winners picked ${DRAW_LABEL}.`}
        className="relative flex overflow-hidden rounded-[10px] text-ink shadow-[0_14px_22px_-12px_rgba(27,35,51,0.55)]"
        style={{ background: STOCK }}
      >
        <div className="flex w-14 shrink-0 items-center justify-center border-r-2 border-dashed border-[#1A2132]/25 bg-gold py-6">
          <span className="rotate-180 text-[11px] font-bold uppercase tracking-[0.32em] text-accent-ink [writing-mode:vertical-rl]">Admit one</span>
        </div>
        <span aria-hidden className="absolute left-14 top-0 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper-card" />
        <span aria-hidden className="absolute bottom-0 left-14 size-5 -translate-x-1/2 translate-y-1/2 rounded-full bg-paper-card" />
        <div className="min-w-0 flex-1 px-5 pb-5 pt-4">
          <span className="block pr-[64px] text-[11px] font-bold uppercase tracking-[0.2em] text-crimson">Christmas giveaway</span>
          <p className="mt-2 whitespace-nowrap font-display text-[34px] font-semibold leading-none tracking-[-0.02em] text-accent tabular-nums sm:text-[40px]">#{t.serial}</p>
          <h3 className="mt-2 break-words font-display text-[21px] font-semibold leading-tight">{t.name}</h3>
          <p className="mt-1 text-[14px] font-semibold leading-snug text-ink-graphite">Winners picked {DRAW_LABEL}</p>
          <div className="mt-3 flex items-end justify-between gap-3">
            <p className="text-[10px] font-bold tracking-[0.14em] text-ink-muted">BIGNIFS.VERCEL.APP</p>
            <p className="whitespace-nowrap font-hand text-[20px] leading-none text-accent">Big NIFS!</p>
          </div>
        </div>
      </div>
      <RubberStamp text="Idea entered" className="absolute -right-1 top-0 size-[72px] rotate-[10deg]" />
    </div>
  );
}

/* ───────────── save + share ───────────── */

const PHONE = "(hover: none) and (pointer: coarse)";

async function toPng(node: HTMLElement): Promise<string> {
  const { domToPng } = await import("modern-screenshot");
  await document.fonts.ready;
  const opts = { scale: 2, backgroundColor: null } as const;
  // Safari sometimes paints fonts on the second pass only: warm up once, keep the second
  if (/Safari/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent)) await domToPng(node, opts);
  return domToPng(node, opts);
}

/** Backup drawing, if the picture can't be made from the page. */
async function drawPng(t: TicketSummary): Promise<string> {
  await document.fonts.ready;
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue("--font-display").trim() || "Georgia, serif";
  const body = css.getPropertyValue("--font-body").trim() || "system-ui, sans-serif";
  const W = 400, H = 210, S = 2;
  const c = document.createElement("canvas");
  c.width = W * S;
  c.height = H * S;
  const x = c.getContext("2d")!;
  x.scale(S, S);
  x.fillStyle = STOCK;
  x.beginPath();
  x.roundRect(0, 0, W, H, 10);
  x.fill();
  x.fillStyle = "#FFD233";
  x.beginPath();
  x.roundRect(0, 0, 56, H, [10, 0, 0, 10]);
  x.fill();
  x.setLineDash([6, 5]);
  x.strokeStyle = "rgba(26,33,50,.25)";
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(56, 0);
  x.lineTo(56, H);
  x.stroke();
  x.save();
  x.translate(32, H / 2);
  x.rotate(-Math.PI / 2);
  x.fillStyle = "#14275E";
  x.font = `700 11px ${body}`;
  x.textAlign = "center";
  x.fillText("A D M I T   O N E", 0, 0);
  x.restore();
  const left = 76;
  x.fillStyle = "#B8322A";
  x.font = `700 11px ${body}`;
  x.fillText("CHRISTMAS GIVEAWAY", left, 30);
  x.fillStyle = "#1F3A8A";
  x.font = `600 44px ${display}`;
  x.fillText(`#${t.serial}`, left, 76);
  x.fillStyle = "#1B2333";
  x.font = `600 21px ${display}`;
  x.fillText(t.name.length > 24 ? t.name.slice(0, 23) + "…" : t.name, left, 110);
  x.fillStyle = "#3A4356";
  x.font = `600 14px ${body}`;
  x.fillText(`Winners picked ${DRAW_LABEL}`, left, 134);
  x.fillStyle = "#6B7385";
  x.font = `700 11px ${body}`;
  x.fillText("BIGNIFS.VERCEL.APP", left, 180);
  x.fillStyle = "#1F3A8A";
  x.font = `600 18px ${display}`;
  x.textAlign = "right";
  x.fillText("Big NIFS!", W - 20, 182);
  return c.toDataURL("image/png");
}

export function TicketActions({ t, card }: { t: TicketSummary; card: React.RefObject<HTMLDivElement | null> }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const text = "I left you a Christmas gift on Big NIFS’s portfolio 🎁 Unwrap it, and you could win a free app or website too:";

  const save = async () => {
    setBusy(true);
    setNote("");
    try {
      let url: string;
      try {
        url = await toPng(card.current!);
      } catch {
        url = await drawPng(t);
      }
      const name = `big-nifs-ticket-${t.serial.toLowerCase()}.png`;
      const file = new File([await (await fetch(url)).blob()], name, { type: "image/png" });
      if (window.matchMedia(PHONE).matches && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          setNote("Choose “Save Image” to keep it in your photos.");
        } catch (e) {
          if ((e as Error).name !== "AbortError") throw e;
        }
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.click();
        setNote("Saved to your downloads.");
      }
      track("ticket_png_downloaded");
    } catch {
      setNote("That didn’t work. You can take a screenshot instead.");
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text, url: SHARE_URL });
        track("ticket_shared", { platform: "share" });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${SHARE_URL}`)}`, "_blank", "noopener,noreferrer");
    track("ticket_shared", { platform: "whatsapp" });
  };

  const btn = "inline-flex h-12 items-center justify-center gap-2 rounded-[14px] px-4 font-display text-[17px] font-semibold transition-[background-color,transform,box-shadow] duration-200 ease-editorial active:translate-y-[2px]";
  return (
    <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
      <button type="button" onClick={save} disabled={busy} className={cn(btn, "bg-accent text-paper-card shadow-[0_3px_0_#14275E] hover:bg-accent-ink active:shadow-[0_1px_0_#14275E] disabled:opacity-60")}>
        <Download aria-hidden className="size-[18px]" strokeWidth={2} />
        {busy ? "One moment…" : "Save my ticket"}
      </button>
      <button type="button" onClick={share} className={cn(btn, "border-[1.5px] border-accent bg-paper-card text-accent shadow-[0_3px_0_rgba(31,58,138,0.85)] hover:bg-accent/[0.06] active:shadow-[0_1px_0_rgba(31,58,138,0.85)]")}>
        <Share2 aria-hidden className="size-[18px]" strokeWidth={2} />
        Tell a friend
      </button>
      <p aria-live="polite" className="min-h-[20px] text-center text-[14px] font-semibold text-ink-muted sm:col-span-2">{note}</p>
    </div>
  );
}
