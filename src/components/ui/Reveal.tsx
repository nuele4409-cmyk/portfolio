"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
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
