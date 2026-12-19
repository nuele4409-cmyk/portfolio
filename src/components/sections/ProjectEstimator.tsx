"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Check, Mail, MessageCircle } from "lucide-react";
import { dollars, naira, waHref } from "@/lib/contact";
import { cn } from "@/lib/utils";
import { Tape } from "@/components/ui/Tape";

export type EstimatorOption = {
  index: string;
  name: string;
  /** null when no price is set: shows "Custom quote" */
  usd: number | null;
  ngn: number | null;
  /** e.g. "per design" */
  unit?: string;
  timeline: string;
  cadence: string;
};

type Copy = {
  eyebrow: string;
  headline: string;
  sub: string;
  when: string[];
  note: string;
};

type Currency = "usd" | "ngn";

/** An optional extra ticked under the main options (graphic & brand design). */
export type EstimatorAddon = { name: string; label: string; hint: string; usd: number | null; ngn: number | null; unit?: string };

const MAX_ABOUT = 500;

function priceOf(o: Pick<EstimatorOption, "usd" | "ngn" | "unit">, cur: Currency) {
  const v = cur === "ngn" ? o.ngn : o.usd;
  return v ? (cur === "ngn" ? naira(v) : dollars(v)) + (o.unit ? ` ${o.unit}` : "") : null;
}

/**
 * "Plan your project": pick what you need and when, add a line about it, then send the brief
 * on WhatsApp or by email, already written. Prices and timelines are the real starting points
 * from the service cards (editable in the admin); nothing is estimated beyond adding them up.
 * The service cards link here with #plan-01 … #plan-04 to start with that service picked, and the
 * design strip with #plan-addon. Prices with a unit ("per month", "per design") are listed, not added
 * to the one-off total.
 */
