"use client";

import { useEffect, useRef } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useIntroReady } from "@/lib/intro";
import { cn } from "@/lib/utils";
import { VIEWPORT } from "@/lib/motion";

type Kind = "phone" | "browser";

/**
 * "Sketch → shipped": the finished device lands first, then the pencil sketch it came from
 * is pulled out from behind it and taped down. Scrolling past fans the sketch a little further;
 * hovering the project pulls it further still.
 *
 * Layers (outer → inner) so the three motions never fight over one transform:
 *   scroll (motion values) → hover (CSS group-hover) → entrance (one-shot spring)
 *
 * Phones run the calm version, where Framer lands every movement instantly. There the hover
 * layer carries a light CSS slide instead (see "stage" in globals.css), which the phone's GPU
 * runs smoothly even while the page is scrolling.
 */
export function StageMotion({
  kind,
  front,
  back,
  tilt = false,
  className,
}: {
  kind: Kind;
  front: React.ReactNode;
  back: React.ReactNode;
  /** rest the front device at a slight angle (bare stages) */
  tilt?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, VIEWPORT);
  const ready = useIntroReady();
  const go = inView && ready;
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Scroll-linked drift only where scrolling runs on the main thread (Lenis on desktop).
  // On touch screens native scrolling runs ahead of JS, so the drift lags a frame and reads as shaking.
  const drift = useMotionValue(0);
  useEffect(() => {
    drift.set(!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches ? 1 : 0);
  }, [drift, reduce]);
  const isP = kind === "phone";
  const backX = useTransform([scrollYProgress, drift], ([p, k]: number[]) => k * (isP ? -5 + 12 * p : 5 - 11 * p));
  const backY = useTransform([scrollYProgress, drift], ([p, k]: number[]) => k * (6 - 12 * p));
  const backR = useTransform([scrollYProgress, drift], ([p, k]: number[]) => k * (isP ? -2.5 + 6 * p : 2.5 - 5.5 * p));
  const frontY = useTransform([scrollYProgress, drift], ([p, k]: number[]) => k * (10 - 20 * p));
  const pct = (v: number) => `${v}%`;
  const backXp = useTransform(backX, pct);
  const backYp = useTransform(backY, pct);

  const isPhone = kind === "phone";
  const rest = isPhone ? 10 : -7;

  return (
    <div ref={ref} data-go={go ? "true" : "false"} className={cn("stage relative", isPhone ? "stage-phone" : "stage-browser", className)}>
      {/* ── the sketch, behind ── */}
      <motion.div
        aria-hidden
        className={cn("absolute", isPhone ? "left-[46%] top-[3%] w-[90%] sm:left-[54%] sm:w-[94%]" : "-left-[4%] -top-[18%] w-[56%]")}
        style={{ x: backXp, y: backYp, rotate: backR }}
      >
        <div
          className={cn(
            "stage-back transition-transform duration-1000 ease-editorial",
            // mouse only: on touch screens a tap counts as hover and would leave the sketch shoved aside
            isPhone
              ? "[@media(hover:hover)]:group-hover:translate-x-[9%] [@media(hover:hover)]:group-hover:rotate-[4deg]"
              : "[@media(hover:hover)]:group-hover:-translate-x-[6%] [@media(hover:hover)]:group-hover:-translate-y-[8%] [@media(hover:hover)]:group-hover:-rotate-[3deg]",
          )}
        >
          <motion.div
            data-reveal=""
            initial={isPhone ? { opacity: 0, x: "-57%", rotate: -4, scale: 0.94 } : { opacity: 0, x: "34%", y: "30%", rotate: 0, scale: 0.94 }}
            animate={go ? { opacity: 1, x: "0%", y: "0%", rotate: rest, scale: 1 } : undefined}
            transition={{
              default: { type: "spring", stiffness: 110, damping: 17, delay: 0.2, restDelta: 0.05 },
              opacity: { duration: 0.3, delay: 0.2 },
            }}
          >
            <div className="relative">
              {back}
              <motion.span
                data-reveal=""
                className={cn("tape absolute z-10 h-[7%] w-[44%]", isPhone ? "-top-[2.5%] left-[28%]" : "-top-[5%] left-[30%] h-[12%]")}
                initial={{ opacity: 0, scale: 1.6, y: -14, rotate: -14 }}
                animate={go ? { opacity: 1, scale: 1, y: 0, rotate: -4 } : undefined}
                transition={{ delay: 0.55, duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
              />
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* ── the shipped device, in front ── */}
      <motion.div className="relative z-10" style={{ y: frontY }}>
        <div className="stage-front transition-transform duration-1000 ease-editorial [@media(hover:hover)]:group-hover:-translate-y-[2%] [@media(hover:hover)]:group-hover:-rotate-[1deg]">
          <motion.div
            data-reveal=""
            initial={{ opacity: 0, y: 40, rotate: isPhone ? -5 : 2 }}
            animate={go ? { opacity: 1, y: 0, rotate: tilt && !isPhone ? -1.5 : 0 } : undefined}
            transition={{
              default: { type: "spring", stiffness: 140, damping: 20, restDelta: 0.05 },
              opacity: { duration: 0.35 },
            }}
          >
            {front}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
