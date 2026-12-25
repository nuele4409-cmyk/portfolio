"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Btn, Card } from "@/components/admin/ui";
import { cn } from "@/lib/utils";
import { DEADLINE_LABEL, DRAW_LABEL, HOLIDAY_DB } from "./config";

type Entry = { serial_number: string; name: string; email: string; app_idea: string; created_at: string };
/** One browser: an anonymous id, where it came from, and how many times it did each step. No names. */
type Person = { visitor: string; source: string; first_seen: string; last_seen: string; steps: Record<string, number>; sent: number; saved: number; serial: string | null; entry_name: string | null };
type Data = { entries: Entry[]; events: Record<string, number>; before: Record<string, number>; since: string | null; people: Person[] };

const TITLE = "Christmas giveaway";
const KEY = "hd-admin-key";
const ZONE = "Africa/Lagos";
const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

/** The steps, in the order people meet them. */
const STEPS: { key: string; label: string; short: string; done: (p: Person) => boolean }[] = [
  { key: "visited", label: "Came to the gift", short: "Came", done: () => true },
  { key: "opened", label: "Opened the gift", short: "Opened", done: (p) => !!p.steps.gift_opened },
  { key: "card", label: "Made a card", short: "Card", done: (p) => !!p.steps.card_made },
  { key: "sent", label: "Sent it to someone", short: "Sent", done: (p) => p.sent > 0 },
  { key: "saved", label: "Saved a wallpaper or the PDF", short: "Saved", done: (p) => !!(p.steps.wallpaper_saved || p.steps.calendar_printed) },
  { key: "entered", label: "Entered the giveaway", short: "Entered", done: (p) => !!p.steps.ticket_minted },
];

const SOURCES: Record<string, string> = {
  x: "X",
  whatsapp: "WhatsApp",
  "wa-group": "WhatsApp group",
  "wa-channel": "WhatsApp channel",
  "wa-status": "WhatsApp status",
  friend: "A friend sent them a gift",
  "gift-share": "Gift link someone shared",
  "ticket-share": "Ticket someone shared",
  direct: "Direct (typed it, or WhatsApp without a tag)",
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  snapchat: "Snapchat",
  google: "Google",
};
const sourceName = (s: string) => SOURCES[s] ?? s;

const when = (iso: string) => new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
const dayOf = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
const dayName = (d: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(new Date(`${d}T12:00:00Z`));
const pct = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : "0%");

async function load(key: string): Promise<Data> {
  const res = await fetch(`${HOLIDAY_DB.url}/rest/v1/rpc/holiday_admin`, {
    method: "POST",
    headers: { apikey: HOLIDAY_DB.key, "Content-Type": "application/json" },
    body: JSON.stringify({ p_key: key }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(res.status === 400 ? "That key isn’t right." : "Couldn’t load the entries. Try again.");
  const d = (await res.json()) as Partial<Data>;
  return { entries: d.entries ?? [], events: d.events ?? {}, before: d.before ?? {}, since: d.since ?? null, people: d.people ?? [] };
}

function download(name: string, rows: unknown[][]) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}

/** A thin bar for a share of people: one colour, the number sits beside it. */
function Bar({ value, of }: { value: number; of: number }) {
  return (
    <div className="h-2.5 w-full rounded-full bg-rule/60">
      <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: of ? `${Math.max(value ? 2 : 0, (value / of) * 100)}%` : 0 }} />
    </div>
  );
}

type Filter = "all" | "entered" | "card" | "only";
const FILTERS: { key: Filter; label: string; test: (p: Person) => boolean }[] = [
  { key: "all", label: "Everyone", test: () => true },
  { key: "entered", label: "Entered", test: (p) => !!p.steps.ticket_minted },
  { key: "card", label: "Made a card", test: (p) => !!p.steps.card_made },
  { key: "only", label: "Didn’t open the gift", test: (p) => !p.steps.gift_opened },
];

