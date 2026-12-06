import { services, servicesSection } from "@/data/portfolio";
import { getContact, getPricing } from "@/lib/content";
import { dollars, mailHref, naira, waHref } from "@/lib/contact";
import { MessageCircle } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { BookCallButton, hasBooking } from "@/components/ui/BookCallButton";
import { cn } from "@/lib/utils";
import { Tape } from "@/components/ui/Tape";
import { Squiggle } from "@/components/ui/Squiggle";

/** Each offer is a different cloth-bound notebook: fountain-pen blue, ink-slate, moss. */
const CLOTH = [
  { bg: "#1F3A8A", tilt: "lg:-rotate-[0.6deg]" },
  { bg: "#39414F", tilt: "lg:rotate-[0.4deg]" },
  { bg: "#434A34", tilt: "lg:-rotate-[0.3deg]" },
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
    <section id="services" aria-labelledby="services-title" className="relative py-24 sm:py-32">
      <div className="container">
        <SectionHeader id="services-title" index="03" eyebrow={servicesSection.eyebrow} headline={servicesSection.headline} sub={priced ? servicesSection.subPriced : servicesSection.sub} />
        {hasBooking && (
          <Reveal delay={0.8} className="mt-8">
            <BookCallButton taped />
          </Reveal>
        )}

        <ol className="mt-16 grid gap-6 lg:grid-cols-3 lg:gap-7">
          {services.map((s, i) => {
            const cloth = CLOTH[i % CLOTH.length];
            const price = pricing[s.index];
            // the big figure: dollars first; naira only when that's the one price set
            const headline = price ? (price.usd ? dollars(price.usd) : naira(price.ngn!)) : null;
            return (
              <Reveal as="li" key={s.name} delay={i * 0.12} className="h-full">
                <article
                  className={cn(
                    "cloth flex h-full flex-col rounded-[22px] p-8 shadow-[0_22px_40px_-22px_rgba(27,35,51,0.65),0_2px_0_rgba(27,35,51,0.15)] transition-transform duration-500 ease-editorial hover:-translate-y-1.5 sm:p-9",
                    cloth.tilt,
                  )}
                  style={{ backgroundColor: cloth.bg }}
                  aria-labelledby={`svc-${s.index}`}
                >
                  {s.badge && (
                    <span className="absolute -top-5 right-6 z-10 rotate-[4deg] bg-[#FFEB8A] px-4 pb-2.5 pt-3 font-hand text-[21px] font-semibold leading-[1.05] text-ink shadow-[0_8px_14px_-8px_rgba(0,0,0,0.55)] sm:right-7">
                      <Tape className="-top-2.5 left-1/2 h-4 w-12 -translate-x-1/2 -rotate-[6deg] opacity-90" />
                      {s.badge.split(" & ").map((line, j, arr) => (
                        <span key={line} className="block">
                          {line}
                          {j < arr.length - 1 && " &"}
                        </span>
                      ))}
                    </span>
                  )}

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
                      <span className="mt-1 block font-display text-[40px] font-semibold leading-none text-gold">{headline}</span>
                      <span className="mt-2.5 block text-[14px] font-bold leading-relaxed text-[#F1F4FA]/80">
                        {price.ngn && price.usd && (
                          <>
                            From {naira(price.ngn)} for clients in Nigeria
                            <br />
                          </>
                        )}
                        {s.cadence}: {s.timeline}
                      </span>
                    </p>
                  ) : (
                    <p className="mt-7">
                      {/* no price set: the timeline takes the big line instead */}
                      <span className="block font-display text-[40px] font-semibold leading-none text-gold">{s.timeline}</span>
                      <span className="mt-2.5 block text-[14px] font-bold text-[#F1F4FA]/80">{s.cadence}</span>
                    </p>
                  )}

                  <ul className="mt-8 flex flex-col gap-3.5 text-[16px] font-medium">
                    {s.deliverables.map((d) => (
                      <li key={d} className="flex gap-3 text-[#FBFAF6]">
                        <HandTick className="mt-1 h-4 w-5 shrink-0 text-gold" />
                        {d}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-10">
                    <ButtonLink href={mailHref(email, s.name)} variant={s.featured ? "gold" : "light"} className="w-full" taped={s.featured}>
                      {s.cta}
                    </ButtonLink>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ol>

        <Reveal className="mt-8">
          <div className="ruled-page relative flex flex-col gap-6 rounded-[22px] border border-rule-strong p-7 sm:p-8 md:flex-row md:items-center md:justify-between">
            <span aria-hidden className="absolute inset-y-0 left-5 w-px bg-margin sm:left-7" />
            <p className="max-w-2xl pl-5 font-display text-xl font-medium leading-snug sm:pl-6 sm:text-[26px]">
              {servicesSection.helper.text}
            </p>
            <div className="ml-5 flex shrink-0 flex-wrap items-center gap-3 sm:ml-6 md:ml-0 md:flex-col md:items-stretch lg:flex-row lg:items-center">
              {/* with a booking link: Book (filled) → WhatsApp (outline) → Email (text link) */}
              {hasBooking ? (
                <BookCallButton taped />
              ) : (
                <ButtonLink href={mailHref(email)} variant="primary" size="lg" taped>
                  {servicesSection.helper.cta}
                </ButtonLink>
              )}
              {whatsapp && (
                <ButtonLink
                  href={waHref(whatsapp, "Hi! I saw your portfolio. Here's a quick summary of what I'm building:")}
                  variant="secondary"
                  size="lg"
                  icon={<MessageCircle aria-hidden strokeWidth={2} className="size-[18px]" />}
                >
                  WhatsApp me
                </ButtonLink>
              )}
              {hasBooking && (
                <ButtonLink href={mailHref(email)} variant="ghost" size="md" icon="none" className="px-2">
                  {servicesSection.helper.cta}
                </ButtonLink>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
