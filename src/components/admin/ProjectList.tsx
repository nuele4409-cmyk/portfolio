"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Star } from "lucide-react";
import { projects as starter, type Project } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import { useAdmin } from "./AdminShell";
import { publishChanges } from "./data";
import { Btn, IconBtn, Toggle } from "./ui";

type Row = { id: string; slug: string; position: number; published: boolean; updated_at: string; data: Project };

/** The demo projects the site launched with; the swap below removes them. */
const SAMPLE_SLUGS = ["tally", "halcyon", "granite", "orbit", "fieldwork-journal", "northwind-ops"];
const HOME_LIMIT = 4;
/** Built-in projects the owner chose "Skip" for (or deleted after adding), so they aren't offered again. */
const SKIPPED_KEY = "je-skipped-projects";
const readSkipped = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(SKIPPED_KEY) ?? "[]");
  } catch {
    return [];
  }
};

export function ProjectList() {
  const { sb } = useAdmin();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [skipped, setSkipped] = useState<string[]>([]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage only exists in the browser
  useEffect(() => setSkipped(readSkipped()), []);
  const skip = (slugs: string[]) => {
    const next = [...new Set([...readSkipped(), ...slugs])];
    localStorage.setItem(SKIPPED_KEY, JSON.stringify(next));
    setSkipped(next);
  };

  const load = useCallback(async () => {
    const { data, error } = await sb.from("projects").select("id,slug,position,published,updated_at,data").order("position").order("created_at");
    if (error) setError(error.message);
    else setRows(data as Row[]);
  }, [sb]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount; state is set when the request returns
    load();
  }, [load]);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      await publishChanges();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const move = (i: number, d: number) =>
    run(async () => {
      const list = [...(rows ?? [])];
      const [x] = list.splice(i, 1);
      list.splice(i + d, 0, x);
      // renumber everything so the order is always clean
      const results = await Promise.all(list.map((r, k) => (r.position === k ? null : sb.from("projects").update({ position: k }).eq("id", r.id))));
      const failed = results.find((r) => r?.error);
      if (failed?.error) throw failed.error;
    });

  const setPublished = (r: Row, published: boolean) =>
    run(async () => {
      const { error } = await sb.from("projects").update({ published }).eq("id", r.id);
      if (error) throw error;
    });

  const setFeatured = (r: Row) =>
    run(async () => {
      const { error } = await sb.from("projects").update({ data: { ...r.data, featured: !r.data.featured } }).eq("id", r.id);
      if (error) throw error;
    });

  const importStarter = () =>
    run(async () => {
      const { error } = await sb.from("projects").insert(starter.map((p, i) => ({ slug: p.slug, position: i, published: true, data: p })));
      if (error) throw error;
    });

  /** Same as supabase/updates/2026-12-real-projects.sql, for when there's no computer to hand. */
  const swapInReal = () => {
    if (!window.confirm(`This removes the sample projects and adds your ${starter.length} real ones. Projects you added yourself are kept. Continue?`)) return;
    return run(async () => {
      const current = rows ?? [];
      const del = await sb.from("projects").delete().in("slug", SAMPLE_SLUGS);
      if (del.error) throw del.error;
      const have = new Set(current.map((r) => r.slug));
      const missing = starter.filter((p) => !have.has(p.slug));
      if (missing.length) {
        const ins = await sb.from("projects").insert(missing.map((p) => ({ slug: p.slug, position: starter.indexOf(p), published: true, data: p })));
        if (ins.error) throw ins.error;
      }
      // put the real projects first, in order, with the right ones on the home page; keep anything else after them
      const kept = current.filter((r) => !SAMPLE_SLUGS.includes(r.slug));
      const updates = [
        ...starter.flatMap((p, i) => {
          const r = kept.find((x) => x.slug === p.slug);
          return r ? [sb.from("projects").update({ position: i, data: { ...r.data, featured: p.featured } }).eq("id", r.id)] : [];
        }),
        ...kept.filter((r) => !starter.some((p) => p.slug === r.slug)).map((r, k) => sb.from("projects").update({ position: starter.length + k }).eq("id", r.id)),
      ];
      const failed = (await Promise.all(updates)).find((u) => u.error);
      if (failed?.error) throw failed.error;
    });
  };
  const needsSwap = Boolean(rows?.length) && rows!.some((r) => SAMPLE_SLUGS.includes(r.slug));

  /** Built-in projects added to the site's content after the database was filled. */
  const fresh = needsSwap || !rows?.length ? [] : starter.filter((p) => !rows.some((r) => r.slug === p.slug) && !skipped.includes(p.slug));
  const addFresh = () =>
    run(async () => {
      const end = Math.max(-1, ...(rows ?? []).map((r) => r.position)) + 1;
      const { error } = await sb.from("projects").insert(fresh.map((p, k) => ({ slug: p.slug, position: end + k, published: true, data: p })));
      if (error) throw error;
      skip(fresh.map((p) => p.slug)); // if one is deleted later, don't offer it back
    });

  const featuredCount = rows?.filter((r) => r.published && r.data.featured).length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-hand text-[24px] font-semibold text-crimson">Filed and indexed</p>
          <h1 className="font-display text-[34px] font-semibold leading-tight">Projects</h1>
          <p className="mt-1 max-w-xl text-[14px] font-medium text-ink-muted">
            The order here is the order on the site. Starred projects (up to {HOME_LIMIT}) appear on the home page; the rest live on /work.
          </p>
        </div>
        <Link href="/admin/projects/new" className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-[15px] font-bold text-paper-card shadow-[0_2px_0_#14275E] hover:bg-accent-ink">
          <Plus className="size-4" aria-hidden /> New project
        </Link>
      </div>

      {error && <p className="rounded-xl border border-crimson/30 bg-white p-4 font-bold text-crimson">{error}</p>}
      {needsSwap && (
        <div className="rounded-[20px] border-[1.5px] border-gold bg-paper-tint p-5">
          <p className="font-display text-[20px] font-semibold">Your real projects are ready</p>
          <p className="mt-1 max-w-xl text-[14px] font-medium text-ink-muted">
            One tap removes the sample projects and adds {starter.map((p) => p.title).join(", ")}, in that order. Anything you added yourself stays.
          </p>
          <Btn className="mt-4" busy={busy} onClick={swapInReal}>
            Swap in my real projects
          </Btn>
        </div>
      )}
      {fresh.length > 0 && (
        <div className="rounded-[20px] border-[1.5px] border-gold bg-paper-tint p-5">
          <p className="font-display text-[20px] font-semibold">
            {fresh.length === 1 ? "A new project is ready" : `${fresh.length} new projects are ready`}
          </p>
          <p className="mt-1 max-w-xl text-[14px] font-medium text-ink-muted">
            {fresh.map((p) => p.title).join(", ")}. One tap adds {fresh.length === 1 ? "it" : "them"} to the end of your list, shown on /work (not starred for the home page). You can edit, reorder or hide {fresh.length === 1 ? "it" : "them"} after.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Btn busy={busy} onClick={addFresh}>
              Add {fresh.length === 1 ? "it" : "them"}
            </Btn>
            <button type="button" className="h-11 rounded-full px-4 text-[15px] font-bold text-ink-muted hover:text-ink" onClick={() => skip(fresh.map((p) => p.slug))}>
              Skip
            </button>
          </div>
        </div>
      )}
      {featuredCount > HOME_LIMIT && (
        <p className="rounded-xl border border-gold bg-paper-tint p-3 text-[14px] font-bold text-ink">
          {featuredCount} projects are starred: only the first {HOME_LIMIT} show on the home page.
        </p>
      )}

      {rows && rows.length === 0 && (
        <div className="rounded-[20px] border border-dashed border-rule-strong bg-paper-card p-8 text-center">
          <p className="font-hand text-[26px] text-ink-muted">No projects in the database yet.</p>
          <Btn className="mt-4" busy={busy} onClick={importStarter}>
            Import the {starter.length} current projects
          </Btn>
        </div>
      )}

      <ol className="space-y-3">
        {rows?.map((r, i) => (
          <li key={r.id} className={cn("flex flex-wrap items-center gap-4 rounded-[18px] border border-rule bg-paper-card p-4 shadow-paper", !r.published && "opacity-70")}>
            <span className="w-8 font-display text-[22px] font-semibold text-crimson">{String(i + 1).padStart(2, "0")}</span>
            <div className="min-w-[180px] flex-1">
              <p className="font-display text-[20px] font-semibold leading-tight">{r.data.title || r.slug}</p>
              <p className="text-[13px] font-semibold text-ink-muted">
                {r.data.categoryLabel} · {r.data.year} · /work/{r.slug}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFeatured(r)}
              disabled={busy}
              className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-bold transition", r.data.featured ? "border-gold bg-gold/25 text-ink" : "border-rule-strong text-ink-muted hover:bg-paper-tint")}
              aria-pressed={r.data.featured}
            >
              <Star className={cn("size-4", r.data.featured && "fill-gold text-[#D6A90F]")} aria-hidden />
              {r.data.featured ? "On home page" : "Star for home"}
            </button>
            <Toggle label={r.published ? "Live" : "Hidden"} checked={r.published} onChange={(v) => setPublished(r, v)} />
            <div className="flex items-center gap-1">
              <IconBtn label="Move up" disabled={i === 0 || busy} onClick={() => move(i, -1)}>
                <ArrowUp className="size-4" />
              </IconBtn>
              <IconBtn label="Move down" disabled={i === rows.length - 1 || busy} onClick={() => move(i, 1)}>
                <ArrowDown className="size-4" />
              </IconBtn>
              {r.published && (
                <a href={`/work/${r.slug}`} target="_blank" rel="noreferrer" className="grid size-8 place-items-center rounded-lg text-ink-muted hover:bg-paper-tint hover:text-ink" title="View on site" aria-label="View on site">
                  <ExternalLink className="size-4" />
                </a>
              )}
              <Link href={`/admin/projects/${r.id}`} className="ml-1 inline-flex h-9 items-center gap-1.5 rounded-full border border-rule-strong bg-white px-3.5 text-[13px] font-bold text-ink hover:bg-paper-tint">
                <Pencil className="size-3.5" aria-hidden /> Edit
              </Link>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
