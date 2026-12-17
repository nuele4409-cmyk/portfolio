"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotionConfig } from "framer-motion";
import { useIntroReady } from "@/lib/intro";
import { EASE, VIEWPORT } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Props = {
  text: string;
  className?: string;
  /** Curve direction of the hand-drawn arrow */
  arrow?: "down-left" | "down-right" | "left" | "right" | "none";
  delay?: number;
  color?: "accent" | "ink" | "crimson";
};

/** The hand-drawn arrows, shared with the post studio. */
export const ARROWS: Record<Exclude<Props["arrow"], "none" | undefined>, { d: string; head: string; box: string }> = {
  "down-left": {
    box: "0 0 90 70",
    d: "M78 6 C 70 30, 50 48, 14 58",
    head: "M26 50 L 13 58.5 L 27 63",
  },
  "down-right": {
    box: "0 0 90 70",
    d: "M12 6 C 20 30, 40 48, 76 58",
    head: "M64 50 L 77 58.5 L 63 63",
  },
  left: {
    box: "0 0 90 40",
    d: "M84 26 C 64 6, 38 6, 8 22",
    head: "M20 12 L 7 22.5 L 22 27",
  },
  right: {
    box: "0 0 90 40",
    d: "M6 26 C 26 6, 52 6, 82 22",
    head: "M70 12 L 83 22.5 L 68 27",
  },
};

/**
 * Tiny handwritten margin note (Caveat) with an SVG arrow that draws itself.
 * Use sparingly: 3–4 per site.
 */
export function Annotation({ text, className, arrow = "down-left", delay = 0.6, color = "accent" }: Props) {
  const p = arrow !== "none" ? ARROWS[arrow] : null;
  const isHorizontal = arrow === "left" || arrow === "right";
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, VIEWPORT);
  const d = Math.min(delay, 0.4);
  const ready = useIntroReady();
  // reduced motion: the note and arrow are simply there, already drawn
  const calm = useReducedMotionConfig();
  return (
    <motion.div
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none flex select-none",
        isHorizontal ? "items-center gap-1" : "flex-col",
        arrow === "left" && "flex-row-reverse",
        color === "ink" ? "text-ink-graphite" : "text-crimson",
        className,
      )}
      initial={calm ? "show" : "hidden"}
      animate={calm || (inView && ready) ? "show" : "hidden"}
    >
      <motion.span
        className="font-hand text-[24px] font-semibold leading-none sm:text-[26px]"
        style={{ rotate: -6 }}
        variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { delay: d, duration: 0.5, ease: EASE } } }}
      >
        {text}
      </motion.span>
      {p && (
        <svg viewBox={p.box} className={cn(isHorizontal ? "h-8 w-16" : "h-14 w-[72px]")} fill="none">
          <motion.path
            d={p.d}
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { delay: d + 0.2, duration: 0.6, ease: EASE } } }}
          />
          <motion.path
            d={p.head}
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { delay: d + 0.75, duration: 0.25 } } }}
          />
        </svg>
      )}
    </motion.div>
  );
}
