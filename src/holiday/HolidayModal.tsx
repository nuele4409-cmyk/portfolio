"use client";

import { useEffect, useId, useRef, useState } from "react";
import { m } from "framer-motion";
import { Check, ChevronDown, Copy, Download, Snowflake, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CRAFT_PACK, CRAFT_PACK_URL, DEADLINE, DEADLINE_LABEL, DRAW_LABEL, DROP_NAME, EDITIONS, FINE_PRINT, FLAKES, LIMITS, type Track } from "./config";
import { SNOW_SNIPPET } from "./snippet";
import { boostTicket, saveTicket, setSnow, track, useHoliday, type TicketSummary } from "./store";
import { FOIL, TicketActions, TicketCard } from "./Ticket";
import { useCalm } from "./HolidayDrop";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

/** Ticks once a second; true once the deadline has passed. */
function useClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function HolidayModal({ onClose }: { onClose: () => void }) {
  const calm = useCalm();
  const now = useClock();
  const closed = now >= DEADLINE.getTime();
  const [tab, setTab] = useState<"pack" | "tickets">("pack");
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
      const els = [...dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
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

  const tabs = [
    { id: "pack" as const, label: "The Craft Pack" },
    { id: "tickets" as const, label: "3 Golden Tickets" },
  ];
  const arrows = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = tab === "pack" ? "tickets" : "pack";
    setTab(next);
    document.getElementById(`hd-tab-${next}`)?.focus();
  };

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
        className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[22px] bg-paper-card shadow-[0_30px_80px_-20px_rgba(11,21,51,0.6)] sm:max-w-[560px] sm:rounded-[22px]"
      >
        <Header titleId={titleId} now={now} closed={closed} onClose={onClose} calm={calm} />
        <div role="tablist" aria-label="Holiday Drop" onKeyDown={arrows} className="flex shrink-0 gap-1 border-b border-rule bg-paper px-3 pt-2 sm:px-5">
          {tabs.map((t) => (
            <button
              key={t.id}
              id={`hd-tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={tab === t.id}
              aria-controls={`hd-panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
              className={cn(
                "relative -mb-px rounded-t-[12px] border border-b-0 px-4 py-2.5 font-display text-[15.5px] font-semibold transition-colors",
                tab === t.id ? "border-rule bg-paper-card text-ink" : "border-transparent text-ink-muted hover:text-ink",
              )}
            >
              {t.label}
              {tab === t.id && <span aria-hidden className="absolute inset-x-3 top-0 h-[3px] rounded-b bg-gold" />}
            </button>
          ))}
        </div>
        <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:px-7 sm:pb-7">
          <div role="tabpanel" id="hd-panel-pack" aria-labelledby="hd-tab-pack" hidden={tab !== "pack"}>
            <CraftPack />
          </div>
          <div role="tabpanel" id="hd-panel-tickets" aria-labelledby="hd-tab-tickets" hidden={tab !== "tickets"}>
            <Tickets closed={closed} calm={calm} />
          </div>
        </div>
      </m.div>
    </div>
  );
}

/* ───────────── header ───────────── */

