"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { proof, proofSection, type ProofItem } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Tape } from "@/components/ui/Tape";
import { cn } from "@/lib/utils";

const BOARD = "#1A2132";

/** Deterministic torn-paper edge for the board (top and bottom). */
function tornEdge(points = 72, depth = 13) {
  let seed = 11;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= points; i++) {
    const x = ((i / points) * 100).toFixed(2);
    const spike = rnd() > 0.86 ? 1.6 : 1;
    top.push(`${x}% ${(rnd() * depth * spike).toFixed(1)}px`);
  }
  for (let i = points; i >= 0; i--) {
    const x = ((i / points) * 100).toFixed(2);
    const spike = rnd() > 0.86 ? 1.6 : 1;
    bottom.push(`${x}% calc(100% - ${(rnd() * depth * spike).toFixed(1)}px)`);
  }
  return `polygon(${[...top, ...bottom].join(", ")})`;
}
const TORN = tornEdge();

/** How each keepsake rests on the board (desktop offsets make it feel pinned by hand). */
const LAYOUT: Record<ProofItem["kind"], { rotate: number; className: string }> =
  {
    seal: { rotate: -5, className: "lg:mt-2" },
    ticket: { rotate: 3, className: "lg:mt-16" },
    card: { rotate: -2.5, className: "lg:mt-4" },
    sticky: { rotate: 4, className: "lg:mt-20" },
  };

