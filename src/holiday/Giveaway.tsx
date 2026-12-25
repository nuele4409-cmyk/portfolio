"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEADLINE, DEADLINE_LABEL, DRAW_LABEL, HOW_IT_WORKS, LIMITS } from "./config";
import { saveTicket, track, useHoliday, type TicketSummary } from "./store";
import { TicketActions, TicketCard } from "./Ticket";

/** The site's primary button (navy, pressed-down shadow). */
export const BTN =
  "group relative inline-flex select-none items-center justify-center gap-2.5 rounded-[14px] bg-accent font-display font-semibold text-paper-card shadow-[0_3px_0_#14275E] transition-[transform,background-color,box-shadow] duration-200 ease-editorial hover:bg-accent-ink active:translate-y-[2px] active:shadow-[0_1px_0_#14275E] focus-visible:outline-offset-4 disabled:opacity-50";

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

/**
 * "Win a free app or website": the entry form, then the ticket once entered. Used in the gift window and
 * on /gift, so it's the same wherever someone unwraps the present.
 */
export function Giveaway({ label }: { label: string }) {
  const now = useClock();
  const closed = now >= DEADLINE.getTime();
  const left = DEADLINE.getTime() - now;
  const { ticket } = useHoliday();
  const card = useRef<HTMLDivElement>(null);
  return (
    <section aria-labelledby="hd-win">
      {ticket ? (
        <>
          <p className="text-label font-bold uppercase text-crimson">{label}</p>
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
          <p className="text-label font-bold uppercase text-crimson">{label}</p>
          <h3 id="hd-win" className="mt-2 font-display text-[24px] font-semibold leading-tight text-ink">Win a free app or website for your business</h3>
          {closed ? (
            <p className="mt-3 rounded-2xl border border-rule bg-paper-card px-4 py-4 text-[16px] font-semibold leading-relaxed text-ink shadow-paper">
              The giveaway has closed. Winners are picked on {DRAW_LABEL}. Thank you to everyone who entered!
            </p>
          ) : (
            <>
              <p className="mt-2 text-[16px] font-medium leading-relaxed text-ink-graphite">
                I’m building an app or website for 3 people, for free. Tell me what you’d like, and you’re in the draw.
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
        <textarea {...a11y("idea")} rows={3} maxLength={LIMITS.idea} value={f.idea} onChange={(e) => set("idea", e.target.value)} placeholder="e.g. A website where my customers can book an appointment and pay." className={cn(input(errors.idea), "resize-none py-3 leading-relaxed")} />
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
