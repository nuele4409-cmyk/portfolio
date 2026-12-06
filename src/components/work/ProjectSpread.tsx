import Link from "next/link";
import type { Project } from "@/data/portfolio";
import { pad, cn } from "@/lib/utils";
import { Reveal, WriteOn } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { StoreBadge, StoreBadges, projectLinks } from "@/components/ui/StoreBadge";
import { StatusChip } from "@/components/ui/StatusChip";
import { Annotation } from "@/components/ui/Annotation";
import { ScribbleUnderline } from "@/components/ui/HighlightSwipe";
import { Squiggle } from "@/components/ui/Squiggle";
import { ProjectStage } from "@/components/mockups/ProjectVisual";

/** A kraft-paper project sheet; the devices break out over its top edge. */
export function ProjectSpread({ project: p, index }: { project: Project; index: number }) {
  const flip = index % 2 === 1;
  const isPhone = p.visual.kind === "phone";
  return (
    <Reveal as="article" aria-labelledby={`p-${p.slug}`} className={cn("group relative", isPhone && "lg:mt-24")}>
      <div className="kraft relative rounded-[28px] shadow-paper">
        <div className={cn("grid items-center lg:grid-cols-2", flip && "lg:[&>*:first-child]:order-2")}>
          <div className="relative flex flex-col p-7 sm:p-12 lg:p-14">
            <span className="relative w-fit font-display text-3xl font-semibold text-crimson">
              {pad(index + 1)}
              <Squiggle className="absolute -bottom-1.5 -left-1 h-2.5 w-[130%]" />
            </span>

            <h3 id={`p-${p.slug}`} className="mt-8 text-[clamp(3rem,6vw,4.75rem)] font-semibold leading-[0.95]">
              <Link href={`/work/${p.slug}`} className="relative inline-block">
                <WriteOn delay={0.3}>{p.title}</WriteOn>
                <ScribbleUnderline delay={1.8} className="absolute -bottom-3 left-0 h-3.5 w-[90%] text-gold" />
              </Link>
            </h3>
            <p className="mt-6 font-display text-2xl font-medium text-ink sm:text-[28px]">{p.categoryLabel}</p>
            <StatusChip status={p.status} className="mt-4" />

            <p className="mt-5 max-w-md text-[17px] font-medium leading-[1.75] text-ink-graphite">{p.summary}</p>

            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2" aria-label="Key results">
              {p.metrics.map((m) => (
                <li key={m} className="highlight-mark text-[16px] font-bold text-ink">
                  {m}
                </li>
              ))}
            </ul>

            <dl className="mt-8">
              <dt className="font-display text-lg font-semibold uppercase tracking-[0.04em] text-crimson">My role</dt>
              <dd className="mt-1 text-[18px] font-bold text-accent">{p.role}</dd>
            </dl>

            <div className="mt-9">
              <ButtonLink href={`/work/${p.slug}`} size="lg" icon="none" sketched>
                View case study
              </ButtonLink>
            </div>
            {projectLinks(p) && (
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <span className="mr-1 text-[15px] font-bold text-accent">Available on</span>
                <StoreBadges appStoreUrl={p.appStoreUrl} playStoreUrl={p.playStoreUrl} project={p.title} />
                {p.platforms.map((pl) => (
                  <StoreBadge key={pl.label} platform={pl} project={p.title} />
                ))}
              </div>
            )}
          </div>

          <div className={cn("relative order-first lg:order-none", isPhone ? "h-[460px] sm:h-[560px] lg:h-full" : "px-5 pt-8 sm:px-10 lg:p-10 lg:pl-0")}>
            <ProjectStage
              project={p}
              bare
              className={cn(isPhone ? "absolute inset-x-0 -top-10 bottom-0 lg:-top-32 lg:bottom-6" : "h-full")}
            />
            {p.annotation && (
              <Annotation text={p.annotation} arrow="down-right" color="crimson" delay={2.8} className="absolute left-4 top-0 hidden sm:flex lg:-top-20 lg:left-0" />
            )}
          </div>
        </div>
      </div>
    </Reveal>
  );
}
