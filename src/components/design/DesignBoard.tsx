"use client";

import { useState } from "react";
import { LayoutGroup, motion } from "framer-motion";
import { designKinds, type DesignKind, type DesignPiece } from "@/data/portfolio";
import { SPRING, VIEWPORT } from "@/lib/motion";
import { cn, pad } from "@/lib/utils";
import { DesignPrint, seeded } from "./DesignPrint";
import { DesignViewer } from "./DesignViewer";

type Filter = "all" | DesignKind;

/**
 * The scrapbook: prints taped in columns, each pinned on with a little spring as it scrolls in.
 * With `filters`, a row of type filters sits above (only the types that have work in them).
 */
/** Home page grid, sized to the count homeDesign returns (6, 4, 3, 2 or 1), so no slot is left empty. */
const GRID: Record<number, string> = {
  6: "grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
  3: "grid-cols-1 sm:grid-cols-3",
  2: "grid-cols-2",
  1: "mx-auto max-w-sm grid-cols-1",
};

export function DesignBoard({ pieces, filters = false, grid = false }: { pieces: DesignPiece[]; filters?: boolean; grid?: boolean }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<number | null>(null);
  const kinds = designKinds.filter((k) => pieces.some((d) => d.kind === k.id));
  const list = pieces.filter((d) => filter === "all" || d.kind === filter);
  const tabs: { id: Filter; label: string; n: number }[] = [
    { id: "all", label: "All design", n: pieces.length },
    ...kinds.map((k) => ({ id: k.id, label: k.label, n: pieces.filter((d) => d.kind === k.id).length })),
  ];

  return (
    <>
      {filters && kinds.length > 1 && (
        <LayoutGroup id="design-filters">
          <div role="group" aria-label="Filter design work" className="no-scrollbar -mx-5 mb-10 flex overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <div className="flex gap-1 rounded-[16px] border-[1.5px] border-accent/25 bg-paper-card p-1">
              {tabs.map((t) => {
                const active = filter === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setFilter(t.id);
                      setOpen(null);
                    }}
                    className={cn("relative whitespace-nowrap rounded-[12px] px-4 py-2.5 text-[15px] font-bold transition-colors", active ? "text-gold" : "text-ink-graphite hover:text-ink")}
                  >
                    {active && <motion.span layoutId="design-filter-pill" transition={SPRING} className="absolute inset-0 rounded-[12px] bg-accent" aria-hidden />}
                    <span className="relative">
                      {t.label} <span className={cn("font-mono text-[11px]", active ? "text-gold/70" : "text-ink-muted")}>{pad(t.n)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </LayoutGroup>
      )}

      {/* keyed by filter so a new set is pinned in fresh instead of shuffling the columns about */}
      <ul key={filter} aria-live="polite" className={grid ? cn("grid items-start gap-x-4 gap-y-6 sm:gap-x-7 sm:gap-y-9", GRID[list.length] ?? GRID[6]) : "columns-2 gap-4 sm:gap-7 lg:columns-3"}>
        {list.map((d, i) => (
          <motion.li
            key={d.id}
            data-reveal=""
            className={grid ? "pt-3" : "mb-6 break-inside-avoid pt-3 sm:mb-9"}
            initial={{ opacity: 0, y: -14, rotate: (seeded(d.id) - 0.5) * 6 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={VIEWPORT}
            transition={{ opacity: { duration: 0.4, delay: (i % 3) * 0.08 }, default: { type: "spring", stiffness: 260, damping: 18, delay: (i % 3) * 0.08 } }}
          >
            <DesignPrint piece={d} onOpen={() => setOpen(i)} sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 50vw" />
          </motion.li>
        ))}
      </ul>

      <DesignViewer pieces={list} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </>
  );
}
