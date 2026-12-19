"use client";

import { useMemo, useState } from "react";
import { MessageCircle, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/** Display only: switching currency changes the symbol and format, it doesn't convert. */
const CURRENCIES = {
  NGN: { locale: "en-NG", label: "₦ NGN" },
  USD: { locale: "en-US", label: "$ USD" },
  GBP: { locale: "en-GB", label: "£ GBP" },
  EUR: { locale: "de-DE", label: "€ EUR" },
} as const;
type Code = keyof typeof CURRENCIES;

/** VAT in Nigeria: 7.5%, held as 75 per mille so the maths stays in whole numbers */
const VAT_PER_MILLE = 75;

type Line = { id: number; name: string; qty: number; /** minor units (kobo, cents, pence) */ price: number };

const START: Line[] = [
  { id: 1, name: "Ankara fabric, 6 yards", qty: 2, price: 1_800_000 },
  { id: 2, name: "Delivery", qty: 1, price: 250_000 },
];

/** "18,000.5" → 1800050 without ever going through a float; null when it isn't a price */
function toMinor(raw: string): number | null {
  const s = raw.replace(/[,\s]/g, "");
  const m = s.match(/^(\d{0,9})(?:\.(\d{0,2}))?$/);
  if (!m || (!m[1] && !m[2])) return null;
  return Number(m[1] || "0") * 100 + Number((m[2] ?? "").padEnd(2, "0"));
}

/** 1800050 → "18000.50" for the input box */
const toField = (minor: number) => `${Math.floor(minor / 100)}.${String(minor % 100).padStart(2, "0")}`;

/** round-half-up division of whole numbers */
const divRound = (a: number, b: number) => Math.floor((a * 2 + b) / (b * 2));

/**
 * Slipcard's maths in miniature: every amount is an integer number of minor units, VAT is worked
 * out with integer division (rounded half up, once, on the subtotal), and the numbers are set in
 * tabular figures so the columns line up. "Preview WhatsApp share" shows the message the app
 * would send alongside the PDF.
 */
export function ReceiptSandbox() {
  const [cur, setCur] = useState<Code>("NGN");
  const [lines, setLines] = useState<Line[]>(START);
  const [fields, setFields] = useState<Record<number, string>>(() => Object.fromEntries(START.map((l) => [l.id, toField(l.price)])));
  const [vat, setVat] = useState(true);
  const [preview, setPreview] = useState(false);

  const fmt = useMemo(() => {
    const f = new Intl.NumberFormat(CURRENCIES[cur].locale, { style: "currency", currency: cur, minimumFractionDigits: 2 });
    // integer minor units → text, splitting whole and fraction so no float rounding sneaks in
    return (minor: number) => f.format(Math.trunc(minor / 100) + (minor % 100) / 100);
  }, [cur]);

  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);
  const tax = vat ? divRound(subtotal * VAT_PER_MILLE, 1000) : 0;
  const total = subtotal + tax;

  const setLine = (id: number, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const share = [
    "Receipt RCT-0008 from Your Business",
    "",
    ...lines.map((l) => `${l.qty} × ${l.name}  ${fmt(l.qty * l.price)}`),
    "",
    `Subtotal  ${fmt(subtotal)}`,
    ...(vat ? [`VAT (7.5%)  ${fmt(tax)}`] : []),
    `Total  ${fmt(total)}`,
    "",
    "Thank you for your business!",
  ].join("\n");

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-start">
      {/* the controls */}
      <div className="rounded-[22px] border border-rule-strong bg-paper-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-[19px] font-semibold text-ink">Edit the sale</p>
          <div role="group" aria-label="Currency" className="flex rounded-full border border-rule-strong bg-paper p-0.5 text-[13px] font-bold">
            {(Object.keys(CURRENCIES) as Code[]).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cur === c}
                onClick={() => setCur(c)}
                className={cn("rounded-full px-2.5 py-1.5 transition-colors", cur === c ? "bg-[#143829] text-[#F5F4EE]" : "text-ink-muted hover:text-[#143829]")}
              >
                {CURRENCIES[c].label}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-5 flex flex-col gap-4">
          {lines.map((l) => (
            <li key={l.id} className="grid grid-cols-[1fr_auto] gap-2.5 sm:grid-cols-[1fr_auto_8.5rem]">
              <label className="col-span-2 sm:col-span-1">
                <span className="sr-only">Item</span>
                <input
                  value={l.name}
                  maxLength={40}
                  onChange={(e) => setLine(l.id, { name: e.target.value })}
                  className="h-11 w-full rounded-[10px] border-[1.5px] border-rule-strong bg-white px-3 text-[15px] font-semibold text-ink focus:border-[#143829] focus:outline-none"
                />
              </label>
              <div className="flex h-11 items-center rounded-[10px] border-[1.5px] border-rule-strong bg-white" role="group" aria-label={`Quantity of ${l.name}`}>
                <button type="button" aria-label="One fewer" onClick={() => setLine(l.id, { qty: Math.max(0, l.qty - 1) })} className="grid h-full w-9 place-items-center text-ink-muted hover:text-[#143829]">
                  <Minus aria-hidden className="size-4" strokeWidth={2.25} />
                </button>
                <span className="w-7 text-center font-mono text-[15px] font-bold tabular-nums text-ink" aria-live="polite">
                  {l.qty}
                </span>
                <button type="button" aria-label="One more" onClick={() => setLine(l.id, { qty: Math.min(999, l.qty + 1) })} className="grid h-full w-9 place-items-center text-ink-muted hover:text-[#143829]">
                  <Plus aria-hidden className="size-4" strokeWidth={2.25} />
                </button>
              </div>
              <label>
                <span className="sr-only">Unit price of {l.name}</span>
                <input
                  inputMode="decimal"
                  value={fields[l.id] ?? ""}
                  onChange={(e) => {
                    const v = e.target.value;
                    setFields((f) => ({ ...f, [l.id]: v }));
                    const minor = toMinor(v);
                    if (minor !== null) setLine(l.id, { price: minor });
                  }}
                  onBlur={() => setFields((f) => ({ ...f, [l.id]: toField(l.price) }))}
                  className={cn(
                    "h-11 w-full rounded-[10px] border-[1.5px] bg-white px-3 text-right font-mono text-[15px] font-bold tabular-nums text-ink focus:outline-none",
                    toMinor(fields[l.id] ?? "") === null ? "border-crimson" : "border-rule-strong focus:border-[#143829]",
                  )}
                />
              </label>
            </li>
          ))}
        </ul>

        <label className="mt-5 flex cursor-pointer items-center gap-2.5 text-[15px] font-bold text-ink-graphite">
          <input type="checkbox" checked={vat} onChange={(e) => setVat(e.target.checked)} className="size-4 accent-[#143829]" />
          Add VAT at 7.5%
        </label>
        <p className="mt-3 text-[13px] font-semibold leading-relaxed text-ink-muted">
          Amounts are whole {cur === "NGN" ? "kobo" : cur === "GBP" ? "pence" : "cents"} under the hood: {fmt(subtotal)} is {subtotal.toLocaleString("en-US")} as an integer. Switching currency changes the format, not the value.
        </p>
      </div>

      {/* the receipt */}
      <div>
        <div className="relative rounded-[18px] bg-[#F5F4EE] p-5 text-[#141413] shadow-[0_18px_34px_-20px_rgba(20,56,41,0.55)] sm:p-6 lg:rotate-[0.6deg]">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-display text-[20px] font-semibold text-[#143829]">Your Business</p>
            <p className="font-mono text-[13px] font-bold text-[#143829]/70">RCT-0008</p>
          </div>
          <p className="mt-0.5 text-[12px] font-bold uppercase tracking-[0.16em] text-[#143829]/60">Receipt</p>
          <dl className="mt-4 divide-y divide-[#143829]/10 border-y border-[#143829]/15 text-[15px] tabular-nums">
            {lines.map((l) => (
              <div key={l.id} className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="min-w-0 truncate font-semibold">
                  <span className="font-mono text-[13px] text-[#143829]/70">{l.qty} ×</span> {l.name || "Item"}
                </dt>
                <dd className="shrink-0 font-mono font-bold">{fmt(l.qty * l.price)}</dd>
              </div>
            ))}
          </dl>
          <dl className="mt-3 space-y-1.5 text-[15px] tabular-nums">
            <div className="flex justify-between gap-4">
              <dt className="font-semibold text-[#141413]/70">Subtotal</dt>
              <dd className="font-mono font-bold">{fmt(subtotal)}</dd>
            </div>
            {vat && (
              <div className="flex justify-between gap-4">
                <dt className="font-semibold text-[#141413]/70">VAT (7.5%)</dt>
                <dd className="font-mono font-bold">{fmt(tax)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between gap-4 border-t-2 border-[#143829] pt-2">
              <dt className="font-display text-[18px] font-semibold text-[#143829]">Total</dt>
              <dd className="font-mono text-[22px] font-bold text-[#143829]" aria-live="polite">
                {fmt(total)}
              </dd>
            </div>
          </dl>
        </div>

        <button
          type="button"
          aria-expanded={preview}
          onClick={() => setPreview((p) => !p)}
          className="mt-5 inline-flex h-12 items-center gap-2 rounded-[12px] bg-[#143829] px-5 font-display text-[16px] font-semibold text-[#F5F4EE] shadow-[0_3px_0_#0B2219] transition-transform active:translate-y-[2px]"
        >
          <MessageCircle aria-hidden className="size-[18px]" strokeWidth={2} />
          {preview ? "Hide the WhatsApp preview" : "Preview WhatsApp share"}
        </button>
        {preview && (
          <div className="mt-4 rounded-[16px] bg-[#E5DDD5] p-4">
            <div className="ml-auto max-w-[340px] rounded-[10px] rounded-tr-[2px] bg-[#DCF8C6] px-3.5 py-2.5 shadow-[0_1px_1px_rgba(0,0,0,0.12)]">
              <p className="mb-2 rounded-[6px] bg-white/70 px-2.5 py-2 text-[13px] font-bold text-[#141413]">📄 RCT-0008.pdf</p>
              <p className="whitespace-pre-wrap font-mono text-[13px] leading-[1.55] text-[#141413] tabular-nums">{share}</p>
              <p className="mt-1 text-right text-[11px] text-[#141413]/55">now ✓✓</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