/** /admin/holiday: who used the gift, step by step (anonymous), where they came from, and the giveaway entries. Needs the giveaway key. */
export function HolidayAdmin() {
  const [key, setKey] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [updated, setUpdated] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [shown, setShown] = useState(50);

  const open = useCallback(async (k: string, quiet = false) => {
    if (!quiet) setBusy(true);
    setError("");
    try {
      setData(await load(k.trim()));
      setUpdated(new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit" }).format(new Date()));
      localStorage.setItem(KEY, k.trim());
    } catch (e) {
      if (quiet) return; // a missed refresh keeps the last numbers
      setError((e as Error).message);
      localStorage.removeItem(KEY);
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading from a remembered key on mount
    if (saved) void open(saved);
  }, [open]);
  // fresh numbers every minute while this tab is open
  useEffect(() => {
    if (!data) return;
    const id = setInterval(() => {
      const saved = localStorage.getItem(KEY);
      if (saved && !document.hidden) void open(saved, true);
    }, 60_000);
    return () => clearInterval(id);
  }, [data, open]);

  // people numbered in the order they first came: Person 1 is the first
  const people = useMemo(() => {
    const list = data?.people ?? [];
    const order = [...list].sort((a, b) => a.first_seen.localeCompare(b.first_seen));
    const num = new Map(order.map((p, i) => [p.visitor, i + 1]));
    return list.map((p) => ({ ...p, n: num.get(p.visitor) ?? 0 }));
  }, [data]);

  const steps = useMemo(() => STEPS.map((s) => ({ ...s, count: people.filter(s.done).length })), [people]);
  const sources = useMemo(() => {
    const m = new Map<string, { people: number; opened: number; entered: number }>();
    for (const p of people) {
      const r = m.get(p.source) ?? { people: 0, opened: 0, entered: 0 };
      r.people++;
      if (p.steps.gift_opened) r.opened++;
      if (p.steps.ticket_minted) r.entered++;
      m.set(p.source, r);
    }
    return [...m.entries()].sort((a, b) => b[1].people - a[1].people);
  }, [people]);
  const days = useMemo(() => {
    const m = new Map<string, number[]>();
    for (const p of people) {
      const d = dayOf(p.first_seen);
      const r = m.get(d) ?? STEPS.map(() => 0);
      STEPS.forEach((s, i) => s.done(p) && r[i]++);
      m.set(d, r);
    }
    return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [people]);

  if (!data)
    return (
      <Card title={TITLE} desc="Type your giveaway key to see who used the gift and the entries. This device will remember it.">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void open(key);
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="xmas-…" autoComplete="off" aria-label="Giveaway key" className="h-11 flex-1 rounded-[10px] border border-rule-strong bg-paper-card px-3 text-[16px]" />
          <Btn type="submit" busy={busy} disabled={!key.trim()}>Show entries</Btn>
        </form>
        {error && <p className="mt-3 text-[15px] font-semibold text-crimson">{error}</p>}
      </Card>
    );

  const total = people.length;
  const list = people.filter(FILTERS.find((f) => f.key === filter)!.test);
  const beforeTotal = Object.values(data.before).reduce((a, b) => a + b, 0);

  const peopleCsv = () =>
    download("holiday-drop-people", [
      ["Person", "Anonymous id", "Came from", "First seen (WAT)", "Last seen (WAT)", ...STEPS.map((s) => s.label), "Cards sent", "Cards saved", "Ticket", "Entry name"],
      ...[...people].sort((a, b) => a.n - b.n).map((p) => [p.n, p.visitor, sourceName(p.source), when(p.first_seen), when(p.last_seen), ...STEPS.map((s) => (s.done(p) ? "yes" : "")), p.sent, p.saved, p.serial ?? "", p.entry_name ?? ""]),
    ]);
  const entriesCsv = () => {
    const cols: (keyof Entry)[] = ["serial_number", "name", "email", "app_idea", "created_at"];
    download("holiday-drop-entries", [cols, ...data.entries.map((e) => cols.map((c) => e[c]))]);
  };

  return (
    <div className="space-y-6">
      <Card
        title={TITLE}
        desc={`Entries close ${DEADLINE_LABEL} at 11:59 PM. Pick 3 winners on ${DRAW_LABEL}. Each person is one phone or computer, counted without their name; it refreshes every minute.`}
        aside={
          <div className="flex items-center gap-3">
            <span className="text-[13px] font-semibold text-ink-muted">Updated {updated}</span>
            <Btn variant="ghost" busy={busy} onClick={() => void open(localStorage.getItem(KEY) ?? "")}>
              {!busy && <RefreshCw aria-hidden className="size-4" />}
              Refresh
            </Btn>
          </div>
        }
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {steps.map((s, i) => (
            <div key={s.key} className="rounded-[12px] border border-rule bg-paper p-3">
              <p className="text-[13px] font-bold leading-snug text-ink-muted">{s.label}</p>
              <p className="mt-1 font-display text-[30px] font-semibold leading-none">{s.count}</p>
              <p className="mt-1 text-[12.5px] font-semibold text-ink-muted">{i === 0 ? "people" : `${pct(s.count, total)} of people`}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="How far people got" desc="Out of everyone who came to the gift.">
          <ol className="space-y-3.5">
            {steps.map((s) => (
              <li key={s.key}>
                <div className="mb-1 flex items-baseline justify-between gap-3 text-[14.5px]">
                  <span className="font-semibold">{s.label}</span>
                  <span className="shrink-0 font-bold tabular-nums">
                    {s.count} <span className="font-semibold text-ink-muted">· {pct(s.count, total)}</span>
                  </span>
                </div>
                <Bar value={s.count} of={total} />
              </li>
            ))}
          </ol>
        </Card>

        <Card title="Where people came from" desc={<>Where each person first came from. WhatsApp hides itself, so tag your links: <code className="rounded bg-paper px-1">/gift?via=wa-group</code>, <code className="rounded bg-paper px-1">?via=wa-channel</code>, <code className="rounded bg-paper px-1">?via=wa-status</code>.</>}>
          {sources.length ? (
            <ul className="space-y-3.5">
              {sources.map(([src, r]) => (
                <li key={src}>
                  <div className="mb-1 flex items-baseline justify-between gap-3 text-[14.5px]">
                    <span className="font-semibold">{sourceName(src)}</span>
                    <span className="shrink-0 font-bold tabular-nums">
                      {r.people} <span className="font-semibold text-ink-muted">· {r.opened} opened · {r.entered} entered</span>
                    </span>
                  </div>
                  <Bar value={r.people} of={sources[0][1].people} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[14.5px] font-semibold text-ink-muted">No one yet.</p>
          )}
        </Card>
      </div>

      <Card title="By day" desc="People by the day they first came (Lagos time), and the steps they took.">
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[14px] tabular-nums">
            <thead className="text-ink-muted">
              <tr>
                <th className="py-2 pr-3 font-bold">Day</th>
                {STEPS.map((s) => <th key={s.key} className="py-2 pr-3 font-bold">{s.short}</th>)}
              </tr>
            </thead>
            <tbody>
              {days.map(([d, r]) => (
                <tr key={d} className="border-t border-rule">
                  <td className="py-2 pr-3 font-bold">{dayName(d)}</td>
                  {r.map((v, i) => <td key={i} className="py-2 pr-3">{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card
        title="People"
        desc="Newest first. No names: a person is one phone or computer. Their name shows only if they entered the giveaway."
        aside={<Btn variant="ghost" onClick={peopleCsv} disabled={!total}>Download CSV</Btn>}
      >
        <div role="group" aria-label="Show" className="mb-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const n = people.filter(f.test).length;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => {
                  setFilter(f.key);
                  setShown(50);
                }}
                className={cn("h-9 rounded-full border px-3.5 text-[14px] font-bold", filter === f.key ? "border-accent bg-accent text-white" : "border-rule-strong bg-white text-ink hover:border-accent/40")}
              >
                {f.label} <span className={filter === f.key ? "text-white/80" : "text-ink-muted"}>{n}</span>
              </button>
            );
          })}
        </div>
        {list.length ? (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[14px]">
              <thead className="text-ink-muted">
                <tr>
                  {["Person", "Came from", "First seen", "Steps", "Giveaway"].map((h) => <th key={h} className="py-2 pr-3 font-bold">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {list.slice(0, shown).map((p) => (
                  <tr key={p.visitor} className="border-t border-rule align-top">
                    <td className="whitespace-nowrap py-2.5 pr-3">
                      <span className="font-bold">Person {p.n}</span>
                      <br />
                      <span className="font-mono text-[12px] text-ink-muted">{p.visitor.slice(0, 6)}</span>
                    </td>
                    <td className="py-2.5 pr-3">{sourceName(p.source)}</td>
                    <td className="whitespace-nowrap py-2.5 pr-3 tabular-nums">
                      {when(p.first_seen)}
                      {p.last_seen !== p.first_seen && dayOf(p.last_seen) !== dayOf(p.first_seen) && <span className="block text-[12.5px] text-ink-muted">back {when(p.last_seen)}</span>}
                    </td>
                    <td className="py-2.5 pr-3">
                      <ul className="flex flex-wrap gap-1.5">
                        {STEPS.slice(1).map((s) => {
                          const done = s.done(p);
                          return (
                            <li key={s.key} className={cn("rounded-full px-2 py-0.5 text-[12.5px] font-bold", done ? "bg-accent/10 text-accent" : "bg-paper text-ink-muted/60 line-through decoration-1")}>
                              <span className="sr-only">{done ? "Did: " : "Didn’t: "}</span>
                              {s.short}
                              {s.key === "sent" && p.sent > 1 && ` ×${p.sent}`}
                            </li>
                          );
                        })}
                      </ul>
                    </td>
                    <td className="py-2.5 pr-3">{p.entry_name ? <><span className="font-bold">{p.entry_name}</span><span className="block whitespace-nowrap text-[12.5px] text-ink-muted">#{p.serial}</span></> : <span className="text-ink-muted">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {list.length > shown && (
              <Btn variant="ghost" className="mt-4" onClick={() => setShown((n) => n + 100)}>
                Show more ({list.length - shown} left)
              </Btn>
            )}
          </div>
        ) : (
          <p className="text-[14.5px] font-semibold text-ink-muted">No one here yet.</p>
        )}
      </Card>

      <Card title="Entries" desc="Oldest first." aside={<Btn onClick={entriesCsv} disabled={!data.entries.length}>Download CSV</Btn>}>
        {data.entries.length ? (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[14px]">
              <thead className="text-ink-muted">
                <tr>{["Ticket", "Name", "What they want built"].map((h) => <th key={h} className="py-2 pr-3 font-bold">{h}</th>)}</tr>
              </thead>
              <tbody>
                {data.entries.map((e) => (
                  <tr key={e.serial_number} className="border-t border-rule align-top">
                    <td className="whitespace-nowrap py-2 pr-3 font-bold">#{e.serial_number}</td>
                    <td className="py-2 pr-3">{e.name}<br /><span className="text-ink-muted">{e.email}</span></td>
                    <td className="py-2 pr-3">{e.app_idea}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-[14.5px] font-semibold text-ink-muted">No entries yet.</p>
        )}
      </Card>

      {beforeTotal > 0 && (
        <Card title="Before people were tracked" desc={`Until ${data.since ? when(data.since) : "now"}, only totals were counted, not people. These aren’t in the numbers above.`}>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[14px] sm:grid-cols-3">
            {[
              ["Gift window opened", data.before.holiday_modal_opened],
              ["Gift opened", data.before.gift_opened],
              ["Cards made", data.before.card_made],
              ["Wallpapers saved", data.before.wallpaper_saved],
              ["Calendar PDFs", data.before.calendar_printed],
              ["Giveaway entries", data.before.ticket_minted],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <li key={k as string} className="flex justify-between gap-3 border-b border-rule py-1">
                  <span className="font-semibold text-ink-muted">{k}</span>
                  <span className="font-bold tabular-nums">{v}</span>
                </li>
              ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
