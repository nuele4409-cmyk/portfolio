"use client";

import { useCallback, useEffect, useState } from "react";
import { Btn, Card } from "@/components/admin/ui";
import { DEADLINE_LABEL, DRAW_LABEL, DROP_NAME, HOLIDAY_DB } from "./config";

type Entry = { serial_number: string; name: string; email: string; app_title: string; app_idea: string; preferred_track: string; snowflakes_found: number; has_wildcard_boost: boolean; created_at: string };
type Data = { entries: Entry[]; events: Record<string, number> };
const COLS: (keyof Entry)[] = ["serial_number", "name", "email", "app_title", "app_idea", "preferred_track", "snowflakes_found", "has_wildcard_boost", "created_at"];
const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
const KEY = "hd-admin-key";

async function load(key: string): Promise<Data> {
  const res = await fetch(`${HOLIDAY_DB.url}/rest/v1/rpc/holiday_admin`, {
    method: "POST",
    headers: { apikey: HOLIDAY_DB.key, "Content-Type": "application/json" },
    body: JSON.stringify({ p_key: key }),
  });
  if (!res.ok) throw new Error(res.status === 400 ? "That key isn’t right." : "Couldn’t load the entries. Try again.");
  return res.json();
}

/** /admin/holiday: the entries for the live draw (CSV), and how the drop is doing. Needs the giveaway key. */
export function HolidayAdmin() {
  const [key, setKey] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const open = useCallback(async (k: string) => {
    setBusy(true);
    setError("");
    try {
      setData(await load(k.trim()));
      localStorage.setItem(KEY, k.trim());
    } catch (e) {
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

  const csv = () => {
    if (!data) return;
    const text = [COLS.join(","), ...data.entries.map((e) => COLS.map((c) => cell(e[c])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    a.download = `holiday-drop-entries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  if (!data)
    return (
      <Card title={DROP_NAME} desc="Type your giveaway key to see the entries. This device will remember it.">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void open(key);
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="xmas-…" autoComplete="off" className="h-11 flex-1 rounded-[10px] border border-rule-strong bg-paper-card px-3 text-[16px]" />
          <Btn type="submit" busy={busy} disabled={!key.trim()}>Show entries</Btn>
        </form>
        {error && <p className="mt-3 text-[15px] font-semibold text-crimson">{error}</p>}
      </Card>
    );

  const by = (t: string) => data.entries.filter((e) => e.preferred_track === t).length;
  return (
    <div className="space-y-6">
      <Card title={DROP_NAME} desc={`Entries close ${DEADLINE_LABEL}. Live draw ${DRAW_LABEL}.`} aside={<Btn onClick={csv} disabled={!data.entries.length}>Download CSV</Btn>}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Tickets", data.entries.length],
            ["Gold", by("gold")],
            ["Silver", by("silver")],
            ["Emerald", by("emerald")],
            ["With 2x Wildcard", data.entries.filter((e) => e.has_wildcard_boost).length],
            ["Drop opened", data.events.holiday_modal_opened ?? 0],
            ["Craft Packs", data.events.craft_pack_downloaded ?? 0],
            ["Tickets shared", data.events.ticket_shared ?? 0],
          ].map(([k, v]) => (
            <div key={k} className="rounded-[10px] border border-rule bg-paper p-3">
              <p className="text-[13px] font-bold text-ink-muted">{k}</p>
              <p className="font-display text-[26px] font-semibold">{v}</p>
            </div>
          ))}
        </div>
      </Card>
      {data.entries.length > 0 && (
        <Card title="Entries" desc="Oldest first. The CSV has every column.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[14px]">
              <thead className="text-ink-muted">
                <tr>{["Ticket", "Name", "App", "Track", "Flakes"].map((h) => <th key={h} className="py-2 pr-3 font-bold">{h}</th>)}</tr>
              </thead>
              <tbody>
                {data.entries.map((e) => (
                  <tr key={e.serial_number} className="border-t border-rule align-top">
                    <td className="py-2 pr-3 font-bold">#{e.serial_number}{e.has_wildcard_boost ? " · 2x" : ""}</td>
                    <td className="py-2 pr-3">{e.name}<br /><span className="text-ink-muted">{e.email}</span></td>
                    <td className="py-2 pr-3"><b>{e.app_title}</b><br />{e.app_idea}</td>
                    <td className="py-2 pr-3 capitalize">{e.preferred_track}</td>
                    <td className="py-2 pr-3">{e.snowflakes_found}/3</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
