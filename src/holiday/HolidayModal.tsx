"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { m } from "framer-motion";
import { ChevronDown, Snowflake, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEADLINE, DEADLINE_LABEL, DRAW_LABEL, GIFT_PATH, HOW_IT_WORKS, LIMITS } from "./config";
import { saveTicket, setSnow, track, useHoliday, type TicketSummary } from "./store";
import { TicketActions, TicketCard } from "./Ticket";
import { Tape } from "@/components/ui/Tape";
import { useCalm } from "./HolidayDrop";

/** The site's primary button (navy, pressed-down shadow). */
const BTN =
  "group relative inline-flex select-none items-center justify-center gap-2.5 rounded-[14px] bg-accent font-display font-semibold text-paper-card shadow-[0_3px_0_#14275E] transition-[transform,background-color,box-shadow] duration-200 ease-editorial hover:bg-accent-ink active:translate-y-[2px] active:shadow-[0_1px_0_#14275E] focus-visible:outline-offset-4 disabled:opacity-50";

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
        className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[22px] border border-rule-strong bg-paper-card shadow-[0_30px_80px_-20px_rgba(11,21,51,0.6)] sm:max-w-[520px] sm:rounded-[22px]"
      >
        <Header titleId={titleId} onClose={onClose} calm={calm} />
        <div data-lenis-prevent className="ruled-page min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {/* a ruled notebook page with its red margin line */}
          <div className="relative min-h-full pb-[max(1.75rem,env(safe-area-inset-bottom))] pl-9 pr-5 pt-7 sm:pb-8 sm:pl-14 sm:pr-8">
            <span aria-hidden className="absolute inset-y-0 left-4 w-px bg-margin sm:left-7" />
            <GiftCard />
            <Giveaway closed={closed} left={DEADLINE.getTime() - now} />
          </div>
        </div>
      </m.div>
    </div>
  );
}

