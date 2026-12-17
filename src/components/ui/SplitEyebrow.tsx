"use client";

import { motion } from "framer-motion";
import { EASE, VIEWPORT } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Props = {
  /** e.g. "01" — rendered as [ 01 // ... ] */
  index?: string;
  text: string;
  className?: string;
  tone?: "ink" | "light";
};

/**
 * Split-character kinetic eyebrow:  [ 01 // F E A T U R E D  P R O J E C T S ]
 * Characters stagger in once when the eyebrow scrolls into view.
 */
export function SplitEyebrow({ index, text, className, tone = "ink" }: Props) {
  const chars = Array.from(text);
  return (
    <motion.p
      className={cn(
        "flex flex-wrap items-center gap-x-2 font-sans text-[13px] font-bold uppercase tracking-[0.16em]",
        tone === "ink" ? "text-crimson" : "text-gold",
        className,
      )}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
    >
      <span className="sr-only">{index ? `${index} — ${text}` : text}</span>
      {index && (
        <span aria-hidden className="font-display text-[15px] normal-case tracking-normal">
          {index} —
        </span>
      )}
      <motion.span
        aria-hidden
        className="inline-flex flex-wrap"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.02 } } }}
      >
        {chars.map((c, i) => (
          <motion.span
            key={i}
            data-reveal=""
            className="inline-block"
            variants={{
              hidden: { opacity: 0, y: "0.6em", filter: "blur(2px)" },
              show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.3, ease: EASE } },
            }}
          >
            {c === " " ? "\u00A0" : c}
          </motion.span>
        ))}
      </motion.span>
    </motion.p>
  );
}
