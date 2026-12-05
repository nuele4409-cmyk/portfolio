"use client";

import { useRef } from "react";
import { motion, useInView, type HTMLMotionProps } from "framer-motion";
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
      transition={{ duration: 0.55, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/** Text that writes itself on, left to right, like ink following a pen. */
export function WriteOn({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  // Observe an unclipped wrapper: a fully clipped element never reports as intersecting.
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  return (
    <span ref={ref} className={className ?? "inline-block"}>
      <motion.span
        className="inline-block"
        initial={{ clipPath: "inset(-25% 100% -35% 0%)" }}
        animate={inView ? { clipPath: "inset(-25% -4% -35% 0%)" } : undefined}
        transition={{ duration: 0.95, ease: [0.45, 0.05, 0.3, 1], delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}
