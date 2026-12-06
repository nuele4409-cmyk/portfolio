"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAdmin } from "./AdminShell";
import { Btn } from "./ui";

type Row = Record<string, string | number | null>;
type Summary = {
  visitors: number;
  views: number;
  sessions: number;
  bounce: number | null;
  avg_time: number | null;
  prev_visitors: number;
  prev_views: number;
  live: number;
  daily: { day: string; visitors: number; views: number }[];
  countries: { country: string; visitors: number; views: number }[];
  cities: { city: string; country: string | null; visitors: number }[];
  pages: { path: string; views: number; visitors: number; avg_time: number | null }[];
  sources: { source: string; visitors: number }[];
  devices: { label: string; visitors: number }[];
  browsers: { label: string; visitors: number }[];
  systems: { label: string; visitors: number }[];
  /** one row per visitor per day (after the unique-visitors update); one per page view before it */
  recent: (Row & { created_at: string; views?: number; pages?: string[] })[];
};

const RANGES = [
  { days: 1, label: "Today" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

const regionNames = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
const countryName = (code?: string | null) => {
  if (!code || code === "??") return "Unknown";
  try {
    return regionNames?.of(code) ?? code;
  } catch {
    return code;
  }
};
const flag = (code?: string | null) =>
  code && /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🏳️";
const fmtTime = (s?: number | null) => (s == null ? "–" : s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`);
const nf = new Intl.NumberFormat("en");

export function AnalyticsDashboard() {
  const { sb } = useAdmin();
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const { data, error } = await sb.rpc("analytics_summary", { p_days: days, p_tz: tz });
    if (error) setError(error.message);
    else {
      setError("");
      setData(data as Summary);
    }
    setLoading(false);
  }, [sb, days]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount, then poll every minute
    load();
    const t = setInterval(load, 60_000);
    return () => clearInterval(t);
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-hand text-[24px] font-semibold text-crimson">Who&apos;s been reading</p>
          <h1 className="font-display text-[34px] font-semibold leading-tight">Visitors</h1>
        </div>
        <div className="flex items-center gap-2">
          <div role="group" aria-label="Date range" className="flex rounded-full border border-rule-strong bg-white p-1">
            {RANGES.map((r) => (
              <button
                key={r.days}
                type="button"
                aria-pressed={days === r.days}
                onClick={() => setDays(r.days)}
                className={cn("rounded-full px-3.5 py-1.5 text-[13px] font-bold transition", days === r.days ? "bg-accent text-paper-card" : "text-ink-graphite hover:bg-paper-tint")}
              >
                {r.label}
              </button>
            ))}
          </div>
          <Btn variant="ghost" onClick={load} busy={loading} aria-label="Refresh" className="w-10 px-0">
            {!loading && <RefreshCw className="size-4" aria-hidden />}
          </Btn>
        </div>
      </div>

      {error && <p className="rounded-xl border border-crimson/30 bg-white p-4 font-bold text-crimson">{error}</p>}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <Kpi label="Visitors" value={nf.format(data.visitors)} delta={pct(data.visitors, data.prev_visitors)} />
            <Kpi label="Page views" value={nf.format(data.views)} delta={pct(data.views, data.prev_views)} />
            <Kpi label="Avg. time on page" value={fmtTime(data.avg_time)} />
            <Kpi label="Bounce rate" value={data.bounce == null ? "–" : `${data.bounce}%`} hint="left after one page" />
            <Kpi
              label="Right now"
              value={nf.format(data.live)}
              hint="in the last 5 min"
              className="col-span-2 lg:col-span-1"
              dot={data.live > 0}
            />
          </div>

          {days > 1 && <DailyChart daily={data.daily} />}

          {data.views === 0 ? (
            <p className="rounded-[20px] border border-dashed border-rule-strong bg-paper-card p-10 text-center font-hand text-[26px] text-ink-muted">
              No visits in this period yet. Share your link!
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Breakdown
                title="Countries"
                rows={data.countries.map((c) => ({ key: c.country, label: `${flag(c.country)}  ${countryName(c.country)}`, value: c.visitors }))}
              />
              <Breakdown
                title="Cities"
                rows={data.cities.map((c) => ({ key: `${c.city}-${c.country}`, label: `${flag(c.country)}  ${c.city}`, value: c.visitors }))}
                empty="City shows up once the site is live on Vercel."
              />
              <Breakdown title="Where they came from" rows={data.sources.map((s) => ({ key: s.source, label: s.source, value: s.visitors }))} />
              <Breakdown
                title="Top pages"
                unit="views"
                rows={data.pages.map((p) => ({ key: p.path, label: p.path, value: p.views, note: p.avg_time ? fmtTime(p.avg_time) : undefined }))}
                className="xl:col-span-2"
              />
              <Breakdown title="Devices" rows={data.devices.map((d) => ({ key: d.label, label: d.label, value: d.visitors }))} />
              <Breakdown title="Browsers" rows={data.browsers.map((d) => ({ key: d.label, label: d.label, value: d.visitors }))} />
              <Breakdown title="Operating systems" rows={data.systems.map((d) => ({ key: d.label, label: d.label, value: d.visitors }))} />
              <Recent rows={data.recent} />
            </div>
          )}
        </>
      )}
      <p className="text-[13px] font-medium text-ink-muted">
        Counted without cookies: a visitor is an anonymous id that resets every day, IP addresses are never stored, bots and your own signed-in devices are skipped.
      </p>
    </div>
  );
}

const pct = (now: number, before: number) => (before > 0 ? Math.round(((now - before) / before) * 100) : null);

function Kpi({ label, value, delta, hint, className, dot }: { label: string; value: string; delta?: number | null; hint?: string; className?: string; dot?: boolean }) {
  return (
    <div className={cn("rounded-[18px] border border-rule bg-paper-card p-4 shadow-paper sm:p-5", className)}>
      <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-ink-muted">{label}</p>
      <p className="mt-2 flex items-center gap-2 font-display text-[32px] font-semibold leading-none text-ink">
        {dot && <span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#2F6B3A] opacity-60" /><span className="relative inline-flex size-2.5 rounded-full bg-[#2F6B3A]" /></span>}
        {value}
      </p>
      {delta != null ? (
        <p className={cn("mt-2 text-[13px] font-bold", delta >= 0 ? "text-[#2F6B3A]" : "text-crimson")}>
          {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}% vs previous
        </p>
      ) : (
        hint && <p className="mt-2 text-[13px] font-medium text-ink-muted">{hint}</p>
      )}
    </div>
  );
}

function DailyChart({ daily }: { daily: Summary["daily"] }) {
  const max = Math.max(1, ...daily.map((d) => d.visitors));
  const top = niceMax(max);
  const fmtDay = (d: string, opts: Intl.DateTimeFormatOptions) => new Date(`${d}T12:00:00`).toLocaleDateString("en", opts);
  const ticks = useMemo(() => {
    const n = daily.length;
    return n <= 1 ? [0] : [0, Math.floor((n - 1) / 2), n - 1];
  }, [daily.length]);
  return (
    <section className="rounded-[20px] border border-rule bg-paper-card p-5 shadow-paper sm:p-7" aria-label="Visitors per day">
      <h2 className="font-display text-[20px] font-semibold">Visitors per day</h2>
      <div className="mt-5 flex gap-3">
        <div className="flex h-52 flex-col justify-between pb-6 text-right text-[12px] font-semibold tabular-nums text-ink-muted" aria-hidden>
          <span>{nf.format(top)}</span>
          <span>{nf.format(top / 2)}</span>
          <span>0</span>
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="pointer-events-none absolute inset-x-0 top-[6px] h-px bg-rule" />
          <div className="pointer-events-none absolute inset-x-0 top-[calc(50%-12px+3px)] h-px bg-rule" />
          <ol className="flex h-52 items-end gap-[2px] pb-6">
            {daily.map((d) => (
              <li key={d.day} className="group relative flex h-[calc(100%-6px)] flex-1 items-end" tabIndex={0} aria-label={`${fmtDay(d.day, { weekday: "short", month: "short", day: "numeric" })}: ${d.visitors} visitors, ${d.views} views`}>
                <span className="absolute inset-x-0 bottom-0 top-0" aria-hidden />
                <span
                  className="block w-full rounded-t-[4px] bg-accent transition-colors group-hover:bg-crimson group-focus:bg-crimson"
                  style={{ height: `${(d.visitors / top) * 100}%`, minHeight: d.visitors ? 3 : 0 }}
                />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[12px] font-bold text-paper shadow-lg group-hover:block group-focus:block">
                  {fmtDay(d.day, { weekday: "short", month: "short", day: "numeric" })}
                  <br />
                  {d.visitors} visitors · {d.views} views
                </span>
              </li>
            ))}
          </ol>
          <div className="absolute inset-x-0 bottom-0 h-px bg-rule-strong" />
          <div className="absolute inset-x-0 bottom-0 flex h-6 items-end justify-between text-[12px] font-semibold text-ink-muted" aria-hidden>
            {ticks.map((i) => (
              <span key={i}>{fmtDay(daily[i].day, { month: "short", day: "numeric" })}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function niceMax(n: number) {
  if (n <= 4) return 4;
  const p = Math.pow(10, Math.floor(Math.log10(n)));
  const m = n / p;
  return (m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

function Breakdown({ title, rows, unit = "visitors", className, empty }: { title: string; rows: { key: string; label: string; value: number; note?: string }[]; unit?: string; className?: string; empty?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className={cn("rounded-[20px] border border-rule bg-paper-card p-5 shadow-paper", className)}>
      <header className="mb-3 flex items-baseline justify-between">
        <h2 className="font-display text-[18px] font-semibold">{title}</h2>
        <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted">{unit}</span>
      </header>
      {rows.length === 0 ? (
        <p className="py-4 text-[14px] font-medium text-ink-muted">{empty ?? "Nothing yet."}</p>
      ) : (
        <ul className="space-y-1">
          {rows.map((r) => (
            <li key={r.key} className="relative flex items-center justify-between gap-3 overflow-hidden rounded-lg px-2.5 py-1.5 text-[14px]">
              <span aria-hidden className="absolute inset-y-0 left-0 rounded-lg bg-gold/30" style={{ width: `${(r.value / max) * 100}%` }} />
              <span className="relative truncate font-semibold text-ink">{r.label}</span>
              <span className="relative shrink-0 font-bold tabular-nums text-ink">
                {r.note && <span className="mr-2 font-medium text-ink-muted">{r.note}</span>}
                {nf.format(r.value)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Recent({ rows }: { rows: Summary["recent"] }) {
  const perVisitor = rows.some((r) => typeof r.views === "number");
  return (
    <section className="rounded-[20px] border border-rule bg-paper-card p-5 shadow-paper md:col-span-2 xl:col-span-3">
      <h2 className="mb-3 font-display text-[18px] font-semibold">{perVisitor ? "Latest visitors" : "Latest visits"}</h2>
      {perVisitor && <p className="-mt-2 mb-3 text-[13px] font-medium text-ink-muted">One row per person per day, with the pages they opened.</p>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[14px]">
          <thead>
            <tr className="border-b border-rule text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted">
              <th className="py-2 pr-3 font-bold">When</th>
              <th className="py-2 pr-3 font-bold">{perVisitor ? "Pages" : "Page"}</th>
              <th className="py-2 pr-3 font-bold">From</th>
              <th className="py-2 pr-3 font-bold">Device</th>
              <th className="py-2 pr-3 font-bold">Source</th>
              <th className="py-2 font-bold">Time</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-rule/70 font-medium text-ink-graphite">
                <td className="whitespace-nowrap py-2 pr-3">{ago(r.created_at)}</td>
                <td className="max-w-[260px] truncate py-2 pr-3 font-semibold text-ink" title={r.pages?.join("\n")}>
                  {r.path}
                  {(r.views ?? 1) > 1 && (
                    <span className="ml-1.5 font-medium text-ink-muted">
                      +{(r.views ?? 1) - 1} more {(r.views ?? 1) - 1 === 1 ? "view" : "views"}
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap py-2 pr-3">
                  {flag(r.country as string)} {[r.city, countryName(r.country as string)].filter(Boolean).join(", ")}
                </td>
                <td className="whitespace-nowrap py-2 pr-3">{[r.device, r.browser, r.os].filter(Boolean).join(" · ")}</td>
                <td className="py-2 pr-3">{r.source ?? "Direct"}</td>
                <td className="py-2 tabular-nums">{fmtTime(r.duration as number | null)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ago(iso: string) {
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}
