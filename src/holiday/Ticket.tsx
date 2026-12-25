"use client";

import { useRef, useState } from "react";
import { Check, Download, Link2 } from "lucide-react";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { cn } from "@/lib/utils";
import { DROP_NAME, EDITIONS, SHARE_URL, type Track } from "./config";
import { track, type TicketSummary } from "./store";

export const FOIL: Record<Track, { foil: string; ink: string; soft: string; edge: string }> = {
  gold: { foil: "linear-gradient(115deg,#8A6514 0%,#E9C05A 18%,#FFF1BF 32%,#D6A631 48%,#FBE39A 63%,#A77D1C 82%,#E4BC55 100%)", ink: "#3D2C05", soft: "rgba(61,44,5,.62)", edge: "#9C7418" },
  silver: { foil: "linear-gradient(115deg,#6D7584 0%,#C9CFDA 18%,#FFFFFF 32%,#A3ABBA 48%,#ECEFF5 63%,#7C8596 82%,#C6CCD8 100%)", ink: "#1E2532", soft: "rgba(30,37,50,.6)", edge: "#7C8596" },
  emerald: { foil: "linear-gradient(115deg,#0A4A37 0%,#2E9E74 18%,#A9EFD0 32%,#168462 48%,#73D9AF 63%,#0B5A43 82%,#2C9C72 100%)", ink: "#04291D", soft: "rgba(4,41,29,.66)", edge: "#0E6B4F" },
};

/** The minted ticket: a foil boarding pass that tilts and catches the light under the pointer. */
export function TicketCard({ t, calm, cardRef }: { t: TicketSummary; calm: boolean; cardRef?: React.Ref<HTMLDivElement> }) {
  const tilt = useRef<HTMLDivElement>(null);
  const f = FOIL[t.track];
  const ed = EDITIONS.find((e) => e.id === t.track)!;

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
    if (!tilt.current) return;
    tilt.current.style.setProperty("--rx", "0deg");
    tilt.current.style.setProperty("--ry", "0deg");
    tilt.current.style.setProperty("--mx", "30%");
    tilt.current.style.setProperty("--my", "20%");
  };

  return (
    <div className="[perspective:900px]">
      <div
        ref={tilt}
        onPointerMove={move}
        onPointerLeave={leave}
        className={cn("relative mx-auto w-full max-w-[400px] [transform-style:preserve-3d]", !calm && "transition-transform duration-200 ease-out")}
        style={{ transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))", ["--mx" as string]: "30%", ["--my" as string]: "20%" }}
      >
        {/* the exported PNG is this element: no blend modes or 3D inside it, so it renders the same everywhere */}
        <div ref={cardRef} role="img" aria-label={`Golden Ticket #${t.serial}, ${ed.name} edition, for ${t.name}: ${t.appTitle}${t.wildcard ? ", with a 2x Wildcard stamp" : ""}`} className="relative overflow-hidden rounded-[20px] p-[3px]" style={{ background: f.foil }}>
          <div className="relative overflow-hidden rounded-[17px]" style={{ background: f.foil, color: f.ink }}>
            {/* fine holo lines */}
            <div aria-hidden className="absolute inset-0 opacity-[0.22]" style={{ background: "repeating-linear-gradient(115deg, rgba(255,255,255,.9) 0 1px, transparent 1px 7px)" }} />
            <div className="relative px-5 pb-4 pt-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-body text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: f.soft }}>{DROP_NAME}</p>
                  <p className="mt-1 font-display text-[23px] font-semibold leading-none tracking-[-0.01em]">Golden Ticket</p>
                </div>
                <div className="text-right">
                  <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: f.soft }}>{ed.no}</p>
                  <p className="mt-1 font-display text-[15px] font-semibold leading-none">{ed.name}</p>
                </div>
              </div>
              <p className="mt-5 font-display text-[44px] font-semibold leading-[0.9] tracking-[-0.03em] tabular-nums">#{t.serial}</p>
              <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
                <Field label="Entrant" value={t.name} soft={f.soft} />
                <Field label="App" value={t.appTitle} soft={f.soft} />
                <Field label="Edition" value={ed.title} soft={f.soft} />
                <Field label="Slot" value="SLOT 01–03 · Q1 2027 COHORT" soft={f.soft} small />
              </div>
            </div>
            {/* perforation */}
            <div aria-hidden className="relative h-5">
              <span className="absolute -left-2.5 top-0 size-5 rounded-full bg-paper-card" />
              <span className="absolute -right-2.5 top-0 size-5 rounded-full bg-paper-card" />
              <span className="absolute inset-x-4 top-1/2 border-t-2 border-dashed" style={{ borderColor: f.soft }} />
            </div>
            <div className="relative flex items-center justify-between gap-3 px-5 pb-5 pt-2">
              <Barcode seed={t.serial} color={f.ink} short={t.wildcard} />
              {t.wildcard && (
                <div aria-hidden className="shrink-0 rotate-[-8deg] rounded-[8px] border-[2.5px] border-crimson px-2 py-1 text-center font-display font-bold leading-none text-crimson" style={{ background: "rgba(255,255,255,.6)" }}>
                  <span className="block text-[20px]">2x</span>
                  <span className="block text-[9px] tracking-[0.18em]">WILDCARD</span>
                </div>
              )}
              <p className="shrink-0 font-hand text-[22px] leading-none" style={{ color: f.ink }}>Big NIFS! 𓃵</p>
            </div>
          </div>
        </div>
        {/* light that follows the pointer: on screen only, not in the PNG */}
        {!calm && (
          <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[20px] mix-blend-soft-light" style={{ background: "radial-gradient(circle at var(--mx) var(--my), rgba(255,255,255,.85), transparent 45%)" }} />
        )}
      </div>
    </div>
  );
}

