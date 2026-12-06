"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionTemplate, useMotionValue, type HTMLMotionProps } from "framer-motion";
import { EASE, VIEWPORT } from "@/lib/motion";

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  y?: number;
  as?: "div" | "li" | "section" | "article";
};

/** Subtle 16px fade-up on scroll into view. Respects reduced motion via MotionConfig. */
export function Reveal({ delay = 0, y = 16, as = "div", children, ...rest }: RevealProps) {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.9, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/**
 * Text that writes itself on, left to right, like ink following a pen.
 *
 * The wipe is driven frame by frame from a plain motion value rather than handed to the browser
 * as a clip-path animation: a hardware-run clip-path hands the text back to normal rendering
 * when it ends, and on phones that re-draw shows as a twitch the instant the word is complete.
 */
export function WriteOn({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  // Observe an unclipped wrapper: a fully clipped element never reports as intersecting.
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const right = useMotionValue(100);
  const clipPath = useMotionTemplate`inset(-25% ${right}% -35% 0%)`;
  useEffect(() => {
    if (!inView) return;
    const run = animate(right, -4, { duration: 1.6, ease: [0.4, 0.05, 0.35, 1], delay });
    return () => run.stop();
  }, [inView, delay, right]);
  return (
    <span ref={ref} className={className ?? "inline-block"}>
      <motion.span className="inline-block" style={{ clipPath }}>
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Section titles drop onto the page from above and settle with one small bounce,
 * as if a card was set down on the notebook. A timed keyframe drop rather than a spring:
 * a spring's long sub-pixel tail makes freshly written text shimmer on phones.
 */
export function DropIn({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={{ opacity: 0, y: -44 }}
        animate={inView ? { opacity: 1, y: [-44, 5, 0] } : undefined}
        transition={{
          y: { duration: 0.85, times: [0, 0.62, 1], ease: ["easeIn", "easeOut"], delay },
          opacity: { duration: 0.3, delay },
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
