import Link from "next/link";
import type { Project } from "@/data/portfolio";
import { pad, cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { StoreBadge } from "@/components/ui/StoreBadge";
import { Annotation } from "@/components/ui/Annotation";
import { ScribbleUnderline } from "@/components/ui/HighlightSwipe";
import { ProjectStage } from "@/components/mockups/ProjectVisual";

/** Open-notebook spec sheet: copy on one page, visual on the other. */
export function ProjectSpread({ project: p, index }: { project: Project; index: number }) {
  const flip = index % 2 === 1;
  return (
    <Reveal as="article" aria-labelledby={`p-${p.slug}`} className="index-card group relative overflow-hidden">
      {/* center gutter like an open notebook */}
      <span aria-hidden className={cn("absolute inset-y-0 hidden w-px bg-rule lg:block", flip ? "left-[56%]" : "left-[44%]")} />
      <div className={cn("grid lg:grid-cols-[44%_56%]", flip && "lg:grid-cols-[56%_44%]")}>
        <div className={cn("flex flex-col p-6 sm:p-10 lg:p-12", flip && "lg:order-2")}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-sm font-medium text-accent">{pad(index + 1)}</span>
            <span className="h-px w-6 bg-rule-strong" aria-hidden />
            <span className="rounded-full border border-rule bg-paper px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-graphite">
              {p.categoryLabel}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">{p.year}</span>
          </div>

          <h3 id={`p-${p.slug}`} className="mt-7 text-display-lg font-semibold">
            <Link href={`/work/${p.slug}`} className="relative inline-block">
              {p.title}
              <ScribbleUnderline className="absolute -bottom-2 left-0 h-3 w-[80%] text-[#F5D547]" />
            </Link>
          </h3>

          <p className="mt-6 max-w-md text-[17px] leading-[1.65] text-ink-graphite">{p.summary}</p>

          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Key results">
            {p.metrics.map((m) => (
              <li key={m} className="rounded-full bg-accent-soft/70 px-3 py-1.5 font-mono text-xs font-medium text-accent-ink">
                {m}
              </li>
            ))}
          </ul>

          <dl className="mt-8 border-t border-dashed border-rule-strong pt-5">
            <dt className="label-mono">My role</dt>
            <dd className="mt-1.5 font-display text-lg font-semibold tracking-tight">{p.role}</dd>
          </dl>

          <div className="mt-auto pt-8">
            <ButtonLink href={`/work/${p.slug}`} size="md">
              View case study
            </ButtonLink>
            {p.platforms.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <span className="label-mono mr-1">Available on</span>
                {p.platforms.map((pl) => (
                  <StoreBadge key={pl.label} platform={pl} />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={cn("relative order-first p-3 sm:p-4 lg:order-none lg:p-5", flip && "lg:order-1")}>
          <ProjectStage project={p} className={cn(p.visual.kind === "phone" ? "h-[440px] sm:h-[520px]" : "h-[300px] sm:h-[460px]", "lg:h-full lg:min-h-[600px]")} />
          {p.annotation && (
            <Annotation text={p.annotation} arrow="down-left" className="absolute right-8 top-10 hidden sm:flex lg:right-12" color="accent" />
          )}
        </div>
      </div>
    </Reveal>
  );
}
