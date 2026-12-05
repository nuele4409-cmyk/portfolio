import type { Metadata } from "next";
import Image from "next/image";
import { Download } from "lucide-react";
import { about, site } from "@/data/portfolio";
import { SplitEyebrow } from "@/components/ui/SplitEyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Toolkit } from "@/components/sections/Toolkit";
import { Principles } from "@/components/sections/Principles";
import { ClosingCTA } from "@/components/sections/ClosingCTA";

export const metadata: Metadata = {
  title: "About",
  description: about.intro,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <section className="container pb-20 pt-14 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
          <div>
            <SplitEyebrow index="00" text="About" />
            <h1 className="mt-6 text-display-xl font-semibold">
              {about.headline.split(",")[0]},{" "}
              <span className="font-serif font-normal italic tracking-[-0.02em]">{about.headline.split(",").slice(1).join(",").trim()}</span>
            </h1>
            <p className="mt-8 max-w-2xl font-display text-2xl font-medium leading-snug tracking-tight text-ink">{about.intro}</p>
            <div className="mt-6 max-w-2xl space-y-4 text-lg leading-relaxed text-ink-graphite">
              {about.story.map((s) => (
                <p key={s}>{s}</p>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink
                href={site.resumeUrl}
                download
                size="lg"
                icon={<Download aria-hidden strokeWidth={1.75} className="size-4 transition-transform group-hover:translate-y-0.5" />}
              >
                Download resume
              </ButtonLink>
              <ButtonLink href={site.calendarUrl} variant="secondary" size="lg" icon="external">
                Book a call
              </ButtonLink>
            </div>
          </div>

          <aside className="flex flex-col gap-8">
            <figure className="relative mx-auto w-full max-w-[360px] rotate-[1.5deg] rounded-[6px] bg-white p-3 pb-12 shadow-lift ring-1 ring-black/[0.04] transition-transform duration-500 ease-editorial hover:rotate-0 lg:mx-0">
              <span aria-hidden className="absolute -top-3 right-8 h-7 w-24 rotate-[6deg] bg-[#E9E4D4]/80" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-paper-deep">
                <Image src={site.portrait.src} alt={site.portrait.alt} fill sizes="360px" className="object-cover" />
              </div>
              <figcaption className="absolute bottom-3 left-4 font-hand text-2xl">{site.location.split(" ·")[0]}</figcaption>
            </figure>
            <div className="index-card p-6">
              <p className="label-mono">Currently</p>
              <ul className="mt-4 space-y-3">
                {about.now.map((n) => (
                  <li key={n} className="flex gap-3 text-[15px] text-ink-graphite">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section aria-labelledby="timeline-title" className="container py-16">
        <SplitEyebrow index="01" text="Timeline" />
        <h2 id="timeline-title" className="mt-5 text-display-md font-semibold">
          Where I&apos;ve been.
        </h2>
        <ol className="mt-10 border-t border-ink/80">
          {[...about.timeline, ...about.education.map((e) => ({ ...e, detail: "Education" }))].map((t, i) => (
            <Reveal
              as="li"
              key={t.title + t.year}
              delay={i * 0.05}
              className="group grid gap-2 border-b border-rule py-6 transition-colors hover:bg-paper-tint sm:grid-cols-[120px_1fr_1fr] sm:gap-6 sm:px-3"
            >
              <span className="font-mono text-sm text-accent">{t.year}</span>
              <div>
                <h3 className="text-xl font-semibold tracking-tight">{t.title}</h3>
                <p className="text-ink-muted">{t.place}</p>
              </div>
              <p className="text-[15px] leading-relaxed text-ink-graphite">{t.detail}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <Toolkit />
      <Principles />
      <ClosingCTA />
    </>
  );
}
