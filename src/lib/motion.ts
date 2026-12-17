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
 * Reveal as soon as a block is on screen: 10% of it showing, measured from a line 10% up from
 * the bottom edge. Blocks taller than the screen don't reveal as one piece: their heading, cards
 * and so on reveal separately, so a screen is never blank while you scroll.
 */
export const VIEWPORT = { once: true, amount: 0.1, margin: "0px 0px -10% 0px" } as const;

/**
 * Timing caps for anything that brings content in: nothing takes longer than 0.6s, list items
 * step 0.08s apart, and no delay goes past 0.2s, so content is readable within 0.8s of
 * appearing on screen. Decorative strokes (underlines, arrows) may run a little behind.
 */
export const REVEAL = { duration: 0.6, step: 0.08, maxDelay: 0.2 } as const;
export const revealDelay = (d = 0) => Math.min(Math.max(d, 0), REVEAL.maxDelay);
