"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useIntroReady } from "@/lib/intro";
import { cn } from "@/lib/utils";

type Kind = "phone" | "browser";

/**
 * "Sketch → shipped": the finished device lands first, then the pencil sketch it came from
 * is pulled out from behind it and taped down. Scrolling past fans the sketch a little further;
 * hovering the project pulls it further still.
 *
 * Layers (outer → inner) so the three motions never fight over one transform:
 *   scroll (motion values) → hover (CSS group-hover) → entrance (one-shot spring)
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
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const ready = useIntroReady();
  const go = inView && ready;
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const k = reduce ? 0 : 1;
  const backX = useTransform(scrollYProgress, [0, 1], kind === "phone" ? [-5 * k, 7 * k] : [5 * k, -6 * k]);
  const backY = useTransform(scrollYProgress, [0, 1], [6 * k, -6 * k]);
  const backR = useTransform(scrollYProgress, [0, 1], kind === "phone" ? [-2.5 * k, 3.5 * k] : [2.5 * k, -3 * k]);
  const frontY = useTransform(scrollYProgress, [0, 1], [10 * k, -10 * k]);
  const pct = (v: number) => `${v}%`;
  const backXp = useTransform(backX, pct);
  const backYp = useTransform(backY, pct);

  const isPhone = kind === "phone";
  const rest = isPhone ? 10 : -7;

  return (
    <div ref={ref} className={cn("relative", className)}>
      {/* ── the sketch, behind ── */}
      <motion.div
        aria-hidden
        className={cn("absolute", isPhone ? "left-[46%] top-[3%] w-[90%] sm:left-[54%] sm:w-[94%]" : "-left-[4%] -top-[18%] w-[56%]")}
        style={{ x: backXp, y: backYp, rotate: backR }}
      >
        <div
          className={cn(
            "transition-transform duration-700 ease-editorial",
            isPhone ? "group-hover:translate-x-[9%] group-hover:rotate-[4deg]" : "group-hover:-translate-x-[6%] group-hover:-translate-y-[8%] group-hover:-rotate-[3deg]",
          )}
        >
          <motion.div
            initial={isPhone ? { opacity: 0, x: "-57%", rotate: -4, scale: 0.94 } : { opacity: 0, x: "34%", y: "30%", rotate: 0, scale: 0.94 }}
            animate={go ? { opacity: 1, x: "0%", y: "0%", rotate: rest, scale: 1 } : undefined}
            transition={{
              default: { type: "spring", stiffness: 120, damping: 13, mass: 0.9, delay: 0.5 },
              opacity: { duration: 0.2, delay: 0.5 },
            }}
          >
            <div className="relative">
              {back}
              <motion.span
                className={cn("tape absolute z-10 h-[7%] w-[44%]", isPhone ? "-top-[2.5%] left-[28%]" : "-top-[5%] left-[30%] h-[12%]")}
                initial={{ opacity: 0, scale: 1.6, y: -14, rotate: -14 }}
                animate={go ? { opacity: 1, scale: 1, y: 0, rotate: -4 } : undefined}
                transition={{ delay: 1.15, duration: 0.24, ease: [0.34, 1.56, 0.64, 1] }}
              />
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* ── the shipped device, in front ── */}
      <motion.div className="relative z-10" style={{ y: frontY }}>
        <div className="transition-transform duration-700 ease-editorial group-hover:-translate-y-[2%] group-hover:-rotate-[1deg]">
          <motion.div
            initial={{ opacity: 0, y: 70, rotate: isPhone ? -7 : 2 }}
            animate={go ? { opacity: 1, y: 0, rotate: tilt && !isPhone ? -1.5 : 0 } : undefined}
            transition={{
              default: { type: "spring", stiffness: 110, damping: 16, mass: 0.9 },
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
