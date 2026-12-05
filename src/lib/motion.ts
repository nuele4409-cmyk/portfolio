import type { Transition, Variants } from "framer-motion";

/** Editorial ease — quick out, soft landing */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Snappy, damped spring for interactive surfaces */
export const SPRING: Transition = { type: "spring", stiffness: 320, damping: 30 };

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

export const stagger = (staggerChildren = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren, delayChildren } },
});

export const VIEWPORT = { once: true, amount: 0.25 } as const;
