"use client";

import { useEffect, useRef } from "react";
import { cubicBezier, m, useInView, useMotionTemplate, useMotionValue, type HTMLMotionProps } from "framer-motion";
import { EASE, REVEAL, VIEWPORT, revealDelay } from "@/lib/motion";

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  y?: number;
  as?: "div" | "li" | "section" | "article";
};

/**
 * Subtle 16px fade-up on scroll into view (0.6s, delay capped at 0.2s).
 * `data-reveal` lets globals.css show it straight away with reduced motion, or when JavaScript
 * is off or too slow to start. Wrap pieces of a tall section, never the whole section.
 */
export function Reveal({ delay = 0, y = 16, as = "div", children, ...rest }: RevealProps) {
  const Comp = m[as] as typeof m.div;
  return (
    <Comp
      data-reveal=""
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: REVEAL.duration, ease: EASE, delay: revealDelay(delay) }}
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
const WRITE_MS = 700;
const WRITE_EASE = cubicBezier(0.4, 0.05, 0.35, 1);

export function WriteOn({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  // Observe an unclipped wrapper: a fully clipped element never reports as intersecting.
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, VIEWPORT);
  const right = useMotionValue(100);
  const clipPath = useMotionTemplate`inset(-25% ${right}% -35% 0%)`;
  useEffect(() => {
    if (!inView) return;
    // A small frame-by-frame tween (Framer's `animate` would pull the whole animation engine into
    // the first download; the rest of Framer arrives after the page has painted).
    const from = right.get();
    const start = performance.now() + revealDelay(delay) * 1000;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / (WRITE_MS)));
      right.set(from + (-4 - from) * WRITE_EASE(t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, delay, right]);
  return (
    <span ref={ref} className={className ?? "inline-block"}>
      <m.span data-reveal="" className="inline-block" style={{ clipPath }}>
        {children}
      </m.span>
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
  const inView = useInView(ref, VIEWPORT);
  const d = revealDelay(delay);
  return (
    <div ref={ref} className={className}>
      <m.div
        data-reveal=""
        initial={{ opacity: 0, y: -28 }}
        animate={inView ? { opacity: 1, y: [-28, 4, 0] } : undefined}
        transition={{
          y: { duration: REVEAL.duration, times: [0, 0.62, 1], ease: ["easeIn", "easeOut"], delay: d },
          opacity: { duration: 0.25, delay: d },
        }}
      >
        {children}
      </m.div>
    </div>
  );
}
