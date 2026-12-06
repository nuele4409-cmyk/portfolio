import type { Transition, Variants } from "framer-motion";

/**
 * Phones (and small screens) get the calm version: things fade in where they belong instead of
 * flying, dropping, tilting or bouncing. Keep in sync with the matching @media block in globals.css.
 */
export const CALM_QUERY = "(hover: none) and (pointer: coarse), (max-width: 767px)";
export const isCalm = () => typeof window !== "undefined" && window.matchMedia(CALM_QUERY).matches;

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

/**
 * Reveal as soon as the top of a block is 15% up from the bottom of the screen.
 * (A fraction-visible threshold never fires for blocks several screens tall, like the
 * About timeline on a phone, which then stayed invisible.)
 */
export const VIEWPORT = { once: true, amount: "some", margin: "0px 0px -15% 0px" } as const;
