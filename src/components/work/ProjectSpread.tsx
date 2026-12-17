import Link from "next/link";
import type { Project } from "@/data/portfolio";
import { pad, cn } from "@/lib/utils";
import { Reveal, WriteOn } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { StoreBadge, StoreBadges, projectLinks } from "@/components/ui/StoreBadge";
import { Annotation } from "@/components/ui/Annotation";
import { ProjectStage } from "@/components/mockups/ProjectVisual";

/**
 * A project as an entry in the field notebook: a kraft sheet with a gold index tab on its top
 * edge ("Entry 01"), the status inked on with a rubber stamp, and a ruled record of the role and
 * the results. The device breaks out over the sheet's top edge on the other side.
 * `note` shows the project's handwritten margin note (one per section, so only the first gets it).
 */
export function ProjectSpread({ project: p, index, note = false }: { project: Project; index: number; note?: boolean }) {
  const flip = index % 2 === 1;
  const isPhone = p.visual.kind === "phone";
  return (
    <article aria-labelledby={`p-${p.slug}`} className={cn("group relative", isPhone && "lg:mt-14")}>
      <div className="kraft relative rounded-[28px] shadow-paper">
        {/* the divider tab, over the copy side */}
        <span
          aria-hidden
          className={cn(
            "absolute -top-[30px] z-[1] flex h-[31px] items-center rounded-t-[10px] bg-gold px-4 font-display text-[13px] font-bold uppercase tracking-[0.16em] text-accent-ink shadow-[inset_0_-2px_0_rgba(20,39,94,0.12)]",
            flip ? "right-8 sm:right-12 lg:right-14" : "left-8 sm:left-12 lg:left-14",
          )}
        >
          Entry {pad(index + 1)}
        </span>

        <div
          className={cn(
            "grid items-center",
            // browser screenshots need the room to be readable; phones split evenly
            isPhone ? "lg:grid-cols-2" : flip ? "lg:grid-cols-[1.15fr_0.85fr]" : "lg:grid-cols-[0.85fr_1.15fr]",
            flip && "lg:[&>*:first-child]:order-2",
          )}
        >
          <div className="relative flex flex-col p-7 pt-9 sm:p-12 lg:p-14">
            <Reveal>
              <p className="label-mono border-b border-dashed border-ink/20 pb-3">
                {p.categoryLabel} <span className="text-ink-pencil">·</span> {p.year}
              </p>
              <h3 id={`p-${p.slug}`} className="mt-6 text-[clamp(2.75rem,5.5vw,4.5rem)] font-semibold leading-[0.95]">
                <Link href={`/work/${p.slug}`} className="relative inline-block">
                  <WriteOn>{p.title}</WriteOn>
                </Link>
              </h3>
              {p.status && (
                <p className="mt-5">
                  <span className="sr-only">Status: </span>
                  <span className="stamp-ink inline-block -rotate-[3deg] rounded-[5px] border-[3px] border-double border-crimson px-3 py-1 font-display text-[14px] font-bold uppercase leading-tight tracking-[0.1em] text-crimson">
                    {p.status}
                  </span>
                </p>
              )}
            </Reveal>

            <Reveal delay={0.08}>
              <p className="mt-6 max-w-md text-[17px] font-medium leading-[1.75] text-ink-graphite">{p.summary}</p>

              {/* the ruled record: what I did, and what it achieved */}
              <dl className="mt-7 grid max-w-md grid-cols-[auto_1fr] gap-x-6 border-t border-dashed border-ink/20 text-[16px]">
                <dt className="label-mono border-b border-dashed border-ink/20 py-3 text-crimson">My role</dt>
                <dd className="border-b border-dashed border-ink/20 py-3 font-bold text-accent">{p.role}</dd>
                {p.metrics.length > 0 && (
                  <>
                    <dt className="label-mono border-b border-dashed border-ink/20 py-3 text-crimson">Results</dt>
                    <dd className="border-b border-dashed border-ink/20 py-3 font-bold text-ink">
                      <ul aria-label="Key results">
                        {p.metrics.map((m) => (
                          <li key={m}>{m}</li>
                        ))}
                      </ul>
                    </dd>
                  </>
                )}
              </dl>
            </Reveal>

            <Reveal delay={0.16} className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href={`/work/${p.slug}`} size="lg" icon="none" sketched>
                View case study
              </ButtonLink>
              {projectLinks(p) && (
                <>
                  <StoreBadges appStoreUrl={p.appStoreUrl} playStoreUrl={p.playStoreUrl} project={p.title} />
                  {p.platforms.map((pl) => (
                    <StoreBadge key={pl.label} platform={pl} project={p.title} />
                  ))}
                </>
              )}
            </Reveal>
          </div>

          <div
            className={cn(
              "relative order-first lg:order-none",
              isPhone ? "h-[460px] sm:h-[560px] lg:h-full" : cn("px-5 pt-10 sm:px-10 lg:py-12", flip ? "lg:pl-12 lg:pr-0" : "lg:pl-0 lg:pr-12"),
            )}
          >
            <ProjectStage
              project={p}
              bare
              className={cn(isPhone ? "absolute inset-x-0 -top-10 bottom-0 lg:-top-24 lg:bottom-6" : "h-full")}
            />
            {note && p.annotation && (
              <Annotation text={p.annotation} arrow="down-right" color="crimson" className="absolute left-4 top-0 hidden sm:flex lg:-top-20 lg:left-0" />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
