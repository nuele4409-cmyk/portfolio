"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Download } from "lucide-react";
import { hero, site } from "@/data/portfolio";
import { EASE } from "@/lib/motion";
import { ButtonLink } from "@/components/ui/Button";
import { HighlightSwipe } from "@/components/ui/HighlightSwipe";
import { Annotation } from "@/components/ui/Annotation";

/** CSS-driven entrance (runs before hydration, so it never delays LCP) */
const up = (delay: number) => ({
  className: "enter",
  style: { "--d": `${delay}s` } as React.CSSProperties,
});

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden pb-16 pt-10 sm:pt-14 lg:pb-24 lg:pt-16">
      <div className="container grid items-center gap-12 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-16 xl:grid-cols-[minmax(0,430px)_1fr] xl:gap-24">
        {/* ── Portrait ── */}
        <motion.div
          className="relative mx-auto w-full max-w-[380px] lg:mx-0 lg:max-w-none"
          initial={{ opacity: 0, y: 24, rotate: -4 }}
          animate={{ opacity: 1, y: 0, rotate: -1.5 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
        >
          <figure className="group relative origin-bottom rounded-[6px] bg-white p-3 pb-14 shadow-lift ring-1 ring-black/[0.04] transition-transform duration-500 ease-editorial hover:rotate-[1.5deg] sm:p-4 sm:pb-16">
            {/* washi tape */}
            <span
              aria-hidden
              className="absolute -top-4 left-1/2 z-10 h-8 w-28 -translate-x-1/2 rotate-[-4deg] bg-[#E9E4D4]/80 shadow-[0_1px_2px_rgba(0,0,0,0.06)] backdrop-blur-[1px] [clip-path:polygon(3%_0,97%_4%,100%_50%,96%_100%,2%_96%,0_50%)]"
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-paper-deep">
              <Image
                src={site.portrait.src}
                alt={site.portrait.alt}
                fill
                priority
                sizes="(min-width: 1024px) 420px, 380px"
                className="object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
              />
            </div>
            <figcaption className="absolute inset-x-4 bottom-4 flex items-baseline justify-between sm:inset-x-5 sm:bottom-5">
              <span className="font-hand text-2xl text-ink">{site.name.split(" ")[0]}, {new Date().getFullYear()}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">{site.location.split(" ·")[0]}</span>
            </figcaption>
          </figure>
          <Annotation
            text={hero.annotation}
            arrow="down-left"
            delay={1.4}
            className="absolute -right-24 -top-6 hidden sm:flex lg:-right-20"
          />
        </motion.div>

        {/* ── Copy ── */}
        <div className="relative">
          {site.availability.open && (
            <p
              {...up(0.05)}
              className="enter inline-flex items-center gap-2.5 rounded-full border border-rule bg-paper-card py-1.5 pl-3 pr-4 text-[13px] font-medium text-ink-graphite shadow-[0_1px_0_#E5E4DF]"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-pulse-dot rounded-full bg-emerald-500" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              {site.availability.label}
            </p>
          )}

          <h1 id="hero-title" {...up(0)} className="enter mt-6 text-display-xl font-semibold">
            {hero.lead}{" "}
            <HighlightSwipe delay={0.9}>
              <span className="font-serif text-[1.08em] font-normal italic tracking-[-0.02em]">{hero.highlight}</span>
            </HighlightSwipe>{" "}
            {hero.tail}
          </h1>

          <div {...up(0.3)} className="enter mt-7 max-w-[34rem] space-y-3 text-[17px] leading-[1.65] text-ink-graphite sm:text-lg">
            {hero.sub.map((s) => (
              <p key={s}>{s}</p>
            ))}
          </div>

          <div {...up(0.42)} className="enter mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink href={hero.primaryCta.href} size="lg">
              {hero.primaryCta.label}
            </ButtonLink>
            <ButtonLink
              href={hero.secondaryCta.href}
              size="lg"
              variant="secondary"
              download
              icon={<Download aria-hidden strokeWidth={1.75} className="size-4 transition-transform duration-200 group-hover:translate-y-0.5" />}
            >
              {hero.secondaryCta.label}
            </ButtonLink>
          </div>

          <dl {...up(0.55)} className="enter mt-12 grid max-w-lg grid-cols-3 border-t border-rule pt-6">
            {hero.stats.map((s, i) => (
              <div key={s.label} className={i ? "border-l border-rule pl-4 sm:pl-6" : ""}>
                <dt className="label-mono text-[10px] sm:text-[11px]">{s.label}</dt>
                <dd className="mt-1.5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
