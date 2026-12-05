import { closing, site } from "@/data/portfolio";
import { SplitEyebrow } from "@/components/ui/SplitEyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { Annotation } from "@/components/ui/Annotation";

export function ClosingCTA() {
  return (
    <section aria-labelledby="closing-title" className="relative py-24 sm:py-32">
      <div className="container">
        <div className="relative overflow-hidden rounded-[28px] border border-rule bg-paper-card px-6 py-16 text-center shadow-lift sm:px-12 sm:py-24">
          <div aria-hidden className="absolute inset-0 bg-graph-grid bg-grid opacity-70 [mask-image:radial-gradient(70%_70%_at_50%_50%,#000,transparent)]" />
          <div className="relative">
            <SplitEyebrow index="07" text={closing.eyebrow} className="justify-center" />
            <Reveal>
              <h2 id="closing-title" className="mx-auto mt-6 max-w-4xl text-display-xl font-semibold">
                {closing.lead} <span className="font-serif font-normal italic tracking-[-0.02em]">{closing.emphasis}</span>{" "}
                <span className="highlight-mark">{closing.tail}</span>
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-ink-graphite">{closing.sub}</p>
            </Reveal>
            <Reveal delay={0.16} className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ButtonLink href={site.calendarUrl} size="lg">
                {closing.primaryCta}
              </ButtonLink>
              <CopyEmailButton email={site.email} />
            </Reveal>
            <Annotation
              text="I reply within a day"
              arrow="left"
              className="absolute -bottom-10 right-0 hidden lg:flex xl:right-8"
              delay={0.8}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
