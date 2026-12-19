import { principles, principlesSection } from "@/data/portfolio";
import { ScribbleUnderline } from "@/components/ui/HighlightSwipe";
import { DropIn, Reveal, WriteOn } from "@/components/ui/Reveal";
import { HandCheck } from "@/components/ui/HandCheck";

/** "How I work": the rules written on one index card, each one ticked off in pencil. */
export function Principles() {
  return (
    <section aria-labelledby="principles-title" className="relative py-12 sm:py-16">
      <div className="container grid items-start gap-12 lg:grid-cols-[1fr_minmax(0,640px)] lg:gap-16">
        {/* the heading stays beside the card while the five rules scroll past (desktop) */}
        <header className="lg:sticky lg:top-28">
          <DropIn>
            <h2 id="principles-title" className="relative inline-block text-display-lg font-semibold">
              <WriteOn>{principlesSection.eyebrow}</WriteOn>
              <ScribbleUnderline delay={0.3} className="absolute -bottom-3 left-0 h-3.5 w-full text-gold" />
            </h2>
          </DropIn>
          <p className="mt-8 text-lg font-bold text-ink sm:text-xl">{principlesSection.headline}</p>
        </header>

        <Reveal className="w-full max-w-[640px]">
          <div className="relative overflow-hidden rounded-[6px] bg-[#FFFEFC] px-6 pb-8 pt-5 shadow-lift sm:px-9 lg:-rotate-[0.6deg]">
            <h3 className="font-hand text-[34px] font-semibold leading-[40px] text-ink">{principlesSection.card}</h3>
            {/* the red header rule of an index card */}
            <span aria-hidden className="absolute inset-x-0 top-[64px] h-[1.5px] bg-crimson/60" />

            {/* the ruling is drawn on the list itself, one rule under every 32px line of text, so it
                stays locked to the line-height however the header or the wrapping changes */}
            <ul
              className="mt-4 space-y-8"
              style={{ backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 31px, #D3DBE8 31px, #D3DBE8 32px)" }}
            >
              {principles.map((pr, i) => (
                <li key={pr.title} className="grid grid-cols-[34px_1fr] gap-x-4">
                  <HandCheck index={i} delay={0.1 + i * 0.08} className="-mt-0.5" />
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