function Header({ titleId, onClose, calm }: { titleId: string; onClose: () => void; calm: boolean }) {
  const { snow } = useHoliday();
  return (
    // the notebook's navy cloth cover, gold stitching round the edge
    <div className="cloth relative shrink-0 bg-accent px-6 pb-7 pt-5 sm:px-8 sm:pb-8 sm:pt-6">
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
            className="flex h-9 items-center gap-2 rounded-full bg-black/20 px-3 text-[13px] font-bold text-[#FBFAF6] disabled:opacity-60"
          >
            <Snowflake aria-hidden className="size-4" strokeWidth={2} />
            <span aria-hidden className={cn("relative h-[18px] w-8 rounded-full transition-colors", snow && !calm ? "bg-gold" : "bg-paper-card/30")}>
              <span className={cn("absolute top-[2px] size-[14px] rounded-full bg-paper-card shadow transition-[left]", snow && !calm ? "left-[16px]" : "left-[2px]")} />
            </span>
          </button>
          <button type="button" data-autofocus onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full bg-black/20 text-[#FBFAF6] hover:bg-black/30">
            <X aria-hidden className="size-[18px]" strokeWidth={2.2} />
          </button>
        </div>
      </div>
      <h2 id={titleId} className="relative mt-2.5 font-display text-[27px] font-semibold leading-[1.08] tracking-[-0.02em] sm:mt-3 sm:text-[34px]" style={{ color: "#FBFAF6" }}>
        Big NIFS has a gift for you
      </h2>
    </div>
  );
}

/* ───────────── 1 · the gift ───────────── */

function GiftCard() {
  return (
    <section aria-labelledby="hd-gift" className="relative rounded-2xl border border-rule bg-paper-card px-5 pb-5 pt-6 shadow-paper">
      <Tape className="-top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-[3deg]" />
      <p className="text-label font-bold uppercase text-crimson">01 · Your free gift</p>
      <div className="mt-2 flex items-center gap-4">
        <svg viewBox="0 0 40 40" width="48" height="48" aria-hidden className="shrink-0">
          <rect x="7" y="17" width="26" height="17" rx="2.5" fill="#B8322A" />
          <rect x="18" y="17" width="4" height="17" fill="#FFD233" />
          <rect x="5" y="12" width="30" height="6" rx="2" fill="#D9473E" />
          <rect x="18" y="12" width="4" height="6" fill="#FFD233" />
          <path d="M20 12c-3.5-5.5-9-5-8.5-1.5.4 2.6 5 2.2 8.5 1.5Zm0 0c3.5-5.5 9-5 8.5-1.5-.4 2.6-5 2.2-8.5 1.5Z" fill="#FFD233" stroke="#E0B21E" strokeWidth=".8" />
        </svg>
        <h3 id="hd-gift" className="font-display text-[19px] font-semibold leading-snug text-ink">Unwrap a Christmas wallpaper for your phone</h3>
      </div>
      <Link href={GIFT_PATH} onClick={() => track("gift_opened")} className={cn(BTN, "mt-4 h-12 w-full text-[17px]")}>
        Open my gift
      </Link>
    </section>
  );
}

/* ───────────── 2 · the giveaway ───────────── */

function Giveaway({ closed, left }: { closed: boolean; left: number }) {
  const { ticket } = useHoliday();
  const card = useRef<HTMLDivElement>(null);
  return (
    <section aria-labelledby="hd-win" className="mt-9">
      {ticket ? (
        <>
          <p className="text-label font-bold uppercase text-crimson">02 · Win a free app</p>
          <h3 id="hd-win" className="mt-2 font-display text-[24px] font-semibold leading-tight text-ink">You’re in the draw! 🎉</h3>
          <p className="mt-1 text-[15.5px] font-medium leading-relaxed text-ink-graphite">
            Winners are picked on {DRAW_LABEL}. I’ll email you if you win. Good luck!
          </p>
          <div className="mt-4">
            <TicketCard t={ticket} cardRef={card} />
            <TicketActions t={ticket} card={card} />
          </div>
        </>
      ) : (
        <>
          <p className="text-label font-bold uppercase text-crimson">02 · Win a free app</p>
          <h3 id="hd-win" className="mt-2 font-display text-[24px] font-semibold leading-tight text-ink">Win a free app for your business</h3>
          {closed ? (
            <p className="mt-3 rounded-2xl border border-rule bg-paper-card px-4 py-4 text-[16px] font-semibold leading-relaxed text-ink shadow-paper">
              The giveaway has closed. Winners are picked on {DRAW_LABEL}. Thank you to everyone who entered!
            </p>
          ) : (
            <>
              <p className="mt-2 text-[16px] font-medium leading-relaxed text-ink-graphite">
                I’m making a simple app for 3 people, for free. Tell me what you’d like, and you’re in the draw.
              </p>
              <p className="mt-2 text-[15.5px] font-bold text-ink">
                <span className="highlight-mark">Closes in {timeLeft(left)}</span> · {DEADLINE_LABEL}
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
    cn("mt-2 block w-full rounded-[14px] border-[1.5px] bg-paper-card px-4 text-[16px] text-ink placeholder:text-ink-pencil focus:border-accent focus:outline-none", bad ? "border-crimson" : "border-rule-strong");
  const err = (k: keyof Form) => errors[k] && <p id={`${ids}-${k}-err`} className="mt-1 text-[14px] font-bold text-crimson">{errors[k]}</p>;
  const a11y = (k: keyof Form) => ({ id: `${ids}-${k}`, "aria-invalid": Boolean(errors[k]), "aria-describedby": errors[k] ? `${ids}-${k}-err` : undefined });
  const label = "block font-display text-[17px] font-semibold text-ink";

  return (
    <form noValidate onSubmit={submit} className="mt-5 space-y-5">
      {/* hidden from people and screen readers; bots fill it in */}
      <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} name="website" />
        </label>
      </div>
      <div>
        <label htmlFor={`${ids}-name`} className={label}>Your name</label>
        <input {...a11y("name")} maxLength={LIMITS.name} autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} className={cn(input(errors.name), "h-12")} />
        {err("name")}
      </div>
      <div>
        <label htmlFor={`${ids}-email`} className={label}>Your email</label>
        <input {...a11y("email")} type="email" inputMode="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} className={cn(input(errors.email), "h-12")} />
        {err("email")}
      </div>
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={`${ids}-idea`} className={label}>What would you like me to build?</label>
          <span className={cn("text-[13px] font-bold tabular-nums", f.idea.length > LIMITS.idea - 20 ? "text-crimson" : "text-ink-muted")}>
            {f.idea.length}/{LIMITS.idea}
          </span>
        </div>
        <textarea {...a11y("idea")} rows={3} maxLength={LIMITS.idea} value={f.idea} onChange={(e) => set("idea", e.target.value)} placeholder="e.g. An app where my customers can book an appointment and pay." className={cn(input(errors.idea), "resize-none py-3 leading-relaxed")} />
        {err("idea")}
      </div>
      <button type="submit" disabled={busy} className={cn(BTN, "h-14 w-full text-[18px]")}>
        {busy ? "One moment…" : "Enter the giveaway"}
      </button>
      <p role="alert" className="min-h-[20px] text-center text-[14px] font-bold text-crimson">{msg}</p>
    </form>
  );
}

function HowItWorks() {
  return (
    <details className="group mt-3 rounded-2xl border border-rule bg-paper-card shadow-paper">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 font-display text-[17px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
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
