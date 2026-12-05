import { Check } from "lucide-react";
import { services, servicesSection, site } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative py-24 sm:py-32">
      <div className="container">
        <SectionHeader id="services-title" index="03" eyebrow={servicesSection.eyebrow} headline={servicesSection.headline} sub={servicesSection.sub} />

        <ol className="mt-14 grid gap-5 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal as="li" key={s.name} delay={i * 0.07} className="h-full">
              <article
                className={cn(
                  "relative flex h-full flex-col rounded-[22px] border p-7 transition-[transform,box-shadow] duration-300 ease-editorial hover:-translate-y-1 hover:shadow-lift sm:p-8",
                  s.featured ? "border-ink bg-paper-card shadow-lift" : "border-rule bg-paper-card/80 shadow-paper",
                )}
                aria-labelledby={`svc-${s.index}`}
              >
                {s.badge && (
                  <span className="absolute -top-3.5 left-7 rotate-[-1.5deg] bg-highlighter px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink shadow-[0_1px_0_rgba(0,0,0,0.06)]">
                    {s.badge}
                  </span>
                )}
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-sm text-accent">{s.index}</span>
                  <span className="label-mono">{s.timeline}</span>
                </div>
                <h3 id={`svc-${s.index}`} className="mt-6 text-2xl font-semibold tracking-tight">
                  {s.name}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-graphite">{s.summary}</p>

                <p className="mt-7 flex flex-wrap items-baseline gap-x-2 gap-y-1 border-y border-dashed border-rule-strong py-5">
                  <span className="whitespace-nowrap font-display text-[34px] font-semibold leading-none tracking-[-0.03em]">{s.price}</span>
                  <span className="whitespace-nowrap text-sm text-ink-muted">/ {s.cadence}</span>
                </p>

                <ul className="mt-6 flex flex-col gap-3 text-[15px]">
                  {s.deliverables.map((d) => (
                    <li key={d} className="flex gap-3 text-ink-graphite">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={2} />
                      {d}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-9">
                  <ButtonLink href={site.calendarUrl} variant={s.featured ? "primary" : "secondary"} className="w-full">
                    {s.cta}
                  </ButtonLink>
                </div>
              </article>
            </Reveal>
          ))}
        </ol>

        <Reveal className="mt-8">
          <div className="ruled-page relative flex flex-col gap-6 overflow-hidden rounded-[22px] border border-rule p-7 sm:p-8 md:flex-row md:items-center md:justify-between">
            <span aria-hidden className="absolute inset-y-0 left-5 w-px bg-margin sm:left-7" />
            <p className="max-w-2xl pl-5 font-display text-xl font-medium leading-snug tracking-tight sm:pl-6 sm:text-2xl">
              {servicesSection.helper.text}
            </p>
            <ButtonLink href={site.calendarUrl} variant="accent" size="lg" className="ml-5 shrink-0 sm:ml-6 md:ml-0">
              {servicesSection.helper.cta}
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
