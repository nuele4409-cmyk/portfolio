import { principles, principlesSection } from "@/data/portfolio";
import { SplitEyebrow } from "@/components/ui/SplitEyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { Annotation } from "@/components/ui/Annotation";
import { pad } from "@/lib/utils";

/** The signature notebook page: ruled lines, red margin, numbers in the gutter. */
export function Principles() {
  return (
    <section aria-labelledby="principles-title" className="relative py-24 sm:py-32">
      <div className="container">
        <Reveal>
          <div className="relative overflow-hidden rounded-[22px] border border-rule bg-paper-card shadow-lift">
            {/* punched holes */}
            <div aria-hidden className="absolute inset-y-0 left-3 hidden flex-col justify-around py-16 sm:flex">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="size-3.5 rounded-full border border-rule-strong bg-paper shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)]" />
              ))}
            </div>
            {/* double margin line */}
            <span aria-hidden className="absolute inset-y-0 left-[64px] w-px bg-margin sm:left-[104px]" />
            <span aria-hidden className="absolute inset-y-0 left-[68px] w-px bg-margin sm:left-[108px]" />

            <div className="relative px-5 pb-10 pt-12 sm:px-10 sm:pb-14 sm:pt-16">
              <header className="pl-[60px] sm:pl-[96px]">
                <SplitEyebrow index="05" text={principlesSection.eyebrow} />
                <div className="relative mt-5 flex flex-wrap items-end gap-x-6">
                  <h2 id="principles-title" className="text-display-lg font-semibold">
                    {principlesSection.headline}
                  </h2>
                  <Annotation text={principlesSection.annotation} arrow="none" className="mb-2 rotate-[-4deg]" color="ink" delay={0.4} />
                </div>
              </header>

              <ol className="mt-12">
                {principles.map((pr, i) => (
                  <li key={pr.title} className="group relative border-t border-[rgba(37,99,235,0.16)] last:border-b">
                    <span aria-hidden className="absolute inset-0 -mx-5 bg-paper-tint opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:-mx-10" />
                    <div className="relative grid grid-cols-[60px_1fr] items-baseline py-6 sm:grid-cols-[96px_1fr] sm:py-7">
                      <span className="font-mono text-sm text-ink-pencil transition-colors duration-300 group-hover:text-accent sm:text-base">
                        {pad(i + 1)}
                      </span>
                      <div className="md:grid md:grid-cols-[1.2fr_1fr] md:gap-10">
                        <h3 className="text-[22px] font-semibold leading-snug tracking-tight sm:text-[28px]">{pr.title}</h3>
                        <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink-graphite md:mt-1.5">{pr.body}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
