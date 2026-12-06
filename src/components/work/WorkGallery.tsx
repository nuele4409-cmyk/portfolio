"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { workFilters, type Project, type ProjectCategory } from "@/data/portfolio";
import { SPRING, EASE } from "@/lib/motion";
import { cn, pad } from "@/lib/utils";
import { ProjectStage } from "@/components/mockups/ProjectVisual";
import { StatusChip } from "@/components/ui/StatusChip";

type Filter = "all" | ProjectCategory;

export function WorkGallery({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const list = projects.filter((p) => filter === "all" || p.category === filter);
  const count = (id: Filter) => (id === "all" ? projects.length : projects.filter((p) => p.category === id).length);

  return (
    <LayoutGroup>
      <div role="group" aria-label="Filter projects" className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <div className="flex gap-1 rounded-[16px] border-[1.5px] border-accent/25 bg-paper-card p-1">
          {workFilters.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "relative whitespace-nowrap rounded-[12px] px-4 py-2.5 text-[15px] font-bold transition-colors",
                  active ? "text-gold" : "text-ink-graphite hover:text-ink",
                )}
              >
                {active && <motion.span layoutId="filter-pill" transition={SPRING} className="absolute inset-0 rounded-[12px] bg-accent" aria-hidden />}
                <span className="relative">
                  {f.label} <span className={cn("font-mono text-[11px]", active ? "text-gold/70" : "text-ink-muted")}>{pad(count(f.id))}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <motion.ul layout className="mt-10 grid gap-6 md:grid-cols-2" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p) => (
            <motion.li
              key={p.slug}
              layout
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
              transition={{ layout: SPRING, duration: 0.45, ease: EASE }}
            >
              <Link href={`/work/${p.slug}`} className="group block rounded-[24px] focus-visible:outline-offset-4">
                <article className="index-card overflow-hidden p-3 transition-[transform,box-shadow] duration-300 ease-editorial group-hover:-translate-y-1 group-hover:shadow-lift">
                  <ProjectStage project={p} className="h-[340px] sm:h-[420px]" />
                  <div className="flex items-start justify-between gap-4 px-3 pb-3 pt-5">
                    <div>
                      <p className="label-mono">
                        <span className="text-accent">{pad(projects.indexOf(p) + 1)}</span> · {p.categoryLabel} · {p.year}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                        <h2 className="text-[30px] font-semibold">{p.title}</h2>
                        <StatusChip status={p.status} />
                      </div>
                      <p className="mt-1.5 max-w-md text-[16px] font-medium leading-relaxed text-ink-graphite">{p.summary}</p>
                    </div>
                    <span className="mt-1 grid size-11 shrink-0 place-items-center rounded-full border border-rule bg-paper transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-gold">
                      <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:rotate-45" strokeWidth={1.75} />
                    </span>
                  </div>
                </article>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </LayoutGroup>
  );
}
