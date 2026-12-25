"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { m } from "framer-motion";
import { ChevronDown, Snowflake, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEADLINE, DEADLINE_LABEL, DRAW_LABEL, GIFT_PATH, HOW_IT_WORKS, LIMITS } from "./config";
import { saveTicket, setSnow, track, useHoliday, type TicketSummary } from "./store";
import { TicketActions, TicketCard } from "./Ticket";
import { useCalm } from "./HolidayDrop";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

function useClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function timeLeft(ms: number) {
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor(ms / 3_600_000) % 24;
  if (days >= 2) return `${days} days`;
  if (days === 1) return `1 day and ${hours} hour${hours === 1 ? "" : "s"}`;
  const h = Math.floor(ms / 3_600_000);
  return h >= 1 ? `${h} hour${h === 1 ? "" : "s"}` : "less than an hour";
}

/** The Christmas window: a gift to open, and a free app to win. */
export function HolidayModal({ onClose }: { onClose: () => void }) {
  const calm = useCalm();
  const now = useClock();
  const closed = now >= DEADLINE.getTime();
  const dialog = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // focus in, Esc out, Tab stays inside, the page behind doesn't scroll
  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    dialog.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
      if (e.key !== "Tab" || !dialog.current) return;
      const els = [...dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.documentElement.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
      <m.div aria-hidden className="absolute inset-0 bg-[#0B1533]/55 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} onClick={onClose} />
      <m.div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 80, rotate: -4 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
        transition={calm ? { duration: 0.15 } : { type: "spring", stiffness: 420, damping: 26, mass: 0.8 }}
        style={{ transformOrigin: "90% 100%" }}
        className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[22px] bg-paper-card shadow-[0_30px_80px_-20px_rgba(11,21,51,0.6)] sm:max-w-[520px] sm:rounded-[22px]"
      >
        <Header titleId={titleId} onClose={onClose} calm={calm} />
        <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 sm:px-7 sm:pb-7">
          <GiftCard />
          <Giveaway closed={closed} calm={calm} left={DEADLINE.getTime() - now} />
        </div>
      </m.div>
    </div>
  );
}

