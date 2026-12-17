"use client";

import { motion, useReducedMotionConfig } from "framer-motion";
import { EASE, VIEWPORT } from "@/lib/motion";
import { useIntroReady } from "@/lib/intro";

/**
 * Hand-drawn highlighter swipe that paints itself behind a phrase on load.
 * The phrase itself stays real, selectable text. Each word gets its own stroke (timed as one pass of
 * the pen), so a long phrase can wrap on a phone instead of running off the page; a word's stroke
 * reaches over the space to the next one, so on one line it reads as a single swipe.
 */
export function HighlightSwipe({ children, delay = 0.7, duration = 1.4 }: { children: string; delay?: number; duration?: number }) {
  const ready = useIntroReady();
  const calm = useReducedMotionConfig(); // reduced motion: already painted
  const parts = children.split(" ");
  const total = parts.reduce((n, w) => n + w.length, 0) || 1;
  // how far along the phrase each word starts, so the pen moves at one speed
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((n, w) => n + w.length, 0));
  return (
    <>
      {parts.map((word, i) => {
        const start = delay + (starts[i] / total) * duration;
        const last = i === parts.length - 1;
        return (
          <span key={i}>
            <span className="relative inline-block whitespace-nowrap">
              <svg
                aria-hidden
                className={`absolute -left-[0.08em] bottom-[0.02em] -z-0 h-[0.62em] overflow-visible ${last ? "w-[calc(100%+0.16em)]" : "w-[calc(100%+0.4em)]"}`}
                viewBox="0 0 300 40"
                preserveAspectRatio="none"
                fill="none"
              >
                <motion.path
                  d="M14 24 C 60 16, 140 30, 200 20 S 272 18, 286 22"
                  stroke="#FFD233"
                  strokeOpacity={0.6}
                  strokeWidth={34}
                  strokeLinecap="round"
                  initial={{ pathLength: calm ? 1 : 0 }}
                  animate={{ pathLength: calm || ready ? 1 : 0 }}
                  transition={{ delay: start, duration: (word.length / total) * duration, ease: last ? EASE : "linear" }}
                />
              </svg>
              <span className="relative">{word}</span>
            </span>
            {!last && " "}
          </span>
        );
      })}
    </>
  );
}

/** Hand-drawn underline stroke used under section titles */
export function ScribbleUnderline({ className, delay = 0.2 }: { className?: string; delay?: number }) {
  const calm = useReducedMotionConfig(); // reduced motion: already drawn
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 220 14"
      fill="none"
      className={className}
      preserveAspectRatio="none"
      initial={calm ? "show" : "hidden"}
      whileInView="show"
      viewport={VIEWPORT}
    >
      {["M3 9 C 50 3, 120 3, 217 7", "M30 12 C 80 8, 150 8, 200 11"].map((d, i) => (
        <motion.path
          key={d}
          d={d}
          stroke="currentColor"
          strokeWidth={2.6}
          strokeLinecap="round"
          variants={{
            hidden: { pathLength: 0, opacity: 0 },
            show: { pathLength: 1, opacity: 1, transition: { delay: Math.min(delay, 0.5) + i * 0.35, duration: 0.6, ease: EASE } },
          }}
        />
      ))}
    </motion.svg>
  );
}
