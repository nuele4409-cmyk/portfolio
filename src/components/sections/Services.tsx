import { designAddon, services, servicesSection } from "@/data/portfolio";
import { Tape } from "@/components/ui/Tape";
import { getContact, getPricing } from "@/lib/content";
import { dollars, naira } from "@/lib/contact";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { BookCallButton, hasBooking } from "@/components/ui/BookCallButton";
import { cn } from "@/lib/utils";
import { Squiggle } from "@/components/ui/Squiggle";
import { RubberStamp } from "@/components/ui/RubberStamp";
import { BOOKING_URL } from "@/config/site";
import { ProjectEstimator } from "./ProjectEstimator";

/** Each offer is a different cloth-bound notebook: fountain-pen blue, ink-slate, moss, conker brown. */
const CLOTH = [
  { bg: "#1F3A8A", tilt: "lg:-rotate-[0.6deg]" },
  { bg: "#39414F", tilt: "lg:rotate-[0.4deg]" },
  { bg: "#434A34", tilt: "lg:-rotate-[0.3deg]" },
  { bg: "#4A3A30", tilt: "lg:rotate-[0.5deg]" },
];

/** A quick pen tick, not an icon-font checkmark */
function HandTick({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 16" fill="none" className={className}>
      <path d="M2 9.5c1.6.6 3 2.2 4.3 4.3C9 8.4 12.8 4.4 18 2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export async function Services() {
  const [{ email, whatsapp }, pricing] = await Promise.all([getContact(), getPricing()]);
  const priced = Object.values(pricing).some(Boolean);
  return (
    <section id="services" aria-labelledby="services-title" className="relative py-12 sm:py-16">
      <div className="container">
        <SectionHeader underline id="services-title" index="03" eyebrow={servicesSection.eyebrow} headline={servicesSection.headline} sub={priced ? servicesSection.subPriced : servicesSection.sub} />
        {hasBooking && (
          <Reveal delay={0.16} className="mt-8">
            <BookCallButton sketched note="right" />
          </Reveal>
        )}

        <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:gap-7">
          {services.map((s, i) => {
            const cloth = CLOTH[i % CLOTH.length];
            const price = pricing[s.index];
            // the big figure: dollars first; naira only when that's the one price set
            const headline = price ? (price.usd ? dollars(price.usd) : naira(price.ngn!)) : null;
            return (
              <Reveal as="li" key={s.name} delay={(i % 2) * 0.08} className="h-full">
                <article
                  className={cn(
                    "cloth flex h-full flex-col rounded-[22px] p-8 shadow-[0_22px_40px_-22px_rgba(27,35,51,0.65),0_2px_0_rgba(27,35,51,0.15)] transition-transform duration-500 ease-editorial hover:-translate-y-1.5 sm:p-9",
                    cloth.tilt,
                  )}
                  style={{ backgroundColor: cloth.bg }}
                  aria-labelledby={`svc-${s.index}`}
                >
                  {s.badge && <RubberStamp text={s.badge} className="absolute -top-10 right-1 z-10 size-[112px] -rotate-[8deg] sm:right-2 lg:-right-5" />}

                  <div className="flex items-baseline justify-between gap-4">
                    <span className="relative font-display text-[30px] font-semibold leading-none text-[#FBFAF6]">
                      {s.index}
                      <Squiggle className="absolute -bottom-2 -left-1 h-2.5 w-[140%]" />
                    </span>
                    {!s.badge && (
                      <span className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#F1F4FA]/75">{price ? "Starting price" : "Custom quote"}</span>
                    )}
                  </div>

                  <h3 id={`svc-${s.index}`} className="mt-8 text-[30px] font-semibold leading-[1.08] text-[#FBFAF6] sm:text-[32px]">
                    {s.name}
                  </h3>
                  <p className="mt-4 text-[16px] font-medium leading-relaxed text-[#F1F4FA]/85">{s.summary}</p>

                  <span aria-hidden className="mt-7 block h-px w-24 bg-[#F1F4FA]/30" />

                  {price ? (
                    <p className="mt-7">
                      <span className="block text-[14px] font-bold text-[#F1F4FA]/80">From</span>
                      <span className="mt-1 block font-display text-[40px] font-semibold leading-none text-gold">
                        {headline}
                        {s.unit && <span className="ml-2 font-sans text-[16px] font-bold text-[#F1F4FA]/80">{s.unit}</span>}
                      </span>
                      <span className="mt-2.5 block text-[14px] font-bold leading-relaxed text-[#F1F4FA]/80">
                        {price.ngn && price.usd && (
                          <>
                            From {naira(price.ngn)}{s.unit && ` ${s.unit}`} for clients in Nigeria
                            <br />
                          </>
                        )}
                        {s.timeline && `${s.cadence}: ${s.timeline}`}
                      </span>
                    </p>
                  ) : s.timeline ? (
                    <p className="mt-7">
                      {/* no price set: the timeline takes the big line instead */}
                      <span className="block font-display text-[40px] font-semibold leading-none text-gold">{s.timeline}</span>
                      <span className="mt-2.5 block text-[14px] font-bold text-[#F1F4FA]/80">{s.cadence}</span>
                    </p>
                  ) : null}

                  <ul className="mt-8 flex flex-col gap-3.5 text-[16px] font-medium">
                    {s.deliverables.map((d) => (
                      <li key={d} className="flex gap-3 text-[#FBFAF6]">
                        <HandTick className="mt-1 h-4 w-5 shrink-0 text-gold" />
                        {d}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-10">
                    <ButtonLink href={`#plan-${s.index}`} variant={s.featured ? "gold" : "light"} className="w-full" sketched={s.featured ? "light" : false}>
                      {s.cta}
                    </ButtonLink>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ol>

        {/* graphic & brand design: an add-on, not a fifth offer */}
        <Reveal className="mt-10">
          <a
            href="#plan-addon"
            className="group relative flex flex-col gap-2 rounded-[14px] border-[1.5px] border-dashed border-ink/30 bg-[#FFF6C9] px-6 py-5 shadow-[0_10px_18px_-14px_rgba(27,35,51,0.6)] transition-colors hover:border-accent sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-8 lg:-rotate-[0.3deg]"
          >
            <Tape className="-top-3 left-8 h-6 w-20 -rotate-[4deg]" />
            <span>
              <span className="block text-[12px] font-bold uppercase tracking-[0.18em] text-crimson">{designAddon.name} · add-on</span>
              <span className="mt-1 block font-display text-[19px] font-semibold leading-snug text-ink sm:text-[20px]">
                {designAddon.line} <span aria-hidden className="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
              </span>
            </span>
            <span className="shrink-0 text-[15px] font-bold text-ink-graphite">
              From {dollars(designAddon.usd)} / {naira(designAddon.ngn)} {designAddon.unit}
            </span>
          </a>
        </Reveal>

        <Reveal className="mt-10">
          <ProjectEstimator
            addon={{ name: designAddon.name, label: designAddon.estimatorLabel, hint: designAddon.estimatorHint, usd: designAddon.usd, ngn: designAddon.ngn, unit: designAddon.unit }}
            copy={servicesSection.estimator}
            whatsapp={whatsapp}
            email={email}
            bookingUrl={BOOKING_URL.trim()}
            options={services.map((s) => ({
              index: s.index,
              name: s.name,
              usd: pricing[s.index]?.usd ?? null,
              ngn: pricing[s.index]?.ngn ?? null,
              unit: s.unit,
              timeline: s.timeline,
              cadence: s.cadence,
            }))}
          />
        </Reveal>
      </div>
    </section>
  );
}