function Header({ titleId, onClose, calm }: { titleId: string; onClose: () => void; calm: boolean }) {
  const { snow } = useHoliday();
  return (
    <div className="relative shrink-0 overflow-hidden bg-accent px-5 pb-6 pt-3.5 text-paper-card sm:px-7 sm:pb-7 sm:pt-4">
      {/* the ribbon round the present */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[10px] bg-gold" />
      <span aria-hidden className="absolute inset-y-0 right-[34px] w-[10px] bg-gold sm:right-[42px]" />
      <div className="relative flex items-center justify-between gap-3">
        <span className="font-hand text-[24px] leading-none text-gold">Merry Christmas! 🎄</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            role="switch"
            aria-checked={snow && !calm}
            aria-label="Snow"
            onClick={() => setSnow(!snow)}
            disabled={calm}
            className="flex h-9 items-center gap-2 rounded-full bg-[#14275E] px-3 text-[13px] font-bold disabled:opacity-60"
          >
            <Snowflake aria-hidden className="size-4" strokeWidth={2} />
            <span aria-hidden className={cn("relative h-[18px] w-8 rounded-full transition-colors", snow && !calm ? "bg-gold" : "bg-paper-card/30")}>
              <span className={cn("absolute top-[2px] size-[14px] rounded-full bg-paper-card shadow transition-[left]", snow && !calm ? "left-[16px]" : "left-[2px]")} />
            </span>
          </button>
          <button type="button" data-autofocus onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full bg-[#14275E] hover:bg-[#0E1D49]">
            <X aria-hidden className="size-[18px]" strokeWidth={2.2} />
          </button>
        </div>
      </div>
      <h2 id={titleId} className="relative mt-2.5 pr-14 font-display text-[26px] font-semibold leading-[1.05] tracking-[-0.02em] sm:mt-4 sm:text-[34px]" style={{ color: "#FFFEFC" }}>
        Big NIFS has a gift for you
      </h2>
    </div>
  );
}

/* ───────────── 1 · the gift ───────────── */

function GiftCard() {
  return (
    <section aria-labelledby="hd-gift" className="flex items-center gap-4 rounded-[16px] border border-rule bg-paper p-4">
      <svg viewBox="0 0 40 40" width="52" height="52" aria-hidden className="shrink-0">
        <rect x="7" y="17" width="26" height="17" rx="2.5" fill="#B8322A" />
        <rect x="18" y="17" width="4" height="17" fill="#FFD233" />
        <rect x="5" y="12" width="30" height="6" rx="2" fill="#D9473E" />
        <rect x="18" y="12" width="4" height="6" fill="#FFD233" />
        <path d="M20 12c-3.5-5.5-9-5-8.5-1.5.4 2.6 5 2.2 8.5 1.5Zm0 0c3.5-5.5 9-5 8.5-1.5-.4 2.6-5 2.2-8.5 1.5Z" fill="#FFD233" stroke="#E0B21E" strokeWidth=".8" />
      </svg>
      <div className="min-w-0 flex-1">
        <h3 id="hd-gift" className="font-display text-[18px] font-semibold leading-tight text-ink">Your free gift</h3>
        <p className="mt-0.5 text-[14.5px] font-medium leading-snug text-ink-graphite">Unwrap a Christmas wallpaper for your phone.</p>
      </div>
      <Link
        href={GIFT_PATH}
        onClick={() => track("gift_opened")}
        className="shrink-0 rounded-[12px] bg-crimson px-4 py-2.5 font-display text-[15.5px] font-semibold text-paper-card shadow-[0_3px_0_#7E1F19] transition-transform active:translate-y-[2px]"
      >
        Open it
      </Link>
    </section>
  );
}

/* ───────────── 2 · the giveaway ───────────── */

function Giveaway({ closed, calm, left }: { closed: boolean; calm: boolean; left: number }) {
  const { ticket } = useHoliday();
  const card = useRef<HTMLDivElement>(null);
  return (
    <section aria-labelledby="hd-win" className="mt-6">
      {ticket ? (
        <>
          <h3 id="hd-win" className="font-display text-[22px] font-semibold leading-tight text-ink">You’re in the draw! 🎉</h3>
          <p className="mt-1 text-[15.5px] font-medium leading-relaxed text-ink-graphite">
            Winners are picked on {DRAW_LABEL}. I’ll email you if you win. Good luck!
          </p>
          <div className="mt-4">
            <TicketCard t={ticket} calm={calm} cardRef={card} />
            <TicketActions t={ticket} card={card} />
          </div>
        </>
      ) : (
        <>
          <h3 id="hd-win" className="font-display text-[22px] font-semibold leading-tight text-ink">Win a free app for your business</h3>
          {closed ? (
            <p className="mt-2 rounded-[14px] border border-rule bg-paper px-4 py-4 text-[15.5px] font-semibold leading-relaxed text-ink">
              The giveaway has closed. Winners are picked on {DRAW_LABEL}. Thank you to everyone who entered!
            </p>
          ) : (
            <>
              <p className="mt-1 text-[15.5px] font-medium leading-relaxed text-ink-graphite">
                I’m making a simple app for 3 people, for free. Tell me what you’d like, and you’re in the draw.
              </p>
              <p className="mt-2 inline-flex rounded-full bg-gold/40 px-3 py-1 text-[13.5px] font-bold text-ink">
                Closes in {timeLeft(left)} · {DEADLINE_LABEL}
              </p>
              <EntryForm />
            </>
          )}
        </>
      )}
      <HowItWorks />
    </section>
  );
}

type Form = { name: string; email: string; idea: string; website: string };
type Errors = Partial<Record<keyof Form, string>>;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;

function EntryForm() {
  const [f, setF] = useState<Form>({ name: "", email: "", idea: "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const ids = useId();
  const set = (k: keyof Form, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (!f.name.trim()) errs.name = "Please add your name.";
    if (!EMAIL.test(f.email.trim())) errs.email = "Please check your email address.";
    if (!f.idea.trim()) errs.idea = "Please tell me what you’d like built.";
    setErrors(errs);
    setMsg("");
    if (Object.keys(errs).length) {
      document.getElementById(`${ids}-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/holiday", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "enter", ...f }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (out.errors) setErrors(out.errors);
        setMsg(out.error || "Something went wrong. Please try again.");
        return;
      }
      const t = out.ticket as TicketSummary;
      saveTicket({ serial: t.serial, name: t.name });
      if (out.status === "minted") track("ticket_minted");
    } catch {
      setMsg("You seem to be offline. Please try again when you’re connected.");
    } finally {
      setBusy(false);
    }
  };

  const input = (bad?: string) =>
    cn("mt-1.5 w-full rounded-[11px] border-[1.5px] bg-paper-card px-3.5 py-2.5 text-[16px] font-medium text-ink outline-none transition-colors placeholder:text-ink-pencil focus:border-accent", bad ? "border-crimson" : "border-rule-strong");
  const err = (k: keyof Form) => errors[k] && <p id={`${ids}-${k}-err`} className="mt-1 text-[14px] font-bold text-crimson">{errors[k]}</p>;
  const a11y = (k: keyof Form) => ({ id: `${ids}-${k}`, "aria-invalid": Boolean(errors[k]), "aria-describedby": errors[k] ? `${ids}-${k}-err` : undefined });
  const label = "block font-display text-[15.5px] font-semibold text-ink";

  return (
    <form noValidate onSubmit={submit} className="mt-4 space-y-4">
      {/* hidden from people and screen readers; bots fill it in */}
      <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} name="website" />
        </label>
      </div>
      <div>
        <label htmlFor={`${ids}-name`} className={label}>Your name</label>
        <input {...a11y("name")} maxLength={LIMITS.name} autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} className={input(errors.name)} />
        {err("name")}
      </div>
      <div>
        <label htmlFor={`${ids}-email`} className={label}>Your email</label>
        <input {...a11y("email")} type="email" inputMode="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} className={input(errors.email)} />
        {err("email")}
      </div>
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={`${ids}-idea`} className={label}>What would you like me to build?</label>
          <span className={cn("text-[13px] font-bold tabular-nums", f.idea.length > LIMITS.idea - 20 ? "text-crimson" : "text-ink-muted")}>
            {f.idea.length}/{LIMITS.idea}
          </span>
        </div>
        <textarea {...a11y("idea")} rows={3} maxLength={LIMITS.idea} value={f.idea} onChange={(e) => set("idea", e.target.value)} placeholder="e.g. An app where my customers can book an appointment and pay." className={cn(input(errors.idea), "resize-none leading-relaxed")} />
        {err("idea")}
      </div>
      <button type="submit" disabled={busy} className="inline-flex h-12 w-full items-center justify-center rounded-[13px] bg-gold font-display text-[17px] font-semibold text-accent-ink shadow-[0_3px_0_#C79F12] transition-colors hover:bg-[#F8D267] active:translate-y-[2px] disabled:opacity-60">
        {busy ? "One moment…" : "Enter the giveaway"}
      </button>
      <p role="alert" className="min-h-[20px] text-center text-[14px] font-bold text-crimson">{msg}</p>
    </form>
  );
}

function HowItWorks() {
  return (
    <details className="group mt-2 rounded-[14px] border border-rule bg-paper">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-display text-[15.5px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
        How it works
        <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" strokeWidth={2} />
      </summary>
      <ul className="space-y-2 px-4 pb-4">
        {HOW_IT_WORKS.map((line) => (
          <li key={line} className="flex gap-2.5 text-[14.5px] font-medium leading-relaxed text-ink-graphite">
            <span aria-hidden className="mt-[9px] size-1.5 shrink-0 rounded-full bg-crimson" />
            {line}
          </li>
        ))}
      </ul>
    </details>
  );
}