export function Proof() {
  return (
    <section id="margin-notes" aria-labelledby="margin-notes-title" className="relative py-20 sm:py-24">
      <div className="container">
        {/* drop-shadow on a wrapper: clip-path would cut off a box-shadow */}
        <div className="-mx-2 [filter:drop-shadow(0_26px_28px_rgba(27,35,51,0.32))] sm:mx-0">
          <div
            className="cloth relative px-6 pb-20 pt-20 after:hidden sm:px-12 lg:px-16 lg:pb-24 lg:pt-24"
            style={{ backgroundColor: BOARD, clipPath: TORN }}
          >
            <SectionHeader
              id="margin-notes-title"
              tone="light"
              eyebrow={proofSection.eyebrow}
              headline={proofSection.headline}
              sub={proofSection.sub}
            />

            <ul className="mt-16 grid items-start gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
              {proof.map((item, i) => {
                const l = LAYOUT[item.kind];
                return (
                  <motion.li
                    key={item.title}
                    className={cn(
                      "relative mx-auto w-full max-w-[300px]",
                      l.className,
                    )}
                    initial={{
                      opacity: 0,
                      y: -36,
                      scale: 1.08,
                      rotate: l.rotate + (i % 2 ? 7 : -7),
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      rotate: l.rotate,
                    }}
                    whileHover={{ rotate: 0, y: -6, scale: 1.02 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{
                      type: "spring",
                      stiffness: 70,
                      damping: 16,
                      mass: 1,
                      restDelta: 0.05,
                      delay: i * 0.28,
                    }}
                  >
                    <Keepsake item={item} delay={i * 0.28} />
                  </motion.li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Keepsake({ item, delay }: { item: ProofItem; delay: number }) {
  switch (item.kind) {
    case "seal":
      return <Seal item={item} />;
    case "ticket":
      return <Ticket item={item} />;
    case "card":
      return <IndexCard item={item} delay={delay} />;
    case "sticky":
      return <Sticky item={item} />;
  }
}

/* ── Award rosette: foil seal, ribbon tails, rim text turning slowly ── */
function Seal({ item }: { item: ProofItem }) {
  const n = 30;
  const star = Array.from({ length: n * 2 }, (_, k) => {
    const a = (Math.PI * k) / n - Math.PI / 2;
    const r = k % 2 ? 104 : 116;
    return `${(120 + r * Math.cos(a)).toFixed(2)},${(120 + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  const rim = (item.mark ?? "").repeat(2);
  // only spin the rim while it's on screen (it repaints the SVG every frame)
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  return (
    <div className="flex flex-col items-center text-center">
      <div ref={ref} className="relative w-[78%] max-w-[230px]">
        {/* ribbon tails */}
        <span
          aria-hidden
          className="absolute -bottom-10 left-[24%] h-24 w-11 rotate-[16deg] bg-accent [clip-path:polygon(0_0,100%_0,100%_100%,50%_84%,0_100%)]"
        />
        <span
          aria-hidden
          className="absolute -bottom-10 right-[24%] h-24 w-11 -rotate-[16deg] bg-[#2A4BA8] [clip-path:polygon(0_0,100%_0,100%_100%,50%_84%,0_100%)]"
        />
        <svg
          viewBox="0 0 240 240"
          className="relative block w-full drop-shadow-[0_8px_10px_rgba(0,0,0,0.35)]"
          aria-hidden
        >
          <defs>
            <radialGradient id="seal-foil" cx="35%" cy="30%" r="80%">
              <stop offset="0" stopColor="#FFE9A3" />
              <stop offset="0.45" stopColor="#FFD233" />
              <stop offset="1" stopColor="#E0B31A" />
            </radialGradient>
            <path
              id="seal-rim"
              d="M120,120 m-77,0 a77,77 0 1,1 154,0 a77,77 0 1,1 -154,0"
            />
          </defs>
          <polygon
            points={star}
            fill="url(#seal-foil)"
            stroke="#D6A90F"
            strokeWidth="1"
          />
          <circle
            cx="120"
            cy="120"
            r="94"
            fill="none"
            stroke="#1F3A8A"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray="3 4"
          />
          <g className="seal-spin" style={{ transformOrigin: "120px 120px", animationPlayState: visible ? "running" : "paused" }}>
            <text
              fill="#1F3A8A"
              fontSize="12.5"
              fontWeight="700"
              letterSpacing="2.6"
              style={{
                fontFamily: "var(--font-body)",
                textTransform: "uppercase",
              }}
            >
              <textPath href="#seal-rim">{rim}</textPath>
            </text>
          </g>
          <circle cx="120" cy="120" r="62" fill="#1F3A8A" />
          <circle
            cx="120"
            cy="120"
            r="56"
            fill="none"
            stroke="#FFD233"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-[29%]">
          <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-gold/85">
            {item.stamp}
          </span>
          <h3 className="mt-1 font-display text-[17px] font-semibold leading-[1.1] text-gold sm:text-[18px]">
            {item.title}
          </h3>
        </div>
      </div>
      <p className="mt-14 max-w-[230px] text-[15px] font-semibold leading-relaxed text-[#F1F4FA]/85">
        {item.detail}
      </p>
    </div>
  );
}

/* ── Ticket stub: gold stub, perforation, big figure ── */
function Ticket({ item }: { item: ProofItem }) {
  return (
    <div className="relative flex overflow-hidden rounded-[10px] bg-[#F6F8FC] text-ink shadow-[0_14px_22px_-12px_rgba(0,0,0,0.6)]">
      <div className="flex w-[22%] shrink-0 items-center justify-center border-r-2 border-dashed border-[#1A2132]/25 bg-gold py-6">
        <span className="rotate-180 text-[11px] font-bold uppercase tracking-[0.32em] text-accent-ink [writing-mode:vertical-rl]">
          Admit one
        </span>
      </div>
      {/* perforation notches */}
      <span
        aria-hidden
        className="absolute left-[22%] top-0 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: BOARD }}
      />
      <span
        aria-hidden
        className="absolute bottom-0 left-[22%] size-5 -translate-x-1/2 translate-y-1/2 rounded-full"
        style={{ background: BOARD }}
      />
      <div className="min-w-0 flex-1 px-5 pb-5 pt-4">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-crimson">
          {item.stamp}
        </span>
        <p className="mt-1 font-display text-[60px] font-semibold leading-none text-accent">
          {item.figure}
        </p>
        <h3 className="mt-1 font-display text-[21px] font-semibold leading-tight">
          {item.title}
        </h3>
        <p className="mt-2 text-[14px] font-semibold leading-snug text-ink-graphite">
          {item.detail}
        </p>
        <p className="mt-3 text-[11px] font-bold tracking-[0.18em] text-ink-muted [font-variant-numeric:tabular-nums]">
          No. 000030
        </p>
      </div>
    </div>
  );
}

/* ── Index card, handwritten, with a rubber stamp that slams down ── */
function IndexCard({ item, delay }: { item: ProofItem; delay: number }) {
  // Watch the card, not the stamp: the stamp starts scaled up and mostly clipped.
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden rounded-[6px] bg-[#FFFEFC] px-5 pt-4 shadow-[0_14px_22px_-12px_rgba(0,0,0,0.6)]",
        // a long stamp ("Two degrees in progress") sets on two lines: give it room below the text
        (item.mark?.length ?? 0) > 14 ? "pb-[108px]" : "pb-[68px]",
      )}
      style={{
        backgroundImage:
          "repeating-linear-gradient(to bottom, transparent 0, transparent 29px, #D3DBE8 29px, #D3DBE8 30px)",
        backgroundPosition: "0 46px",
        backgroundRepeat: "repeat-x",
        backgroundSize: "100% calc(100% - 46px)",
      }}
    >
      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-crimson">
        {item.stamp}
      </span>
      <span
        aria-hidden
        className="absolute inset-x-0 top-[44px] h-[1.5px] bg-crimson/60"
      />
      <h3 className="mt-5 font-hand text-[30px] font-semibold leading-[30px] text-ink">
        {item.title}
      </h3>
      <p className="mt-1 font-hand text-[22px] leading-[30px] text-ink-graphite">
        {item.detail}
      </p>
      {item.mark && (
        <motion.span
          className="stamp-ink absolute bottom-[18px] right-4 rounded-[6px] border-[3px] border-double border-crimson px-3 py-1 font-display text-[19px] font-bold uppercase tracking-[0.12em] text-crimson"
          initial={{ opacity: 0, scale: 2.2, rotate: -4 }}
          animate={inView ? { opacity: 0.9, scale: 1, rotate: -13 } : undefined}
          transition={{
            delay: delay + 1.1,
            duration: 0.28,
            ease: [0.5, 0, 0.75, 0],
          }}
        >
          {item.mark}
        </motion.span>
      )}
    </div>
  );
}

/* ── Sticky note, handwritten, taped, with a lifted corner ── */
function Sticky({ item }: { item: ProofItem }) {
  return (
    <div className="relative [filter:drop-shadow(0_12px_12px_rgba(0,0,0,0.45))]">
      <Tape className="-top-2.5 left-1/2 z-10 h-5 w-16 -translate-x-1/2 -rotate-[5deg]" />
      <div className="relative bg-[#FFEB8A] px-6 pb-8 pt-6 [clip-path:polygon(0_0,100%_0,100%_calc(100%-26px),calc(100%-26px)_100%,0_100%)]">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
          {item.stamp}
        </span>
        {item.figure && (
          <p className="mt-1 font-hand text-[68px] font-semibold leading-[0.9] text-accent">
            {item.figure}
          </p>
        )}
        <h3 className="font-hand text-[30px] font-semibold leading-tight text-ink">
          {item.title}
        </h3>
        <p className="mt-3 text-[14px] font-semibold leading-snug text-ink-graphite">
          {item.detail}
        </p>
        {/* the curled corner */}
        <span
          aria-hidden
          className="absolute bottom-0 right-0 size-[26px] bg-gradient-to-br from-[#F5DC6A] to-[#F7DF86] shadow-[-2px_-2px_4px_rgba(0,0,0,0.12)]"
        />
      </div>
    </div>
  );
}
