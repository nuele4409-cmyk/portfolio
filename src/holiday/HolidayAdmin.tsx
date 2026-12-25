"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminShell";
import { Btn, Card } from "@/components/admin/ui";
import { DEADLINE_LABEL, DRAW_LABEL, DROP_NAME } from "./config";

type Entry = { serial_number: string; name: string; email: string; app_title: string; app_idea: string; preferred_track: string; snowflakes_found: number; has_wildcard_boost: boolean; created_at: string };
const COLS: (keyof Entry)[] = ["serial_number", "name", "email", "app_title", "app_idea", "preferred_track", "snowflakes_found", "has_wildcard_boost", "created_at"];
const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

/** /admin/holiday: the entries for the live draw (CSV), and how the drop is doing. */
export function HolidayAdmin() {
  const { sb } = useAdmin();
  const [data, setData] = useState<{ entries: Entry[]; events: Record<string, number> } | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const { data: d, error: e } = await sb.rpc("holiday_admin");
    if (e) setError(/holiday_admin/.test(e.message) ? "The Holiday Drop tables aren’t in the database yet: run supabase/updates/2026-12-holiday-drop.sql in Supabase → SQL Editor." : e.message);
    else setData(d as { entries: Entry[]; events: Record<string, number> });
  }, [sb]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => void load(), [load]);

  const csv = () => {
    if (!data) return;
    const text = [COLS.join(","), ...data.entries.map((e) => COLS.map((c) => cell(e[c])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    a.download = `holiday-drop-entries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const by = (t: string) => data?.entries.filter((e) => e.preferred_track === t).length ?? 0;
  return (
    <div className="space-y-6">
      <Card title={DROP_NAME} desc={`Entries close ${DEADLINE_LABEL}. Live draw ${DRAW_LABEL}.`} aside={<Btn onClick={csv} disabled={!data?.entries.length}>Download CSV</Btn>}>
        {error ? (
          <p className="text-[15px] font-semibold text-crimson">{error}</p>
        ) : !data ? (
          <p className="text-ink-muted">Loading…</p>
        ) : (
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
        )}
      </Card>
      {data && data.entries.length > 0 && (
        <Card title="Entries" desc="Newest last. The CSV has every column.">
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