function Field({ label, value, soft, small }: { label: string; value: string; soft: string; small?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="font-body text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: soft }}>{label}</p>
      <p className={cn("mt-0.5 break-words font-display font-semibold leading-tight", small ? "text-[12.5px] tracking-[0.02em]" : "text-[16px]")}>{value}</p>
    </div>
  );
}

/** A decorative barcode drawn from the serial (same serial, same bars). */
function Barcode({ seed, color, short }: { seed: string; color: string; short?: boolean }) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const bars: number[] = [];
  for (let i = 0; i < (short ? 20 : 34); i++) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    bars.push(1 + ((h >>> 0) % 3));
  }
  let x = 0;
  return (
    <svg width={short ? 90 : 150} height="30" viewBox={`0 0 ${short ? 90 : 150} 30`} className="min-w-0 shrink" aria-hidden>
      {bars.map((w, i) => {
        const r = i % 2 === 0 ? <rect key={i} x={x} y="0" width={w * 1.3} height="30" fill={color} /> : null;
        x += w * 1.6 + 0.6;
        return r;
      })}
    </svg>
  );
}

/* ───────────── actions ───────────── */

const PHONE = "(hover: none) and (pointer: coarse)";
const fileFor = (t: TicketSummary) => `golden-ticket-${t.serial.toLowerCase()}.png`;

async function toPng(node: HTMLElement): Promise<string> {
  const { domToPng } = await import("modern-screenshot");
  await document.fonts.ready;
  const opts = { scale: 2, backgroundColor: null, style: { transform: "none" } } as const;
  // Safari sometimes paints fonts on the second pass only: warm up once, keep the second
  if (/iP(hone|ad|od)|Safari/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent)) await domToPng(node, opts);
  return domToPng(node, opts);
}

