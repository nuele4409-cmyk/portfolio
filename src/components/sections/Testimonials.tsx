"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { projects, testimonials, testimonialsSection } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Monogram } from "@/components/ui/Monogram";
import { Todo } from "@/components/ui/Todo";
import { pad } from "@/lib/utils";
import { TESTIMONIALS } from "@/config/site";

/** Only the testimonials switched on in src/config/site.ts, with their optional photo and LinkedIn. */
const visible = testimonials
  .map((t) => ({ ...t, ...TESTIMONIALS[t.id], built: projects.find((p) => p.slug === t.project) }))
  .filter((t) => !t.hidden);

/** Uploaded photos (Supabase) and files in /public go through the image optimiser; any other host is shown as is. */
const optimisable = (src: string) => src.startsWith("/") || /^https:\/\/[^/]+\.supabase\.co\//.test(src);

/** each index card rests at its own small angle */
const TILT = [-1.2, 0.9, -0.6, 1.1, -0.9];

/**
 * Lined index cards in a row: three side by side on desktop, two on tablets, one on phones.
 * The row scrolls sideways (swipe, trackpad or the Prev / Next buttons) to reach the rest;
 * the counter shows the first card in view.
 */
export function Testimonials() {
  const row = useRef<HTMLUListElement>(null);
  const [first, setFirst] = useState(0);
  const [perView, setPerView] = useState(1);
  const total = visible.length;

  // which card is first in view, and how many fit, from the row's scroll position
  const measure = useCallback(() => {
    const el = row.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
    setFirst(Math.min(total - 1, Math.round(el.scrollLeft / step)));
    setPerView(Math.max(1, Math.round((el.clientWidth + 1) / step)));
  }, [total]);

  useEffect(() => {
    measure();
    const el = row.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [measure]);

  const go = (d: number) => {
    const el = row.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
    const last = Math.max(0, total - perView);
    // past either end, wrap round to the other
    const next = first + d > last ? 0 : first + d < 0 ? last : first + d;
    el.scrollTo({ left: next * step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  if (!total) return null;
  const lastInView = Math.min(total, first + perView);
  const scrolls = total > perView;

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="relative overflow-hidden py-12 sm:py-16">
      <div className="container">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeader id="testimonials-title" index="04" eyebrow={testimonialsSection.eyebrow} headline={testimonialsSection.headline} />
          <div className={scrolls ? "flex items-center gap-3" : "hidden"}>
            <span className="mr-2 font-display text-lg tabular-nums text-ink-muted" aria-live="polite">
              <span className="text-ink">
                {pad(first + 1)}
                {perView > 1 && `–${pad(lastInView)}`}
              </span>{" "}
              / {pad(total)}
            </span>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous testimonial"
              className="group inline-flex h-12 items-center gap-2 rounded-[14px] border-[1.5px] border-accent px-5 font-display text-[16px] font-semibold text-accent shadow-[0_3px_0_rgba(31,58,138,0.85)] transition-[transform,box-shadow] duration-200 hover:bg-accent/[0.06] active:translate-y-[2px] active:shadow-[0_1px_0_rgba(31,58,138,0.85)]"
            >
              <ArrowLeft aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={1.75} />
              Prev
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next testimonial"
              className="group inline-flex h-12 items-center gap-2 rounded-[14px] bg-accent px-5 font-display text-[16px] font-semibold text-paper-card shadow-[0_3px_0_#14275E] transition-[transform,box-shadow] duration-200 hover:bg-accent-ink active:translate-y-[2px] active:shadow-[0_1px_0_#14275E]"
            >
              Next
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* the padding gives the tilted cards and their tape room inside the scroll box */}
        <ul
          ref={row}
          role="list"
          aria-label="Testimonials"
          tabIndex={scrolls ? 0 : undefined}
          className="-mx-5 mt-8 flex snap-x snap-mandatory gap-x-6 overflow-x-auto scroll-px-5 px-5 pb-10 pt-8 [scrollbar-width:none] focus-visible:outline-offset-4 md:-mx-3 md:scroll-px-3 md:px-3 lg:gap-x-7 [&::-webkit-scrollbar]:hidden"
        >
          {visible.map((t, i) => (
            <li
              key={t.id}
              className="w-[86%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3.5rem)/3)]"
              aria-label={`${i + 1} of ${total}`}
            >
              <figure
                className="relative flex h-full flex-col rounded-[14px] bg-paper-card border border-rule-strong px-6 pb-6 pt-7 shadow-[0_16px_26px_-18px_rgba(27,35,51,0.6)] transition-transform duration-500 ease-editorial hover:rotate-0"
                style={{ rotate: `${TILT[i % TILT.length]}deg` }}
              >
                <span aria-hidden className="tape -top-3 left-8 h-6 w-24 -rotate-[4deg]" />
                <blockquote className="relative flex-1">
                  <span aria-hidden className="block h-8 font-display text-6xl leading-none text-gold">
                    &ldquo;
                  </span>
                  {/* the card's ruling is drawn under the quote itself: one rule per 32px line of text */}
                  <p
                    className="relative pb-px font-display text-[19px] font-medium leading-[32px] text-ink sm:text-[20px]"
                    style={{ backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 31px, #D3DBE8 31px, #D3DBE8 32px)" }}
                  >
                    {t.quote}
                  </p>
                </blockquote>

                <div className="mt-6 flex min-h-[28px] flex-wrap items-center gap-2">
                  {t.built ? (
                    <Link
                      href={`/work/${t.built.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-accent/30 bg-paper-card px-3 py-1 text-[13px] font-bold text-accent transition-colors hover:border-accent"
                    >
                      Built: {t.built.title}
                      <ArrowRight aria-hidden strokeWidth={2} className="size-3.5" />
                    </Link>
                  ) : (
                    <Todo>Built: project for {t.company}</Todo>
                  )}
                </div>

                <figcaption className="mt-5 flex items-center gap-3.5 border-t border-dashed border-rule-strong pt-5">
                  {t.avatarUrl ? (
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-full ring-2 ring-paper-card shadow-[0_2px_6px_rgba(27,35,51,0.18)]">
                      <Image src={t.avatarUrl} alt="" fill sizes="48px" unoptimized={!optimisable(t.avatarUrl)} className="object-cover" />
                    </span>
                  ) : (
                    <Monogram name={t.name} className="size-12 text-[17px] ring-2 ring-paper-card shadow-[0_2px_6px_rgba(27,35,51,0.18)]" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[18px] font-semibold leading-snug">
                      {t.linkedinUrl ? (
                        <a
                          href={t.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${t.name} on LinkedIn (opens in a new tab)`}
                          className="underline decoration-rule-strong decoration-2 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                        >
                          {t.name}
                        </a>
                      ) : (
                        t.name
                      )}
                    </span>
                    <span className="block text-[14px] font-semibold leading-snug text-ink-muted">{[t.role, t.company].filter(Boolean).join(", ")}</span>
                  </span>
                  <span className="shrink-0 self-start rounded-[12px] border-[1.5px] border-accent/25 bg-paper-card px-2.5 py-0.5 text-[12px] font-bold text-accent">
                    {t.tag}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        {scrolls && (
          <p aria-hidden className="-mt-4 flex items-center gap-2 font-hand text-[22px] text-ink-muted">
            swipe for more
            <svg viewBox="0 0 60 20" className="h-4 w-12" fill="none">
              <path d="M2 12 C 18 4, 36 4, 54 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M46 4 L 55 10.5 L 45 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </p>
        )}
      </div>
    </section>
  );
}
