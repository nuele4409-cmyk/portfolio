import { principles, principlesSection } from "@/data/portfolio";
import { ScribbleUnderline } from "@/components/ui/HighlightSwipe";
import { DropIn, Reveal, WriteOn } from "@/components/ui/Reveal";
import { Annotation } from "@/components/ui/Annotation";
import { HandCheck } from "@/components/ui/HandCheck";

/** "How I work": the rules written on one index card, each one ticked off in pencil. */
export function Principles() {
  return (
    <section aria-labelledby="principles-title" className="relative py-24 sm:py-32">
      <div className="container grid items-start gap-12 lg:grid-cols-[1fr_minmax(0,640px)] lg:gap-16">
        <header>
          <DropIn>
            <h2 id="principles-title" className="relative inline-block text-display-lg font-semibold">
              <WriteOn>{principlesSection.eyebrow}</WriteOn>
              <ScribbleUnderline delay={1.4} className="absolute -bottom-3 left-0 h-3.5 w-full text-gold" />
            </h2>
          </DropIn>
          <div className="relative mt-8 flex flex-wrap items-end gap-x-6">
            <p className="text-lg font-bold text-ink sm:text-xl">{principlesSection.headline}</p>
            <Annotation text={principlesSection.annotation} arrow="none" className="mb-2 rotate-[-4deg]" color="ink" delay={0.4} />
          </div>
        </header>

        <Reveal className="w-full max-w-[640px]">
          <div
            className="relative overflow-hidden rounded-[6px] bg-[#FFFEFC] px-6 pb-8 pt-5 shadow-lift sm:px-9 lg:-rotate-[0.6deg]"
            style={{
              backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 31px, #D3DBE8 31px, #D3DBE8 32px)",
              backgroundPosition: "0 76px",
              backgroundRepeat: "repeat-x",
              backgroundSize: "100% calc(100% - 76px)",
            }}
          >
            <h3 className="font-hand text-[34px] font-semibold leading-[40px] text-ink">{principlesSection.card}</h3>
            {/* the red header rule of an index card */}
            <span aria-hidden className="absolute inset-x-0 top-[64px] h-[1.5px] bg-crimson/60" />

            {/* every line of text is 32px tall, so it sits on the card's 32px ruling */}
            <ul className="mt-4 space-y-8">
              {principles.map((pr, i) => (
                <li key={pr.title} className="grid grid-cols-[34px_1fr] gap-x-4">
                  <HandCheck index={i} delay={0.25 + i * 0.35} className="-mt-0.5" />
                  <div>
                    <p className="font-display text-[20px] font-semibold leading-[32px] text-ink sm:text-[21px]">{pr.title}</p>
                    <p className="text-[16px] font-medium leading-[32px] text-ink-graphite">{pr.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
