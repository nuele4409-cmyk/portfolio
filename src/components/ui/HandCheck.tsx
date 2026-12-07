"use client";

import { motion, useReducedMotionConfig } from "framer-motion";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Three slightly different pencil boxes, so a list of them doesn't look stamped out. */
const BOXES = [
  "M4.5 5.2 C 11 4.4, 20 4.1, 27.6 4.9 C 28.1 12, 28.4 20, 27.8 27.4 C 20 28.2, 11.5 28, 4.8 27.6 C 4.2 20, 4.1 12, 4.5 5.2",
  "M5 4.6 C 12.5 5.1, 20.5 4.5, 27.2 5.3 C 27.9 12.5, 27.5 20.5, 28 27.8 C 20.4 27.3, 12 28.1, 4.6 27.5 C 5.1 20.4, 4.4 12.2, 5 4.6",
  "M4.4 4.9 C 11.8 4.3, 19.6 5, 27.9 4.6 C 27.6 12.3, 28.2 19.8, 27.5 27.9 C 19.8 27.5, 12.4 27.9, 4.9 28.1 C 4.5 19.7, 4.9 12.6, 4.4 4.9",
];
const TICKS = [
  "M8.5 16.5 C 10.5 17.5, 12.5 20, 14 23 C 17.5 15, 22.5 9, 31 3.5",
  "M8 17.5 C 10.4 18.2, 12.3 20.6, 13.6 23.6 C 17 15.6, 23 8.6, 30.5 4.2",
  "M9 16 C 11.2 17.4, 12.8 19.6, 14.2 22.8 C 18.2 14.4, 22.8 9.4, 31.2 4",
];

/**
 * Hand-drawn checkbox with a pencil tick that draws itself when it scrolls into view
 * (already ticked with reduced motion). Decorative: aria-hidden.
 */
export function HandCheck({ index = 0, delay = 0, className, style, box = "#3A4356", tick = "#1F3A8A" }: { index?: number; delay?: number; className?: string; style?: React.CSSProperties; box?: string; tick?: string }) {
  const calm = useReducedMotionConfig();
  const k = index % BOXES.length;
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 34 32"
      fill="none"
      className={cn("size-[34px] shrink-0 overflow-visible", className)}
      style={style}
      initial={calm ? "show" : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.8 }}
    >
      <path d={BOXES[k]} stroke={box} strokeOpacity={0.75} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
      <motion.path
        d={TICKS[k]}
        stroke={tick}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          show: { pathLength: 1, opacity: 1, transition: { delay, duration: 0.55, ease: EASE } },
        }}
      />
    </motion.svg>
  );
}
