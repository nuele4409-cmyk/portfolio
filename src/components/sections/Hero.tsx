"use client";

import { HiddenFlake } from "@/holiday/HiddenFlake"; // Holiday Drop
import { Fragment } from "react";
import Image from "next/image";
import { m } from "framer-motion";
import { Download } from "lucide-react";
import { hero, site } from "@/data/portfolio";
import { EASE } from "@/lib/motion";
import { ButtonLink } from "@/components/ui/Button";
import { HighlightSwipe } from "@/components/ui/HighlightSwipe";
import { Annotation } from "@/components/ui/Annotation";
import { Tape } from "@/components/ui/Tape";
import { useIntroReady } from "@/lib/intro";
import { useContact } from "@/components/layout/ContactContext";
import { mailHref } from "@/lib/contact";
import { HERO_PHOTO, HERO_PORTRAIT } from "@/config/site";

/** the new portrait once public/images/hero-portrait.jpg exists (checked at build), else the current one */
const PHOTO = process.env.NEXT_PUBLIC_HAS_HERO_PORTRAIT ? HERO_PORTRAIT : HERO_PHOTO;

/** CSS-driven entrance (runs before hydration, so it never delays LCP) */
const up = (delay: number) => ({
  style: { "--d": `${delay}s` } as React.CSSProperties,
});

/** The highlighter goes over each marked phrase in turn, a short lift of the pen between them. */
const highlights = (() => {
  let at = 1.3;
  return hero.headline.map((h) => {
    if (!h.hl) return { ...h, delay: 0 };
    const out = { ...h, delay: at };
    at += 1.1;
    return out;
  });
})();

export function Hero({ portrait = site.portrait, resumeUrl = hero.secondaryCta.href }: { portrait?: { src: string; alt: string }; resumeUrl?: string }) {
  const ready = useIntroReady();
  const { email } = useContact();
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden pb-10 pt-10 sm:pt-14 lg:pb-14 lg:pt-16">
      <div className="container grid items-center gap-14 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-16 xl:grid-cols-[minmax(0,470px)_1fr] xl:gap-24">
        {/* ── Portrait, pinned to the page ── */}
        <m.div
          data-reveal=""
          className="relative order-last mx-auto w-full max-w-[340px] sm:max-w-[380px] lg:order-none lg:mx-0 lg:max-w-none"
          initial={{ opacity: 0, y: 20, rotate: -4 }}
          animate={ready ? { opacity: 1, y: 0, rotate: -1 } : undefined}
          transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
        >
          <figure className="group relative rounded-[10px] bg-paper-card p-4 pb-20 shadow-lift transition-transform duration-500 ease-editorial hover:rotate-[1.5deg] sm:p-6 sm:pb-24">
            <Tape clear className="-top-5 left-1/2 z-10 h-10 w-36 -translate-x-1/2 -rotate-[3deg]" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-paper-deep">
              {/* 4:5, face centred: drop the photo at public/images/hero-portrait.jpg (src/config/site.ts) */}
              <Image
                src={PHOTO}
                alt={portrait.alt}
                fill
                priority
                // phones get ~2x their 330px width: as sharp to the eye as 3x, and under half the bytes
                sizes="(min-width: 1024px) 470px, (min-width: 640px) 380px, 240px"
                className="object-cover object-center transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
              />
            </div>
            <figcaption className="absolute inset-x-5 bottom-6 font-hand text-[28px] leading-none text-ink sm:inset-x-7 sm:bottom-8">
              {site.nickname}, {new Date().getFullYear()}
              <HiddenFlake id="hero" className="ml-1.5 -translate-y-1" />
            </figcaption>
          </figure>
          <Annotation
            text={hero.annotation}
            arrow="down-left"
            color="crimson"
            delay={2.4}
            className="absolute -right-24 -top-4 hidden sm:flex lg:-right-20"
          />
        </m.div>

        {/* ── Copy ── */}
        <div className="relative">
          <h1 id="hero-title" {...up(0)} className="enter text-display-xl font-semibold">
            {highlights.map((h, i) => (
              <Fragment key={i}>
                {h.hl ? <HighlightSwipe delay={h.delay}>{h.t}</HighlightSwipe> : h.t}
                {h.br && <br />}
              </Fragment>
            ))}
          </h1>

          <div {...up(0.3)} className="enter mt-8 max-w-[36rem] space-y-3 text-[18px] font-medium leading-[1.75] text-ink-graphite sm:text-[19px]">
            {hero.sub.map((s) => (
              <p key={s}>{s}</p>
            ))}
          </div>

          {/* stacked on phones at one shared width; side by side from sm up */}
          <div {...up(0.55)} className="enter mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
            <ButtonLink href={hero.primaryCta.href} size="lg" icon="none" className="w-full sm:w-auto">
              {hero.primaryCta.label}
            </ButtonLink>
            {resumeUrl ? (
              <ButtonLink
                href={resumeUrl}
                size="lg"
                variant="secondary"
                download
                className="w-full sm:w-auto"
                icon={<Download aria-hidden strokeWidth={2} className="size-[18px] transition-transform duration-200 group-hover:translate-y-0.5" />}
              >
                {hero.secondaryCta.label}
              </ButtonLink>
            ) : (
              <ButtonLink href={mailHref(email)} size="lg" variant="secondary" icon="none" className="w-full sm:w-auto">
                Let&apos;s talk
              </ButtonLink>
            )}
          </div>

          {/* every item carries a leading "·"; the row is pulled left by one dot so the dot that starts
              each wrapped line is clipped and only the dots between items show */}
          <div {...up(0.7)} className="enter mt-7 overflow-hidden py-0.5">
            <ul aria-label="At a glance" className="-ml-6 flex flex-wrap items-center gap-y-1.5 text-[15px] font-bold text-ink-graphite">
              {hero.proof.map((item) => (
                <li key={item} className="flex items-center">
                  <span aria-hidden className="w-6 shrink-0 text-center text-ink-pencil">
                    ·
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
