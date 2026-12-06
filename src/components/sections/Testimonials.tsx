"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { testimonials, testimonialsSection } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MiniAvatar } from "@/components/ui/MiniAvatar";
import { SPRING } from "@/lib/motion";
import { pad } from "@/lib/utils";
import { TESTIMONIALS } from "@/config/site";

/** Only the testimonials switched on in src/config/site.ts, with their optional photo and LinkedIn. */
const visible = testimonials
  .map((t) => ({ ...t, ...TESTIMONIALS[t.id] }))
  .filter((t) => !t.hidden);

/** Uploaded photos (Supabase) and files in /public go through the image optimiser; any other host is shown as is. */
const optimisable = (src: string) => src.startsWith("/") || /^https:\/\/[^/]+\.supabase\.co\//.test(src);

const variants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 80 : -80,
    opacity: 0,
    rotate: dir > 0 ? 2 : -2,
  }),
  center: { x: 0, opacity: 1, rotate: 0 },
  exit: (dir: number) => ({
    x: dir > 0 ? -80 : 80,
    opacity: 0,
    rotate: dir > 0 ? -2 : 2,
  }),
};

export function Testimonials() {
  const [[index, dir], setState] = useState<[number, number]>([0, 0]);
  const total = visible.length;
  const t = visible[index];

  const go = useCallback(
    (d: number) => setState(([i]) => [(i + d + total) % total, d]),
    [total],
  );

  // A swipe also fires a click at the end: remember it so the tap-to-advance ignores it.
  const dragged = useRef(false);
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
    window.setTimeout(() => (dragged.current = false), 0);
  };
  const onTap = () => {
    if (dragged.current) return;
    go(1);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  };

  if (!t) return null;

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-title"
      className="relative overflow-hidden py-24 sm:py-32"
    >
      <div className="container">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            id="testimonials-title"
            index="04"
            eyebrow={testimonialsSection.eyebrow}
            headline={testimonialsSection.headline}
          />
          <div className={total > 1 ? "flex items-center gap-3" : "hidden"}>
            <span
              className="mr-2 font-display text-lg text-ink-muted"
              aria-live="polite"
            >
              <span className="text-ink">{pad(index + 1)}</span> / {pad(total)}
            </span>
            <button
              type="button"
              onClick={() => go(-1)}
              className="group inline-flex h-12 items-center gap-2 rounded-[14px] border-[1.5px] border-accent px-5 font-display text-[16px] font-semibold text-accent shadow-[0_3px_0_rgba(31,58,138,0.85)] transition-[transform,box-shadow] duration-200 hover:bg-accent/[0.06] active:translate-y-[2px] active:shadow-[0_1px_0_rgba(31,58,138,0.85)]"
            >
              <ArrowLeft
                aria-hidden
                className="size-4 transition-transform group-hover:-translate-x-0.5"
                strokeWidth={1.75}
              />
              Prev
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="group inline-flex h-12 items-center gap-2 rounded-[14px] bg-accent px-5 font-display text-[16px] font-semibold text-paper-card shadow-[0_3px_0_#14275E] transition-[transform,box-shadow] duration-200 hover:bg-accent-ink active:translate-y-[2px] active:shadow-[0_1px_0_#14275E]"
            >
              Next
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </button>
          </div>
        </div>

        <div
          className="relative mt-14 max-w-4xl rounded-[22px] focus-visible:outline-offset-8"
          role="region"
          aria-roledescription="carousel"
          aria-label="Testimonials (tap a card or use the arrow keys for the next one)"
          tabIndex={0}
          onKeyDown={onKeyDown}
        >
          {/* paper stack behind the active card */}
          <div
            aria-hidden
            className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1.2deg] rounded-[22px] border border-rule bg-paper-card"
          />
          <div
            aria-hidden
            className="kraft absolute inset-0 translate-x-6 translate-y-6 rotate-[2.4deg] rounded-[22px]"
          />

          <div className="relative grid">
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.figure
                key={index}
                custom={dir}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ ...SPRING, restDelta: 0.05, opacity: { duration: 0.3 } }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragStart={() => (dragged.current = true)}
                onDragEnd={onDragEnd}
                onClick={onTap}
                className="ruled-page relative col-start-1 row-start-1 flex min-h-[320px] cursor-pointer select-none flex-col justify-between rounded-[22px] border border-rule-strong p-7 shadow-lift sm:p-10"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${total}`}
              >
                <span
                  aria-hidden
                  className="tape -top-3 left-10 h-7 w-28 -rotate-[4deg]"
                />
                <blockquote className="relative">
                  <span
                    aria-hidden
                    className="block h-10 font-display text-7xl leading-none text-gold"
                  >
                    &ldquo;
                  </span>
                  <p className="relative font-display text-2xl font-medium leading-[1.35] sm:text-[32px]">
                    {t.quote}
                  </p>
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4 border-t border-dashed border-rule-strong pt-6">
                  {t.avatarUrl ? (
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-full ring-2 ring-paper-card shadow-[0_2px_6px_rgba(27,35,51,0.18)]">
                      <Image src={t.avatarUrl} alt="" fill sizes="48px" unoptimized={!optimisable(t.avatarUrl)} className="object-cover" />
                    </span>
                  ) : (
                    <MiniAvatar kind={t.avatar} className="size-12 ring-2 ring-paper-card shadow-[0_2px_6px_rgba(27,35,51,0.18)]" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-xl font-semibold">
                      {t.linkedinUrl ? (
                        <a
                          href={t.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`${t.name} on LinkedIn (opens in a new tab)`}
                          className="underline decoration-rule-strong decoration-2 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                        >
                          {t.name}
                        </a>
                      ) : (
                        t.name
                      )}
                    </span>
                    <span className="block text-[15px] font-semibold text-ink-muted">
                      {[t.role, t.company].filter(Boolean).join(", ")}
                    </span>
                  </span>
                  <span className="shrink-0 self-start rounded-[12px] border-[1.5px] border-accent/25 bg-paper-card px-3 py-1 text-[13px] font-bold text-accent">
                    {t.tag}
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>
        <p
          aria-hidden
          className="mt-14 flex items-center gap-2 font-hand text-[22px] text-ink-muted"
        >
          tap the card for the next one
          <svg viewBox="0 0 60 20" className="h-4 w-12" fill="none">
            <path
              d="M2 12 C 18 4, 36 4, 54 10"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M46 4 L 55 10.5 L 45 15"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </p>
      </div>
    </section>
  );
}
