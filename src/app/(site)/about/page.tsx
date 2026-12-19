import type { Metadata } from "next";
import Image from "next/image";
import { Download } from "lucide-react";
import { about, site } from "@/data/portfolio";
import { DropIn, Reveal, WriteOn } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Tape } from "@/components/ui/Tape";
import { Squiggle } from "@/components/ui/Squiggle";
import { ScribbleUnderline } from "@/components/ui/HighlightSwipe";
import { Spread } from "@/components/about/Notebook";
import { Toolkit } from "@/components/sections/Toolkit";
import { Principles } from "@/components/sections/Principles";
import { ClosingCTA } from "@/components/sections/ClosingCTA";
import { getContact, getMedia } from "@/lib/content";
import { mailHref, waHref } from "@/lib/contact";
import { pageMeta } from "@/lib/seo";
import { MessageCircle } from "lucide-react";
import { ABOUT_PORTRAIT } from "@/config/site";

export const metadata: Metadata = pageMeta({ title: `About ${site.nickname.replace(/\s*𓃵/u, "")}`, description: about.intro, path: "/about" });

const [lead, ...rest] = about.headline.split(",");

export default async function AboutPage() {
  const [media, { email, whatsapp }] = await Promise.all([getMedia(), getContact()]);
  return (
    <>
      {/* ── Spread 1: who I am ── */}
      <section className="container pb-14 pt-10 sm:pt-14">
        {/* CSS entrance (not JS) so the h1 paints immediately */}
        <div className="enter">
          <Spread
            pages={[1, 2]}
            turn
            labelledBy="about-title"
            left={
              <>
                <p className="font-hand text-[24px] font-semibold leading-8 text-crimson">About me —</p>
                <h1 id="about-title" className="mt-4 text-[clamp(2.4rem,4.2vw,3.6rem)] font-semibold leading-[1.05] tracking-[-0.015em]">
                  {lead},{" "}
                  <span className="highlight-mark">{rest.join(",").trim()}</span>
                </h1>
                <p className="mt-8 font-display text-[21px] font-medium leading-8 text-ink sm:text-[22px]">{about.intro}</p>
                <div className="mt-8 space-y-8 text-[17px] font-medium leading-8 text-ink-graphite">
                  {about.story.map((s) => (
                    <p key={s}>{s}</p>
                  ))}
                </div>
                <p className="relative mt-10 inline-block font-hand text-[40px] font-semibold leading-none text-accent">
                  — {site.nickname}
                  <Squiggle className="absolute -bottom-2 left-6 h-2.5 w-[80%]" />
                </p>
              </>
            }
            right={
              <div className="flex flex-col gap-10">
                <div className="flex flex-col-reverse gap-8 sm:flex-row sm:items-start sm:justify-between">
                  {/* handwritten quick facts */}
                  <div className="min-w-0 flex-1">
                    <p className="font-hand text-[24px] font-semibold leading-8 text-crimson">Quick facts</p>
                    <dl className="mt-4">
                      {about.facts.map((f) => (
                        <div key={f.label} className="py-[3px]">
                          <dt className="text-[12px] font-bold uppercase leading-[26px] tracking-[0.16em] text-ink-muted">{f.label}</dt>
                          <dd className="font-hand text-[25px] font-semibold leading-8 text-ink">{f.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  {/* taped photo */}
                  <figure className="relative mx-auto w-[200px] shrink-0 rotate-[3deg] bg-white p-2.5 pb-10 shadow-[0_14px_22px_-12px_rgba(27,35,51,0.5)] transition-transform duration-500 ease-editorial hover:rotate-0 sm:mx-0 sm:w-[210px]">
                    <Tape clear className="-top-3 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-[4deg]" />
                    <div className="relative aspect-[4/5] overflow-hidden bg-paper-deep">
                      <Image src={process.env.NEXT_PUBLIC_HAS_ABOUT_PORTRAIT ? ABOUT_PORTRAIT : media.portrait.src} alt={media.portrait.alt} fill sizes="210px" className="object-cover" />
                    </div>
                    <figcaption className="absolute bottom-2 left-3 font-hand text-[21px] text-ink">
                      {site.nickname}, {new Date().getFullYear()}
                    </figcaption>
                  </figure>
                </div>

                <div className="flex flex-wrap gap-3">
                  <ButtonLink href={mailHref(email)} size="lg" sketched icon="none">
                    Let&apos;s talk
                  </ButtonLink>
                  {whatsapp && (
                    <ButtonLink href={waHref(whatsapp)} size="lg" variant="secondary" icon={<MessageCircle aria-hidden strokeWidth={2} className="size-[18px]" />}>
                      WhatsApp
                    </ButtonLink>
                  )}
                  {media.resumeUrl && (
                    <ButtonLink
                      href={media.resumeUrl}
                      download
                      variant="secondary"
                      size="lg"
                      icon={<Download aria-hidden strokeWidth={1.75} className="size-4 transition-transform group-hover:translate-y-0.5" />}
                    >
                      Download résumé
                    </ButtonLink>
                  )}
                </div>
              </div>
            }
          />
        </div>
      </section>

      {/* ── Spread 2: where I've been ── */}
      <section className="container py-14">
        <Reveal y={24}>
          <Spread
            pages={[3, 4]}
            labelledBy="timeline-title"
            left={
              <>
                <DropIn>
                  <h2 id="timeline-title" className="relative inline-block text-[clamp(2.2rem,3.6vw,3rem)] font-semibold leading-tight">
                    <WriteOn>Where I&apos;ve been</WriteOn>
                    <ScribbleUnderline delay={1.3} className="absolute -bottom-2 left-0 h-3 w-full text-gold" />
                  </h2>
                </DropIn>
                <ol className="mt-10">
                  {about.timeline.map((t) => (
                    <Reveal as="li" key={t.title + t.year} className="relative pb-8">
                      {/* the year sits out in the margin */}
                      <span className="absolute -left-[60px] top-0 font-hand text-[24px] font-semibold leading-8 text-crimson sm:-left-[84px]">{t.year}</span>
                      <h3 className="font-display text-[22px] font-semibold leading-8">{t.title}</h3>
                      <p className="font-hand text-[22px] leading-8 text-accent">{t.place}</p>
                      <p className="text-[16px] font-medium leading-8 text-ink-graphite">{t.detail}</p>
                    </Reveal>
                  ))}
                </ol>
              </>
            }
            right={
              <div className="flex flex-col gap-12">
                <div>
                  <p className="font-hand text-[24px] font-semibold leading-8 text-crimson">Schooling</p>
                  <ul className="mt-4">
                    {about.education.map((e) => (
                      <li key={e.title} className="relative">
                        <span className="absolute -left-[60px] top-0 font-hand text-[24px] font-semibold leading-8 text-crimson sm:-left-[84px] lg:-left-[92px]">
                          {e.year}
                        </span>
                        <h3 className="font-display text-[22px] font-semibold leading-8">{e.title}</h3>
                        <p className="font-hand text-[22px] leading-8 text-accent">{e.place}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="font-hand text-[24px] font-semibold leading-8 text-crimson">Currently</p>
                  <ul className="mt-4 space-y-2">
                    {about.now.map((n, i) => (
                      <li key={n} className="flex items-start gap-3 font-hand text-[24px] leading-8 text-ink">
                        <span aria-hidden className="mt-[7px] grid size-[18px] shrink-0 place-items-center rounded-[3px] border-2 border-ink/70">
                          {i === 0 && (
                            <svg viewBox="0 0 20 16" className="-mt-1 ml-1 h-4 w-5 text-crimson" fill="none">
                              <path d="M2 9.5c1.6.6 3 2.2 4.3 4.3C9 8.4 12.8 4.4 18 2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                            </svg>
                          )}
                        </span>
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>

                {email && <div className="relative w-fit max-w-[280px] rotate-[-3deg] bg-[#FFEB8A] px-5 pb-5 pt-6 shadow-[0_12px_18px_-10px_rgba(27,35,51,0.5)]">
                  <Tape className="-top-3 left-1/2 h-5 w-14 -translate-x-1/2 rotate-[4deg]" />
                  <p className="font-hand text-[24px] font-semibold leading-7 text-ink">Say hi, I read every email:</p>
                  <a href={`mailto:${email}`} className="mt-2 block break-all text-[15px] font-bold text-accent underline decoration-gold decoration-2 underline-offset-4 hover:decoration-accent">
                    {email}
                  </a>
                </div>}
              </div>
            }
          />
        </Reveal>
      </section>

      <Toolkit />
      <Principles />
      <ClosingCTA />
    </>
  );
}
