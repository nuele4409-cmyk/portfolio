"use client";

import { useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { DRAW_LABEL, SHARE_URL } from "./config";
import { track, type TicketSummary } from "./store";

const FOIL = "linear-gradient(115deg,#8A6514 0%,#E9C05A 18%,#FFF1BF 32%,#D6A631 48%,#FBE39A 63%,#A77D1C 82%,#E4BC55 100%)";
const INK = "#3D2C05";
const SOFT = "rgba(61,44,5,.62)";

/** The giveaway ticket: a gold pass that tilts and catches the light under the mouse. */
export function TicketCard({ t, calm, cardRef }: { t: TicketSummary; calm: boolean; cardRef?: React.Ref<HTMLDivElement> }) {
  const tilt = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (calm || !tilt.current || e.pointerType === "touch") return;
    const r = tilt.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    tilt.current.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
    tilt.current.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
    tilt.current.style.setProperty("--mx", `${x * 100}%`);
    tilt.current.style.setProperty("--my", `${y * 100}%`);
  };
  const leave = () => {
    for (const [k, v] of [["--rx", "0deg"], ["--ry", "0deg"], ["--mx", "30%"], ["--my", "20%"]]) tilt.current?.style.setProperty(k, v);
  };

  return (
    <div className="[perspective:900px]">
      <div
        ref={tilt}
        onPointerMove={move}
        onPointerLeave={leave}
        className={cn("relative mx-auto w-full max-w-[400px]", !calm && "transition-transform duration-200 ease-out")}
        style={{ transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))", ["--mx" as string]: "30%", ["--my" as string]: "20%" }}
      >
        {/* the saved picture is this element: no blend modes or 3D inside, so it looks the same everywhere */}
        <div ref={cardRef} role="img" aria-label={`Giveaway ticket ${t.serial} for ${t.name}. Winners picked ${DRAW_LABEL}.`} className="relative overflow-hidden rounded-[20px] p-[3px]" style={{ background: FOIL }}>
          <div className="relative overflow-hidden rounded-[17px]" style={{ background: FOIL, color: INK }}>
            <div aria-hidden className="absolute inset-0 opacity-[0.22]" style={{ background: "repeating-linear-gradient(115deg, rgba(255,255,255,.9) 0 1px, transparent 1px 7px)" }} />
            <div className="relative px-5 pb-4 pt-5">
              <p className="font-body text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: SOFT }}>Christmas giveaway 🎄</p>
              <p className="mt-1 font-display text-[22px] font-semibold leading-tight">Win a free app</p>
              <p className="mt-4 font-display text-[44px] font-semibold leading-[0.9] tracking-[-0.03em] tabular-nums">#{t.serial}</p>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <Field label="Name" value={t.name} />
                <Field label="Winners picked" value={DRAW_LABEL} />
              </div>
            </div>
            <div aria-hidden className="relative h-5">
              <span className="absolute -left-2.5 top-0 size-5 rounded-full bg-paper-card" />
              <span className="absolute -right-2.5 top-0 size-5 rounded-full bg-paper-card" />
              <span className="absolute inset-x-4 top-1/2 border-t-2 border-dashed" style={{ borderColor: SOFT }} />
            </div>
            <div className="relative flex items-center justify-between gap-3 px-5 pb-5 pt-2">
              <p className="font-body text-[12px] font-bold" style={{ color: SOFT }}>bignifs.vercel.app</p>
              <p className="font-hand text-[22px] leading-none">Big NIFS! 𓃵</p>
            </div>
          </div>
        </div>
        {!calm && <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[20px] mix-blend-soft-light" style={{ background: "radial-gradient(circle at var(--mx) var(--my), rgba(255,255,255,.85), transparent 45%)" }} />}
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="font-body text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: SOFT }}>{label}</p>
      <p className="mt-0.5 break-words font-display text-[16px] font-semibold leading-tight">{value}</p>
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
  const W = 400, H = 280, S = 2;
  const c = document.createElement("canvas");
  c.width = W * S;
  c.height = H * S;
  const x = c.getContext("2d")!;
  x.scale(S, S);
  const g = x.createLinearGradient(0, 0, W, H * 0.6);
  (FOIL.match(/#[0-9A-F]{6} \d+%/gi) ?? []).forEach((s) => {
    const [col, pc] = s.split(" ");
    g.addColorStop(parseInt(pc) / 100, col);
  });
  x.fillStyle = g;
  x.beginPath();
  x.roundRect(0, 0, W, H, 20);
  x.fill();
  x.fillStyle = SOFT;
  x.font = `700 11px ${body}`;
  x.fillText("CHRISTMAS GIVEAWAY", 22, 32);
  x.fillStyle = INK;
  x.font = `600 22px ${display}`;
  x.fillText("Win a free app", 22, 58);
  x.font = `600 44px ${display}`;
  x.fillText(`#${t.serial}`, 22, 118);
  const field = (label: string, value: string, px: number) => {
    x.fillStyle = SOFT;
    x.font = `700 10px ${body}`;
    x.fillText(label.toUpperCase(), px, 152);
    x.fillStyle = INK;
    x.font = `600 16px ${display}`;
    x.fillText(value.length > 20 ? value.slice(0, 19) + "…" : value, px, 172);
  };
  field("Name", t.name, 22);
  field("Winners picked", DRAW_LABEL, 210);
  x.setLineDash([6, 5]);
  x.strokeStyle = SOFT;
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(16, 208);
  x.lineTo(W - 16, 208);
  x.stroke();
  x.fillStyle = SOFT;
  x.font = `700 12px ${body}`;
  x.fillText("bignifs.vercel.app", 22, 250);
  x.fillStyle = INK;
  x.font = `600 17px ${display}`;
  x.textAlign = "right";
  x.fillText("Big NIFS!", W - 22, 250);
  return c.toDataURL("image/png");
}

export function TicketActions({ t, card }: { t: TicketSummary; card: React.RefObject<HTMLDivElement | null> }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const text = `I just entered Big NIFS’s Christmas giveaway to win a free app 🎁 You can enter too, it takes a minute:`;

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

  const btn = "inline-flex h-12 items-center justify-center gap-2 rounded-[13px] px-4 font-display text-[16px] font-semibold transition-[background-color,transform] active:translate-y-[1px]";
  return (
    <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
      <button type="button" onClick={save} disabled={busy} className={cn(btn, "bg-accent text-paper-card shadow-[0_3px_0_#14275E] hover:bg-accent-ink disabled:opacity-60")}>
        <Download aria-hidden className="size-[18px]" strokeWidth={2} />
        {busy ? "One moment…" : "Save my ticket"}
      </button>
      <button type="button" onClick={share} className={cn(btn, "border-[1.5px] border-accent text-accent hover:bg-accent/[0.06]")}>
        <Share2 aria-hidden className="size-[18px]" strokeWidth={2} />
        Tell a friend
      </button>
      <p aria-live="polite" className="min-h-[20px] text-center text-[14px] font-semibold text-ink-muted sm:col-span-2">{note}</p>
    </div>
  );
}
