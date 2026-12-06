"use client";

import { motion } from "framer-motion";
import { toolkit, toolkitSection } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { Tape } from "@/components/ui/Tape";
import { cn } from "@/lib/utils";

/** Sticker stock: palette colours with readable text on each. */
const STICKERS = [
  "bg-accent text-gold",
  "bg-gold text-accent-ink",
  "bg-[#39414F] text-[#FFF8E6]",
  "bg-[#FFF6DB] text-accent",
  "bg-[#434A34] text-[#FFF8E6]",
  "bg-crimson text-[#FFF8E6]",
];
/** small, deterministic tilts so the sheet looks hand-stuck */
const TILT = [-3, 2, -1.5, 3.5, -2.5, 1, 2.5, -3.5];
const SHEET_TILT = ["lg:-rotate-[1deg]", "lg:rotate-[0.8deg]", "lg:-rotate-[0.5deg]"];

export function Toolkit() {
  return (
    <section aria-labelledby="toolkit-title" className="relative py-24 sm:py-28">
      <div className="container">
        <SectionHeader id="toolkit-title" eyebrow={toolkitSection.eyebrow} headline={toolkitSection.headline} />

        <ol className="mt-16 grid gap-8 lg:grid-cols-3 lg:gap-7">
          {toolkit.map((row, i) => (
            <Reveal as="li" key={row.title} delay={i * 0.15} className="h-full">
              <article
                aria-labelledby={`kit-${row.index}`}
                className={cn("kraft relative flex h-full flex-col rounded-[22px] px-7 pb-9 pt-9 shadow-paper sm:px-8", SHEET_TILT[i % SHEET_TILT.length])}
              >
                <Tape className="-top-3 left-8 h-6 w-20 -rotate-[5deg]" />
                {/* the sheet's die-cut guide line */}
                <span aria-hidden className="pointer-events-none absolute inset-3 rounded-[16px] border-[1.5px] border-dashed border-ink/15" />

                <div className="flex items-baseline justify-between gap-4">
                  <h3 id={`kit-${row.index}`} className="font-display text-[28px] font-semibold leading-tight">
                    {row.title}
                  </h3>
                  <span className="font-display text-2xl font-semibold text-crimson">{row.index}</span>
                </div>
                <p className="mt-1 font-hand text-[24px] font-semibold leading-tight text-crimson">{row.note}</p>

                <motion.ul
                  className="mt-8 flex flex-wrap gap-x-3 gap-y-4"
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.5 }}
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.35 + i * 0.15 } } }}
                >
                  {row.tools.map((t, j) => {
                    const k = i * 3 + j;
                    const tilt = TILT[k % TILT.length];
                    return (
                      <motion.li
                        key={t}
                        className={cn(
                          "relative cursor-default select-none rounded-full border-[3px] border-white px-4 py-2 text-[15px] font-bold shadow-[0_3px_6px_-1px_rgba(59,26,18,0.3)]",
                          STICKERS[k % STICKERS.length],
                        )}
                        variants={{
                          hidden: { opacity: 0, scale: 1.45, rotate: tilt * 3, y: -10 },
                          show: {
                            opacity: 1,
                            scale: [1.45, 0.95, 1],
                            rotate: [tilt * 3, tilt, tilt],
                            y: 0,
                            transition: { duration: 0.5, times: [0, 0.65, 1], ease: ["easeIn", "easeOut"] },
                          },
                        }}
                        whileHover={{ rotate: 0, y: -4, scale: 1.06, boxShadow: "0 10px 14px -6px rgba(59,26,18,0.4)" }}
                      >
                        {t}
                      </motion.li>
                    );
                  })}
                </motion.ul>
              </article>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