export function ProjectEstimator({
  options,
  addon,
  copy,
  whatsapp,
  email,
  bookingUrl,
}: {
  options: EstimatorOption[];
  addon?: EstimatorAddon;
  copy: Copy;
  whatsapp: string;
  email: string;
  bookingUrl: string;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const [when, setWhen] = useState("");
  const [about, setAbout] = useState("");
  const [name, setName] = useState("");
  const [withAddon, setWithAddon] = useState(false);
  const hasNgn = options.some((o) => o.ngn);
  const hasUsd = options.some((o) => o.usd);
  const [cur, setCur] = useState<Currency>(hasUsd ? "usd" : "ngn");
  const box = useRef<HTMLDivElement>(null);

  // a service card's button lands here with that service already picked
  useEffect(() => {
    const fromHash = () => {
      const m = window.location.hash.match(/^#plan-(\d+|addon)$/);
      if (!m) return;
      if (m[1] === "addon") {
        if (!addon) return;
        setWithAddon(true);
      } else {
        if (!options.some((o) => o.index === m[1])) return;
        setPicked((p) => (p.includes(m[1]) ? p : [...p, m[1]]));
      }
      box.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [options, addon]);

  const chosen: EstimatorOption[] = useMemo(
    () => [
      ...options.filter((o) => picked.includes(o.index)),
      ...(addon && withAddon ? [{ index: "addon", name: addon.name, usd: addon.usd, ngn: addon.ngn, unit: addon.unit, timeline: "", cadence: "" }] : []),
    ],
    [options, picked, addon, withAddon],
  );
  // one-off prices add up; "per month" / "per design" ones are listed beside the total
  const priced = chosen.filter((o) => priceOf(o, cur) && !o.unit);
  const extras = chosen.filter((o) => priceOf(o, cur) && o.unit);
  const custom = chosen.filter((o) => !priceOf(o, cur));
  const total = priced.reduce((sum, o) => sum + ((cur === "ngn" ? o.ngn : o.usd) ?? 0), 0);
  const totalText = cur === "ngn" ? naira(total) : dollars(total);

  const message = useMemo(() => {
    const lines = ["Hi! I planned this on your portfolio.", "", "What I need:"];
    for (const o of chosen) lines.push(`• ${o.name}${priceOf(o, cur) ? ` (from ${priceOf(o, cur)})` : " (custom quote)"}`);
    if (when) lines.push("", `When: ${when}`);
    if (about.trim()) lines.push("", `About it: ${about.trim()}`);
    if (name.trim()) lines.push("", `— ${name.trim()}`);
    return lines.join("\n");
  }, [chosen, cur, when, about, name]);

  const ready = chosen.length > 0;
  const subject = `New project: ${chosen.map((o) => o.name).join(" + ") || "enquiry"}`;
  const mail = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

  const toggle = (i: string) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  const btn =
    "group relative inline-flex select-none items-center justify-center gap-2.5 rounded-[14px] font-display font-semibold transition-[transform,background-color,box-shadow,color] duration-200 ease-editorial active:translate-y-[2px] focus-visible:outline-offset-4";

  return (
    <div ref={box} id="plan" className="scroll-mt-28">
      <div className="ruled-page relative rounded-[22px] border border-rule-strong">
        <span aria-hidden className="absolute inset-y-0 left-4 w-px bg-margin sm:left-7" />
        <div className="grid gap-10 p-5 pl-8 sm:p-9 sm:pl-14 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:p-11 lg:pl-16">
          {/* the questions */}
          <div>
            <p className="text-label font-bold uppercase text-crimson">{copy.eyebrow}</p>
            <h3 className="mt-3 font-display text-[30px] font-semibold leading-[1.1] text-ink sm:text-[36px]">{copy.headline}</h3>
            <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-ink-graphite">{copy.sub}</p>

            <fieldset className="mt-9">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <legend className="font-display text-[19px] font-semibold text-ink">
                  1. What do you need? <span className="font-sans text-[15px] font-medium text-ink-muted">Pick one or more</span>
                </legend>
                {hasNgn && hasUsd && (
                  <div role="group" aria-label="Show prices in" className="flex rounded-full border border-rule-strong bg-paper-card p-0.5 text-[14px] font-bold">
                    {(["usd", "ngn"] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={cur === c}
                        onClick={() => setCur(c)}
                        className={cn("rounded-full px-3 py-1.5 transition-colors", cur === c ? "bg-accent text-paper-card" : "text-ink-muted hover:text-accent")}
                      >
                        {c === "usd" ? "$ USD" : "₦ Naira"}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {options.map((o) => {
                  const on = picked.includes(o.index);
                  const p = priceOf(o, cur);
                  return (
                    <button
                      key={o.index}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(o.index)}
                      className={cn(
                        "relative flex min-h-[84px] flex-col items-start rounded-[16px] border-[1.5px] bg-paper-card px-4 py-3.5 pr-11 text-left transition-[border-color,box-shadow,background-color] duration-200",
                        on ? "border-accent bg-accent-soft/60 shadow-[0_3px_0_rgba(31,58,138,0.85)]" : "border-rule-strong hover:border-accent/60",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "absolute right-3.5 top-3.5 grid size-6 place-items-center rounded-md border-[1.5px] transition-colors",
                          on ? "border-accent bg-accent text-paper-card" : "border-ink-pencil text-transparent",
                        )}
                      >
                        <Check strokeWidth={3} className="size-3.5" />
                      </span>
                      <span className="font-display text-[17px] font-semibold leading-snug text-ink">{o.name}</span>
                      <span className="mt-1 text-[14px] font-bold text-ink-muted">
                        {p ? `From ${p}` : "Custom quote"}
                        {o.timeline && ` · ${o.timeline}`}
                      </span>
                    </button>
                  );
                })}
              </div>
              {addon && (
                <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-[16px] border-[1.5px] border-dashed border-rule-strong bg-paper-card/70 px-4 py-3.5 transition-colors hover:border-accent/60 has-[:checked]:border-accent has-[:checked]:bg-accent-soft/40">
                  <input type="checkbox" checked={withAddon} onChange={(e) => setWithAddon(e.target.checked)} className="peer sr-only" />
                  <span
                    aria-hidden
                    className={cn(
                      "mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border-[1.5px] transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                      withAddon ? "border-accent bg-accent text-paper-card" : "border-ink-pencil text-transparent",
                    )}
                  >
                    <Check strokeWidth={3} className="size-3.5" />
                  </span>
                  <span>
                    <span className="block font-display text-[17px] font-semibold leading-snug text-ink">
                      {addon.label} <span className="font-sans text-[14px] font-bold text-ink-muted">· add-on</span>
                    </span>
                    <span className="mt-0.5 block text-[14px] font-bold text-ink-muted">
                      {addon.hint}
                      {priceOf(addon, cur) && ` · from ${priceOf(addon, cur)}`}
                    </span>
                  </span>
                </label>
              )}
            </fieldset>

            <fieldset className="mt-9">
              <legend className="font-display text-[19px] font-semibold text-ink">2. When do you need it?</legend>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {copy.when.map((w) => (
                  <button
                    key={w}
                    type="button"
                    aria-pressed={when === w}
                    onClick={() => setWhen(when === w ? "" : w)}
                    className={cn(
                      "rounded-full border-[1.5px] px-4 py-2 text-[15px] font-bold transition-colors",
                      when === w ? "border-accent bg-accent text-paper-card" : "border-rule-strong bg-paper-card text-ink-graphite hover:border-accent/60 hover:text-accent",
                    )}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-9">
              <label htmlFor="plan-about" className="font-display text-[19px] font-semibold text-ink">
                3. Tell me about it <span className="font-sans text-[15px] font-medium text-ink-muted">Optional</span>
              </label>
              <textarea
                id="plan-about"
                rows={3}
                maxLength={MAX_ABOUT}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="e.g. A booking app for my salon, with payments and reminders."
                className="mt-3 block w-full resize-y rounded-[14px] border-[1.5px] border-rule-strong bg-paper-card px-4 py-3 text-[16px] leading-relaxed text-ink placeholder:text-ink-pencil focus:border-accent focus:outline-none"
              />
              <label htmlFor="plan-name" className="sr-only">
                Your name
              </label>
              <input
                id="plan-name"
                value={name}
                maxLength={60}
                autoComplete="name"
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
                className="mt-3 block h-12 w-full rounded-[14px] border-[1.5px] border-rule-strong bg-paper-card px-4 text-[16px] text-ink placeholder:text-ink-pencil focus:border-accent focus:outline-none sm:max-w-xs"
              />
            </div>
          </div>

          {/* the brief, as an index card */}
          <div className="lg:pt-4">
            <div className="relative rounded-[18px] bg-paper-card p-5 shadow-[0_18px_34px_-20px_rgba(27,35,51,0.55),0_1px_0_rgba(27,35,51,0.12)] sm:p-7 lg:sticky lg:top-28 lg:rotate-[0.6deg]">
              <Tape className="-top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2" />
              <p className="font-hand text-[30px] leading-none text-accent">Your brief</p>

              <div aria-live="polite" className="mt-5">
                {ready ? (
                  <>
                    <ul className="flex flex-col divide-y divide-rule">
                      {chosen.map((o) => (
                        <li key={o.index} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                          <span className="text-[16px] font-semibold leading-snug text-ink">
                            {o.name}
                            {o.timeline && <span className="block text-[14px] font-medium text-ink-muted">{`${o.cadence}: ${o.timeline}`}</span>}
                          </span>
                          <span className="shrink-0 font-display text-[18px] font-semibold text-ink">{priceOf(o, cur) ? `from ${priceOf(o, cur)}` : "quote"}</span>
                        </li>
                      ))}
                    </ul>
                    {priced.length > 0 && (
                      <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t-2 border-ink pt-3">
                        <span className="text-[15px] font-bold uppercase tracking-[0.1em] text-ink-muted">Starting at</span>
                        <span className="font-display text-[34px] font-semibold leading-none text-accent">
                          {totalText}
                          {custom.length > 0 && <span className="text-[18px]"> + quote</span>}
                        </span>
                      </p>
                    )}
                    {priced.length > 0 && extras.length > 0 && (
                      <p className="mt-2 text-right text-[15px] font-bold text-ink-graphite">
                        {extras.map((o) => `+ from ${priceOf(o, cur)}`).join(" · ")}
                      </p>
                    )}
                    {when && <p className="mt-4 text-[15px] font-semibold text-ink-graphite">When: {when}</p>}
                  </>
                ) : (
                  <p className="text-[16px] leading-relaxed text-ink-muted">Pick what you need and your brief builds itself here.</p>
                )}
              </div>

              <p className="mt-5 text-[14px] leading-relaxed text-ink-muted">{copy.note}</p>

              <div className="mt-6 flex flex-col gap-3">
                {whatsapp && (
                  <SendLink
                    href={ready ? waHref(whatsapp, message) : undefined}
                    external
                    className={cn(btn, "h-14 whitespace-nowrap px-4 text-[17px] sm:text-[18px]", ready ? "bg-accent text-paper-card shadow-[0_3px_0_#14275E] hover:bg-accent-ink" : "cursor-not-allowed bg-rule text-ink-muted")}
                  >
                    <MessageCircle aria-hidden strokeWidth={2} className="size-[18px]" />
                    Send it on WhatsApp
                  </SendLink>
                )}
                <SendLink
                  href={ready ? mail : undefined}
                  className={cn(
                    btn,
                    "h-12 whitespace-nowrap border-[1.5px] px-4 text-[17px]",
                    ready ? "border-accent text-accent shadow-[0_3px_0_rgba(31,58,138,0.85)] hover:bg-accent/[0.06]" : "cursor-not-allowed border-rule-strong text-ink-muted",
                  )}
                >
                  <Mail aria-hidden strokeWidth={2} className="size-[18px]" />
                  {whatsapp ? "Or email it" : "Email it to me"}
                </SendLink>
                {bookingUrl && (
                  <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className="mt-1 block text-balance text-center font-display text-[16px] font-semibold text-accent underline-offset-4 hover:underline">
                    <CalendarDays aria-hidden strokeWidth={2} className="mr-2 inline size-4 align-[-2px]" />
                    Rather talk? Book a <span className="whitespace-nowrap">free 30-min call</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A send link that is a real link once the brief is ready, and a disabled button until then. */
function SendLink({ href, external, className, children }: { href?: string; external?: boolean; className: string; children: React.ReactNode }) {
  if (!href)
    return (
      <button type="button" disabled className={className}>
        {children}
      </button>
    );
  return (
    <a href={href} className={className} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}