function Header({ titleId, now, closed, onClose, calm }: { titleId: string; now: number; closed: boolean; onClose: () => void; calm: boolean }) {
  const { snow } = useHoliday();
  const left = Math.max(0, DEADLINE.getTime() - now);
  const parts = [
    [Math.floor(left / 86_400_000), "d"],
    [Math.floor(left / 3_600_000) % 24, "h"],
    [Math.floor(left / 60_000) % 60, "m"],
    [Math.floor(left / 1000) % 60, "s"],
  ] as const;
  return (
    <div className="relative shrink-0 overflow-hidden bg-accent px-5 pb-7 pt-4 text-paper-card sm:px-7">
      {/* the ribbon round the present */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[10px] bg-gold" />
      <span aria-hidden className="absolute inset-y-0 right-[34px] w-[10px] bg-gold sm:right-[42px]" />
      <div className="relative flex items-center justify-between gap-3">
        <span className="rounded-full bg-gold px-2.5 py-1 font-display text-[12.5px] font-bold text-accent-ink">3 Golden Tickets</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            role="switch"
            aria-checked={snow}
            onClick={() => setSnow(!snow)}
            disabled={calm}
            title={calm ? "Snow is off because your device asks for less motion" : undefined}
            className="flex h-9 items-center gap-2 rounded-full bg-[#14275E] px-3 text-[13px] font-bold disabled:opacity-60"
          >
            <Snowflake aria-hidden className="size-4" strokeWidth={2} />
            Snow
            <span aria-hidden className={cn("relative h-[18px] w-8 rounded-full transition-colors", snow && !calm ? "bg-gold" : "bg-paper-card/30")}>
              <span className={cn("absolute top-[2px] size-[14px] rounded-full bg-paper-card shadow transition-[left]", snow && !calm ? "left-[16px]" : "left-[2px]")} />
            </span>
          </button>
          <button type="button" data-autofocus onClick={onClose} aria-label="Close the Holiday Drop" className="grid size-9 place-items-center rounded-full bg-[#14275E] hover:bg-[#0E1D49]">
            <X aria-hidden className="size-[18px]" strokeWidth={2.2} />
          </button>
        </div>
      </div>
      <h2 id={titleId} className="relative mt-5 pr-14 font-display text-[30px] font-semibold leading-none tracking-[-0.02em] sm:text-[34px]" style={{ color: "#FFFEFC" }}>
        {DROP_NAME}
      </h2>
      {closed ? (
        <p className="relative mt-3 font-display text-[16px] font-semibold text-gold">Entries closed · Live draw {DRAW_LABEL}</p>
      ) : (
        <div className="relative mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="text-[13px] font-bold uppercase tracking-[0.14em] text-paper-card/75">Entries close in</span>
          <span role="timer" aria-label={`${parts[0][0]} days, ${parts[1][0]} hours and ${parts[2][0]} minutes left. Closes ${DEADLINE_LABEL}`} className="flex gap-1 font-display text-[17px] font-semibold tabular-nums">
            {parts.map(([v, u]) => (
              <span key={u} aria-hidden className="rounded-[7px] bg-[#14275E] px-1.5 py-0.5">
                {String(v).padStart(2, "0")}
                <span className="text-[12px] text-gold">{u}</span>
              </span>
            ))}
          </span>
        </div>
      )}
    </div>
  );
}

/* ───────────── tab 1 ───────────── */

function CraftPack() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SNOW_SNIPPET);
    } catch {
      const ta = Object.assign(document.createElement("textarea"), { value: SNOW_SNIPPET });
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
    track("snow_snippet_copied");
  };
  return (
    <div>
      <p className="text-[16px] font-medium leading-relaxed text-ink-graphite">
        A free Christmas gift for every designer and developer who stops by. No email, no sign-up: just download it.
      </p>
      <ul className="mt-5 divide-y divide-rule rounded-[14px] border border-rule">
        {CRAFT_PACK.map((c, i) => (
          <li key={c.title} className="flex gap-3 px-4 py-3">
            <span aria-hidden className="mt-0.5 font-display text-[14px] font-semibold text-crimson tabular-nums">0{i + 1}</span>
            <span>
              <span className="block font-display text-[16px] font-semibold leading-snug text-ink">{c.title}</span>
              <span className="mt-0.5 block text-[14px] font-medium leading-snug text-ink-muted">{c.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-5 grid gap-2.5 sm:grid-cols-[1fr_auto]">
        <a
          href={CRAFT_PACK_URL}
          download
          onClick={() => track("craft_pack_downloaded")}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-[13px] bg-accent px-5 font-display text-[16.5px] font-semibold text-paper-card shadow-[0_3px_0_#14275E] transition-colors hover:bg-accent-ink active:translate-y-[2px]"
        >
          <Download aria-hidden className="size-[18px]" strokeWidth={2} />
          Download the Craft Pack
        </a>
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-[13px] border-[1.5px] border-accent px-5 font-display text-[16px] font-semibold text-accent transition-colors hover:bg-accent/[0.06]"
        >
          {copied ? <Check aria-hidden className="size-[18px]" strokeWidth={2.4} /> : <Copy aria-hidden className="size-[18px]" strokeWidth={2} />}
          {copied ? "Copied!" : "Copy Snow Snippet"}
        </button>
      </div>
      <p aria-live="polite" className="sr-only">{copied ? "Snow snippet copied" : ""}</p>
      <p className="mt-3 text-center text-[13px] font-semibold text-ink-muted">ZIP · 2.9 MB · free to use in your own work</p>
    </div>
  );
}

/* ───────────── tab 2 ───────────── */

type Form = { name: string; email: string; appTitle: string; appIdea: string; track: Track; agree: boolean; website: string };
type Errors = Partial<Record<keyof Form, string>>;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;

function check(f: Form): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Add your full name.";
  if (!EMAIL.test(f.email.trim())) e.email = "That email doesn’t look right.";
  if (!f.appTitle.trim()) e.appTitle = "Give your app a title.";
  if (!f.appIdea.trim()) e.appIdea = "Describe the idea in two sentences.";
  if (!f.agree) e.agree = "Tick the box to agree to the fine print.";
  return e;
}

function Tickets({ closed, calm }: { closed: boolean; calm: boolean }) {
  const { ticket, flakes } = useHoliday();
  const card = useRef<HTMLDivElement>(null);
  // all 3 found after entering, but the stamp didn't stick last time: try again
  useEffect(() => {
    if (ticket && !ticket.wildcard && flakes.length >= 3) void boostTicket(ticket, flakes.length);
  }, [ticket, flakes.length]);
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-[19px] font-semibold text-ink">{ticket ? "Your Golden Ticket" : "Three MVP sprints to give away"}</p>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rule-strong px-2.5 py-1 text-[13px] font-bold text-ink" aria-label={`${flakes.length} of 3 hidden snowflakes found`}>
          <Snowflake aria-hidden className={cn("size-3.5", flakes.length === 3 ? "text-gold" : "text-accent")} strokeWidth={2.2} />
          {flakes.length}/{FLAKES.length}
        </span>
      </div>

      {ticket ? (
        <div className="mt-4">
          <TicketCard t={ticket} calm={calm} cardRef={card} />
          <TicketActions t={ticket} card={card} />
          {!ticket.wildcard && (
            <p className="text-center text-[14px] font-medium text-ink-muted">
              {flakes.length}/3 snowflakes found. Find all 3 around the site and your ticket gets a 2x Wildcard stamp.
            </p>
          )}
        </div>
      ) : (
        <>
          <Editions />
          {closed ? (
            <div className="mt-5 rounded-[14px] border border-rule bg-paper px-5 py-6 text-center">
              <p className="font-display text-[21px] font-semibold text-ink">Entries Closed — Live Draw on {DRAW_LABEL}</p>
              <p className="mt-2 text-[15px] font-medium text-ink-muted">The Craft Pack is still free to download in the first tab.</p>
            </div>
          ) : (
            <EntryForm flakes={flakes.length} />
          )}
        </>
      )}
      <FinePrint />
    </div>
  );
}

function Editions() {
  return (
    <ul className="mt-4 grid gap-2">
      {EDITIONS.map((e) => (
        <li key={e.id} className="flex items-center gap-3 rounded-[12px] border border-rule px-3 py-2.5">
          <span aria-hidden className="h-9 w-6 shrink-0 rounded-[5px] shadow-[inset_0_0_0_1px_rgba(0,0,0,.12)]" style={{ background: FOIL[e.id].foil }} />
          <span className="min-w-0">
            <span className="block font-display text-[15px] font-semibold leading-snug text-ink">
              {e.no} · {e.name} — {e.title}
            </span>
            <span className="block text-[13.5px] font-medium leading-snug text-ink-muted">
              {e.how}
              {e.id === "emerald" && " Tag @_big_nifs_."}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function EntryForm({ flakes }: { flakes: number }) {
  const [f, setF] = useState<Form>({ name: "", email: "", appTitle: "", appIdea: "", track: "gold", agree: false, website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const ids = useId();
  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = check(f);
    setErrors(errs);
    setMsg("");
    if (Object.keys(errs).length) {
      document.getElementById(`${ids}-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/holiday", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "mint", ...f, flakes }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (out.errors) setErrors(out.errors);
        setMsg(out.error || "Something went wrong. Try again.");
        return;
      }
      const t = out.ticket as TicketSummary;
      saveTicket({ serial: t.serial, name: t.name, appTitle: t.appTitle, track: t.track, wildcard: t.wildcard, token: t.token });
      if (out.status === "minted") track("ticket_minted", { track: t.track, wildcard_boost: t.wildcard });
    } catch {
      setMsg("You seem to be offline. Try again when you’re connected.");
    } finally {
      setBusy(false);
    }
  };

  const input = (bad?: string) =>
    cn("mt-1.5 w-full rounded-[11px] border-[1.5px] bg-paper-card px-3.5 py-2.5 text-[16px] font-medium text-ink outline-none transition-colors placeholder:text-ink-pencil focus:border-accent", bad ? "border-crimson" : "border-rule-strong");
  const err = (k: keyof Form) => errors[k] && <p id={`${ids}-${k}-err`} className="mt-1 text-[13.5px] font-bold text-crimson">{errors[k]}</p>;
  const a11y = (k: keyof Form) => ({ id: `${ids}-${k}`, "aria-invalid": Boolean(errors[k]), "aria-describedby": errors[k] ? `${ids}-${k}-err` : undefined });
  const label = "block font-display text-[15px] font-semibold text-ink";

  return (
    <form noValidate onSubmit={submit} className="mt-5 space-y-4">
      {/* honeypot: hidden from people and screen readers; bots fill it in */}
      <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} name="website" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${ids}-name`} className={label}>Full name</label>
          <input {...a11y("name")} required maxLength={LIMITS.name} autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} className={input(errors.name)} />
          {err("name")}
        </div>
        <div>
          <label htmlFor={`${ids}-email`} className={label}>Email</label>
          <input {...a11y("email")} required type="email" inputMode="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} className={input(errors.email)} />
          {err("email")}
        </div>
      </div>
      <div>
        <label htmlFor={`${ids}-appTitle`} className={label}>App title</label>
        <input {...a11y("appTitle")} required maxLength={LIMITS.title} value={f.appTitle} onChange={(e) => set("appTitle", e.target.value)} placeholder="e.g. Market Day" className={input(errors.appTitle)} />
        {err("appTitle")}
      </div>
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={`${ids}-appIdea`} className={label}>Your app idea, in 2 sentences</label>
          <span aria-live="polite" className={cn("text-[13px] font-bold tabular-nums", f.appIdea.length > LIMITS.idea - 20 ? "text-crimson" : "text-ink-muted")}>
            {f.appIdea.length}/{LIMITS.idea}
          </span>
        </div>
        <textarea {...a11y("appIdea")} required rows={3} maxLength={LIMITS.idea} value={f.appIdea} onChange={(e) => set("appIdea", e.target.value)} placeholder="Who it’s for, and the one thing it does for them." className={cn(input(errors.appIdea), "resize-none leading-relaxed")} />
        {err("appIdea")}
      </div>
      <fieldset>
        <legend className={label}>Ticket foil</legend>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {EDITIONS.map((e) => (
            <label key={e.id} className={cn("relative flex cursor-pointer flex-col items-center gap-1.5 rounded-[12px] border-[1.5px] p-2.5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent", f.track === e.id ? "border-accent bg-accent/[0.05]" : "border-rule-strong")}>
              <input type="radio" name="track" value={e.id} checked={f.track === e.id} onChange={() => set("track", e.id)} className="sr-only" />
              <span aria-hidden className="h-7 w-full rounded-[6px]" style={{ background: FOIL[e.id].foil }} />
              <span className="font-display text-[14.5px] font-semibold text-ink">{e.name}</span>
              {f.track === e.id && <Check aria-hidden className="absolute right-1.5 top-1.5 size-3.5 rounded-full bg-accent p-[2px] text-paper-card" strokeWidth={3} />}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="flex items-start gap-3">
          <input {...a11y("agree")} type="checkbox" checked={f.agree} onChange={(e) => set("agree", e.target.checked)} className="mt-[3px] size-[18px] shrink-0 accent-[#1F3A8A]" />
          <span className="text-[15px] font-semibold leading-snug text-ink">I agree to the Ticket Fine Print &amp; MVP Sprint Scope</span>
        </label>
        {err("agree")}
      </div>
      <button type="submit" disabled={busy} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[13px] bg-gold font-display text-[17px] font-semibold text-accent-ink shadow-[0_3px_0_#C79F12] transition-colors hover:bg-[#F8D267] active:translate-y-[2px] disabled:opacity-60">
        {busy ? "Minting your ticket…" : "Mint my Golden Ticket 🎟️"}
      </button>
      <p role="alert" className="min-h-[20px] text-center text-[14px] font-bold text-crimson">{msg}</p>
    </form>
  );
}

function FinePrint() {
  return (
    <details className="group mt-4 rounded-[14px] border border-rule bg-paper">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-display text-[15.5px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
        Ticket Fine Print
        <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" strokeWidth={2} />
      </summary>
      <dl className="space-y-3 px-4 pb-4">
        {FINE_PRINT.map((p) => (
          <div key={p.term}>
            <dt className="font-display text-[14.5px] font-semibold text-ink">{p.term}</dt>
            <dd className="mt-0.5 text-[14px] font-medium leading-relaxed text-ink-graphite">{p.text}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
