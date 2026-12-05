"use client";

import { motion } from "framer-motion";
import { EASE } from "@/lib/motion";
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
  const chars = Array.from(text.toUpperCase());
  return (
    <motion.p
      className={cn(
        "flex flex-wrap items-center gap-x-2 font-mono text-[11px] tracking-[0.32em] sm:text-xs",
        tone === "ink" ? "text-ink-muted" : "text-white/70",
        className,
      )}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
    >
      <span className="sr-only">{index ? `${index} — ${text}` : text}</span>
      <span aria-hidden className="tracking-[0.12em]">
        [{index ? <span className="text-accent"> {index} </span> : " "}//
      </span>
      <motion.span
        aria-hidden
        className="inline-flex flex-wrap"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.028 } } }}
      >
        {chars.map((c, i) => (
          <motion.span
            key={i}
            className="inline-block"
            variants={{
              hidden: { opacity: 0, y: "0.6em", filter: "blur(2px)" },
              show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.4, ease: EASE } },
            }}
          >
            {c === " " ? "  " : c}
          </motion.span>
        ))}
      </motion.span>
      <span aria-hidden className="tracking-[0.12em]">]</span>
    </motion.p>
  );
}