/** Canvas 2D fallback, if the DOM render fails: the same ticket, drawn by hand. */
async function drawPng(t: TicketSummary): Promise<string> {
  await document.fonts.ready;
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue("--font-display").trim() || "Georgia, serif";
  const body = css.getPropertyValue("--font-body").trim() || "system-ui, sans-serif";
  const W = 400, H = 300, S = 2;
  const c = document.createElement("canvas");
  c.width = W * S;
  c.height = H * S;
  const x = c.getContext("2d")!;
  x.scale(S, S);
  const f = FOIL[t.track];
  const stops = f.foil.match(/#[0-9A-F]{6} \d+%/gi) ?? [];
  const g = x.createLinearGradient(0, 0, W, H * 0.6);
  stops.forEach((s) => {
    const [col, pc] = s.split(" ");
    g.addColorStop(parseInt(pc) / 100, col);
  });
  x.fillStyle = g;
  x.beginPath();
  x.roundRect(0, 0, W, H, 20);
  x.fill();
  const ed = EDITIONS.find((e) => e.id === t.track)!;
  x.fillStyle = f.soft;
  x.font = `700 11px ${body}`;
  x.fillText(DROP_NAME.toUpperCase(), 22, 32);
  x.textAlign = "right";
  x.fillText(ed.no, W - 22, 32);
  x.textAlign = "left";
  x.fillStyle = f.ink;
  x.font = `600 23px ${display}`;
  x.fillText("Golden Ticket", 22, 58);
  x.textAlign = "right";
  x.font = `600 15px ${display}`;
  x.fillText(ed.name, W - 22, 56);
  x.textAlign = "left";
  x.font = `600 44px ${display}`;
  x.fillText(`#${t.serial}`, 22, 118);
  const row = (label: string, value: string, px: number, py: number) => {
    x.fillStyle = f.soft;
    x.font = `700 10px ${body}`;
    x.fillText(label.toUpperCase(), px, py);
    x.fillStyle = f.ink;
    x.font = `600 15px ${display}`;
    x.fillText(value.length > 22 ? value.slice(0, 21) + "…" : value, px, py + 18);
  };
  row("Entrant", t.name, 22, 150);
  row("App", t.appTitle, 210, 150);
  row("Edition", ed.title, 22, 196);
  x.fillStyle = f.soft;
  x.font = `700 10px ${body}`;
  x.fillText("SLOT", 210, 196);
  x.fillStyle = f.ink;
  x.font = `600 12px ${display}`;
  x.fillText("SLOT 01–03 · Q1 2027 COHORT", 210, 213);
  x.setLineDash([6, 5]);
  x.strokeStyle = f.soft;
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(16, 238);
  x.lineTo(W - 16, 238);
  x.stroke();
  x.font = `600 16px ${display}`;
  x.textAlign = "right";
  x.fillText("Big NIFS!", W - 22, 276);
  if (t.wildcard) {
    x.save();
    x.translate(W / 2 + 10, 268);
    x.rotate(-0.2);
    x.strokeStyle = "#B8322A";
    x.setLineDash([]);
    x.lineWidth = 2.5;
    x.strokeRect(-36, -26, 72, 46);
    x.fillStyle = "#B8322A";
    x.textAlign = "center";
    x.font = `700 22px ${display}`;
    x.fillText("2x", 0, -1);
    x.font = `700 9px ${display}`;
    x.fillText("WILDCARD", 0, 13);
    x.restore();
  }
  return c.toDataURL("image/png");
}

export function TicketActions({ t, card }: { t: TicketSummary; card: React.RefObject<HTMLDivElement | null> }) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");

  const download = async () => {
    setBusy(true);
    setNote("");
    try {
      let url: string;
      try {
        url = await toPng(card.current!);
      } catch {
        url = await drawPng(t);
      }
      const name = fileFor(t);
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], name, { type: "image/png" });
      if (window.matchMedia(PHONE).matches && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          setNote("Saved? It’s in your Photos.");
        } catch (e) {
          if ((e as Error).name !== "AbortError") throw e;
        }
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.click();
        setNote("Downloaded.");
      }
      track("ticket_png_downloaded", { track: t.track });
    } catch {
      setNote("That didn’t work. Take a screenshot of the ticket instead.");
    } finally {
      setBusy(false);
    }
  };

  const text = `I just minted Golden Ticket #${t.serial} for “${t.appTitle}” in @_big_nifs_’s ${DROP_NAME} 🎟️ 3 free MVP sprints, entries close Jan 5.`;
  const open = (platform: "x" | "linkedin") => {
    const u = encodeURIComponent(SHARE_URL.replace("utm_medium=ticket", `utm_medium=${platform}`));
    const href = platform === "x" ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${u}` : `https://www.linkedin.com/sharing/share-offsite/?url=${u}`;
    window.open(href, "_blank", "noopener,noreferrer");
    track("ticket_shared", { platform });
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SHARE_URL);
    } catch {
      const ta = Object.assign(document.createElement("textarea"), { value: SHARE_URL });
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
    track("ticket_shared", { platform: "copy" });
  };

  const btn = "inline-flex h-11 items-center justify-center gap-2 rounded-[12px] px-4 font-display text-[15.5px] font-semibold transition-[background-color,transform] active:translate-y-[1px]";
  return (
    <div className="mt-5">
      <button type="button" onClick={download} disabled={busy} className={cn(btn, "w-full bg-accent text-paper-card shadow-[0_3px_0_#14275E] hover:bg-accent-ink disabled:opacity-60")}>
        <Download aria-hidden className="size-4" strokeWidth={2} />
        {busy ? "Getting it ready…" : "Download PNG"}
      </button>
      <div className="mt-2.5 grid grid-cols-3 gap-2">
        <button type="button" onClick={() => open("x")} className={cn(btn, "border border-rule-strong bg-paper-card px-2 text-ink hover:border-accent")}>
          <BrandIcon name="x" className="size-4" /> Post
        </button>
        <button type="button" onClick={() => open("linkedin")} className={cn(btn, "border border-rule-strong bg-paper-card px-2 text-ink hover:border-accent")}>
          <BrandIcon name="linkedin" className="size-4" /> Share
        </button>
        <button type="button" onClick={copy} className={cn(btn, "border border-rule-strong bg-paper-card px-2 text-ink hover:border-accent")}>
          {copied ? <Check aria-hidden className="size-4 text-accent" strokeWidth={2.4} /> : <Link2 aria-hidden className="size-4" strokeWidth={2} />}
          {copied ? "Copied!" : "Link"}
        </button>
      </div>
      <p aria-live="polite" className="mt-2 min-h-[20px] text-center text-[13.5px] font-semibold text-ink-muted">{note}</p>
    </div>
  );
}
