import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getProjects } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import { pad, cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";
import { SplitEyebrow } from "@/components/ui/SplitEyebrow";
import { StoreBadge, StoreBadges, projectLinks } from "@/components/ui/StoreBadge";
import { StatusChip } from "@/components/ui/StatusChip";
import { Device, ProjectStage, isDarkHex } from "@/components/mockups/ProjectVisual";
import { PhoneFrame } from "@/components/mockups/Frames";
import { BeforeAfter } from "@/components/work/BeforeAfter";
import { ClosingCTA } from "@/components/sections/ClosingCTA";
import { Annotation } from "@/components/ui/Annotation";
import { Todo } from "@/components/ui/Todo";
import { CbtSimulator } from "@/components/work/demos/CbtSimulator";
import { ReceiptSandbox } from "@/components/work/demos/ReceiptSandbox";
import { caseStudyExtras } from "@/data/portfolio";
import { SHOW_TODOS } from "@/config/site";
import { HiddenFlake } from "@/holiday/HiddenFlake"; // Holiday Drop

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) return {};
  return pageMeta({ title: `${p.title}: ${p.categoryLabel} case study`, description: p.summary, path: `/work/${p.slug}` });
}

/** Notebook chapter: number in the left gutter, content on the page */
/** Phone screens per row: 2 and 4 sit evenly; everything else uses three. */
const PHONE_COLS: Record<number, string> = { 1: "sm:grid-cols-2 sm:max-w-[640px]", 2: "sm:grid-cols-2 sm:max-w-[640px]", 4: "sm:grid-cols-2 lg:grid-cols-4" };

const LG_COLS: Record<number, string> = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" };

function Chapter({
  n,
  title,
  children,
  className,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "grid gap-6 border-t border-rule py-14 md:grid-cols-[180px_1fr] md:gap-10 lg:py-20",
        className,
      )}
      aria-labelledby={`ch-${n}`}
    >
      <div className="md:sticky md:top-28 md:self-start">
        <p className="font-display text-3xl font-semibold text-crimson">
          {pad(n)}
        </p>
        <h2
          id={`ch-${n}`}
          className="mt-1 text-2xl font-semibold md:text-[26px]"
        >
          {title}
        </h2>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function CompareMat({
  children,
  isPhone,
}: {
  children: React.ReactNode;
  isPhone: boolean;
}) {
  return (
    <div
      className={cn(
        "grid-mat flex h-[440px] items-center justify-center sm:h-[560px]",
        isPhone ? "pt-10" : "px-5 sm:px-12",
      )}
    >
      {children}
    </div>
  );
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const projects = await getProjects();
  const i = projects.findIndex((x) => x.slug === slug);
  if (i === -1) notFound();
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  const cs = p.caseStudy;
  // code-only extras: flagship status bar, v1 → v2, engineering notes, demos (src/data/portfolio.ts)
  const x = caseStudyExtras[p.slug] ?? {};
  const engineering = (x.engineering ?? []).filter((e) => !e.todo || SHOW_TODOS);
  const versions = x.versions && x.versions.before && x.versions.after ? x.versions : null;
  const statusBar = (x.statusBar ?? []).filter((s) => s.value || (s.todo && SHOW_TODOS));
  const specs = [
    ["Role", p.role],
    ["Timeline", cs.timeline],
    ["Team", cs.team],
    ["Tools", cs.tools.join(", ")],
  ].filter(([, v]) => v);
  // a pencil sketch compared with itself says nothing, so the slider waits for a screenshot
  const showCompare = Boolean(p.visual.image) || p.visual.screen !== "sketch";
  const showExploration = Boolean(cs.exploration.intro) || cs.exploration.notes.length > 0 || showCompare;
  const isPhone = p.visual.kind === "phone";
  const deviceCls = isPhone ? "w-[230px] sm:w-[260px]" : "w-full max-w-[760px]";
  const gallery = cs.gallery ?? [];
  // chapters are numbered in order; "The screens" only exists when screenshots were added
  let ch = 0;
  const num = () => ++ch;

  return (
    <article>
      {/* ── Header ── */}
      <header className="container pt-10 sm:pt-14">
        <Link
          href="/work"
          className="group inline-flex items-center gap-2 text-sm font-medium text-ink-graphite hover:text-ink"
        >
          <ArrowLeft
            aria-hidden
            className="size-4 transition-transform group-hover:-translate-x-0.5"
            strokeWidth={1.75}
          />
          All work
        </Link>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <SplitEyebrow
              index={pad(i + 1)}
              text={`${p.categoryLabel} · ${p.year}`}
            />
            <h1 className="mt-5 text-[clamp(3rem,9vw,7rem)] font-semibold leading-[0.95] tracking-[-0.02em]">
              {p.title}
            </h1>
            <div className="mt-5 flex items-center gap-3">
              <StatusChip status={p.status} />
              <HiddenFlake id="case-study" />
            </div>
            <p className="mt-5 font-display text-[clamp(1.6rem,3vw,2.4rem)] font-medium leading-tight text-ink-graphite">
              {cs.tagline}
            </p>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-ink-graphite lg:justify-self-end">
            {x.lede || p.summary}
          </p>
        </div>
      </header>

      {/* ── Hero visual ── */}
      <div className="container mt-12">
        <ProjectStage
          project={p}
          priority
          whole={Boolean(p.visual.image)}
          className="h-[460px] sm:h-[600px] lg:h-[720px]"
        />
      </div>

      {/* ── Flagship status bar (in place of the spec table) ── */}
      {statusBar.length > 0 && (
        <div className="container mt-10">
          <dl className={cn("grid gap-px overflow-hidden rounded-2xl border border-rule bg-rule sm:grid-cols-2", LG_COLS[statusBar.length])}>
            {statusBar.map((s, idx) => (
              <div key={s.label} className={cn("bg-paper-card p-5 sm:p-6", idx === 0 && "bg-accent text-paper-card")}>
                <dt className={cn("label-mono", idx === 0 && "text-gold")}>{s.label}</dt>
                <dd className={cn("mt-2 font-display font-semibold leading-snug tracking-tight", idx === 0 ? "text-[30px] leading-none text-gold" : "text-[17px]")}>
                  {s.value ? s.href ? <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4">{s.value}</a> : s.value : <Todo>{s.todo}</Todo>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* ── Spec table ── */}
      <div className={cn("container", statusBar.length ? "mt-5" : "mt-10")}>
        {statusBar.length === 0 && (
        <dl className={cn("grid gap-px overflow-hidden rounded-2xl border border-rule bg-rule sm:grid-cols-2", LG_COLS[specs.length])}>
          {specs.map(([k, v], idx) => (
            <div key={k} className={cn("bg-paper-card p-6", specs.length % 2 === 1 && idx === specs.length - 1 && "sm:col-span-2 lg:col-span-1")}>
              <dt className="label-mono">{k}</dt>
              <dd className="mt-2 font-display text-[17px] font-semibold leading-snug tracking-tight">
                {v}
              </dd>
            </div>
          ))}
        </dl>
        )}
        {projectLinks(p) && (
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <span className="label-mono mr-1">Available on</span>
            <StoreBadges appStoreUrl={p.appStoreUrl} playStoreUrl={p.playStoreUrl} project={p.title} />
            {p.platforms.map((pl) => (
              <StoreBadge key={pl.label} platform={pl} project={p.title} />
            ))}
          </div>
        )}
      </div>

      <div className="container mt-16">
        {/* The screens (optional): shown before the story, so people see the product first */}
        {gallery.length > 0 && (
          <Chapter n={num()} title="The screens">
            {isPhone ? (
              <>
                <ul className={`-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:gap-8 sm:overflow-visible sm:px-0 ${PHONE_COLS[gallery.length] ?? "sm:grid-cols-3"}`}>
                  {gallery.map((g, k) => (
                    <Reveal as="li" key={g.src} delay={(k % 4) * 0.06} className="w-[64vw] max-w-[250px] shrink-0 snap-center sm:w-auto sm:max-w-none">
                      <PhoneFrame bare bg={p.visual.palette.bg} dark={isDarkHex(p.visual.palette.bg)}>
                        <Image src={g.src} alt={g.caption || `${p.title}, screen ${k + 1}`} fill sizes={gallery.length === 4 ? "(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 64vw" : "(min-width: 640px) 28vw, 64vw"} className="object-cover object-top" />
                      </PhoneFrame>
                      {g.caption && <p className="mt-3 text-center font-hand text-[20px] leading-6 text-ink">{g.caption}</p>}
                    </Reveal>
                  ))}
                </ul>
                {gallery.length > 1 && <p className="label-mono mt-2 text-center sm:hidden">Swipe for more screens</p>}
              </>
            ) : (
            <ul className="grid items-start gap-8 sm:grid-cols-2">
              {gallery.map((g, k) => (
                <Reveal
                  as="li"
                  key={g.src}
                  delay={(k % 4) * 0.05}
                  className=""
                >
                  <figure
                    className="relative bg-white p-2.5 pb-3 shadow-[0_14px_24px_-14px_rgba(27,35,51,0.45)]"
                    style={{ rotate: `${[-1.2, 0.9, -0.6, 1.3][k % 4]}deg` }}
                  >
                    <span
                      aria-hidden
                      className="tape absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-[3deg]"
                    />
                    <Image
                      src={g.src}
                      alt={g.caption || `${p.title}, image ${k + 1}`}
                      width={1200}
                      height={900}
                      sizes="(min-width: 640px) 45vw, 92vw"
                      className="h-auto w-full bg-paper-deep"
                    />
                    {g.caption && (
                      <figcaption className="mt-2 px-1 font-hand text-[20px] leading-6 text-ink">
                        {g.caption}
                      </figcaption>
                    )}
                  </figure>
                </Reveal>
              ))}
            </ul>
            )}
          </Chapter>
        )}

        {/* 01 Problem */}
        {cs.problem.length > 0 && (
          <Chapter n={num()} title="The problem">
            <Reveal className="max-w-2xl space-y-5">
              {cs.problem.map((para, k) => (
                <p
                  key={k}
                  className={
                    k === 0
                      ? "font-display text-2xl font-medium leading-snug tracking-tight sm:text-[28px]"
                      : "text-lg leading-relaxed text-ink-graphite"
                  }
                >
                  {para}
                </p>
              ))}
            </Reveal>
          </Chapter>
        )}

        {/* 02 Exploration */}
        {showExploration && (
        <Chapter n={num()} title="Working it out">
          {cs.exploration.intro && (
            <Reveal className="mb-8">
              <p className="max-w-2xl text-lg leading-relaxed text-ink-graphite">
                {cs.exploration.intro}
              </p>
            </Reveal>
          )}
          {cs.exploration.notes.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cs.exploration.notes.map((n, k) => (
              <Reveal
                as="li"
                key={n.title}
                delay={k * 0.06}
                className="index-card p-6"
              >
                <p className="font-display text-xl font-semibold text-crimson">
                  {String.fromCharCode(65 + k)}.
                </p>
                <h3 className="mt-3 text-lg font-semibold tracking-tight">
                  {n.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-graphite">
                  {n.body}
                </p>
              </Reveal>
            ))}
          </ul>
          )}
          {showCompare && (
          <Reveal className={cs.exploration.intro || cs.exploration.notes.length ? "mt-10" : ""}>
            <div className="rounded-[24px] border border-rule bg-paper-card p-2 shadow-paper">
              <BeforeAfter
                before={
                  <CompareMat isPhone={isPhone}>
                    <Device project={p} wireframe className={deviceCls} />
                  </CompareMat>
                }
                after={
                  <CompareMat isPhone={isPhone}>
                    <Device project={p} className={deviceCls} />
                  </CompareMat>
                }
              />
            </div>
            <p className="label-mono mt-4 text-center">
              {/* "shipped" only once it's out; until launch the right-hand side is the final design */}
              Drag to compare · wireframe →{" "}
              {/coming|release|soon|waitlist/i.test(p.status ?? "") ? "final" : "shipped"}
            </p>
          </Reveal>
          )}
          {versions ? (
            <Reveal className="mt-10">
              <div className="rounded-[24px] border border-rule bg-paper-card p-2 shadow-paper">
                <BeforeAfter
                  beforeLabel={versions.beforeLabel}
                  afterLabel={versions.afterLabel}
                  before={<div className="relative aspect-[16/10] bg-paper-deep"><Image src={versions.before} alt="" fill sizes="(min-width: 1024px) 900px, 100vw" className="object-cover object-top" /></div>}
                  after={<div className="relative aspect-[16/10] bg-paper-deep"><Image src={versions.after} alt="" fill sizes="(min-width: 1024px) 900px, 100vw" className="object-cover object-top" /></div>}
                />
              </div>
              <p className="label-mono mt-4 text-center">Drag to compare · {versions.beforeLabel} → {versions.afterLabel}</p>
            </Reveal>
          ) : x.versions ? (
            <p className="mt-8">
              <Todo>v1 → v2 slider: {x.versions.todo}</Todo>
            </p>
          ) : null}
        </Chapter>
        )}


        {/* Decisions */}
        {cs.decisions.length > 0 && (
          <Chapter n={num()} title="Decisions that mattered">
            <ol className="divide-y divide-rule border-y border-rule">
              {cs.decisions.map((d, k) => (
                <Reveal
                  as="li"
                  key={d.title}
                  delay={k * 0.05}
                  className="grid gap-2 py-6 sm:grid-cols-[48px_1fr_1.3fr] sm:gap-6"
                >
                  <span className="font-display text-xl font-semibold text-crimson/70">
                    {pad(k + 1)}
                  </span>
                  <h3 className="text-xl font-semibold tracking-tight">
                    {d.title}
                  </h3>
                  <p className="text-[16px] leading-relaxed text-ink-graphite">
                    {d.body}
                  </p>
                </Reveal>
              ))}
            </ol>
          </Chapter>
        )}

        {/* 04 Results */}
        {(cs.results.length > 0 || cs.quote) && (
          <Chapter n={num()} title={x.resultsTitle ?? "What changed"}>
            {cs.results.length > 0 && (
              <dl className={cn("grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-rule bg-rule", LG_COLS[Math.min(4, cs.results.length)] ?? "lg:grid-cols-4", cs.results.length % 2 === 1 && "[&>*:last-child]:col-span-2 lg:[&>*:last-child]:col-span-1")}>
                {cs.results.map((r) => (
                  <div
                    key={r.label}
                    className="flex flex-col-reverse bg-paper-card p-6 sm:p-8"
                  >
                    <dt className="mt-3 text-[15px] text-ink-graphite">
                      {r.label}
                    </dt>
                    <dd className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-none text-accent">
                      {r.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {SHOW_TODOS && (x.outcomesTodo ?? []).length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {x.outcomesTodo!.map((o) => (
                  <li key={o}>
                    <Todo>outcome metric: {o}</Todo>
                  </li>
                ))}
              </ul>
            )}
            {cs.quote && (
              <Reveal>
                <figure className="ruled-page mt-10 rounded-2xl border border-rule p-8 sm:p-10">
                  <blockquote className="font-display text-[clamp(1.6rem,3vw,2.3rem)] font-medium leading-snug">
                    &ldquo;{cs.quote.text}&rdquo;
                  </blockquote>
                  <figcaption className="mt-5 text-sm text-ink-muted">
                    <span className="font-semibold text-ink">
                      {cs.quote.author}
                    </span>
                    {cs.quote.role && <> — {cs.quote.role}</>}
                  </figcaption>
                </figure>
              </Reveal>
            )}
          </Chapter>
        )}

        {/* Under the hood: engineering notes, then a demo to try */}
        {(engineering.length > 0 || x.demo) && (
          <Chapter n={num()} title="Under the hood">
            {engineering.length > 0 && (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {engineering.map((e, k) => (
                  <Reveal as="li" key={e.title} delay={(k % 3) * 0.06} className="index-card p-6">
                    <p className="font-display text-xl font-semibold text-crimson">{String.fromCharCode(65 + k)}.</p>
                    <h3 className="mt-3 text-lg font-semibold tracking-tight">{e.title}</h3>
                    {e.body ? <p className="mt-2 text-[15px] leading-relaxed text-ink-graphite">{e.body}</p> : <Todo className="mt-2">how this works, in a sentence or two</Todo>}
                  </Reveal>
                ))}
              </ul>
            )}
            {x.demo && (
              <div className={engineering.length ? "mt-12" : ""}>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                  <h3 className="font-display text-[24px] font-semibold leading-tight">{x.demo === "cbt" ? "Try a three-question mock" : "Try the receipt maths"}</h3>
                  <Annotation text={x.demo === "cbt" ? "try it — works offline →" : "try it — change a number →"} arrow="none" color="crimson" className="w-fit" />
                </div>
                {x.demo === "cbt" ? <CbtSimulator /> : <ReceiptSandbox />}
              </div>
            )}
          </Chapter>
        )}
      </div>

      {/* ── Next project ── */}
      <nav aria-label="Next project" className="container mt-6">
        <Link href={`/work/${next.slug}`} className="group block">
          <div className="kraft grid items-center gap-6 overflow-hidden rounded-[28px] p-3 shadow-paper transition-shadow duration-300 group-hover:shadow-lift md:grid-cols-[1fr_1.1fr]">
            <div className="p-5 sm:p-8">
              <p className="label-mono">Next project →</p>
              <p className="mt-4 text-display-lg font-semibold">{next.title}</p>
              <p className="mt-3 max-w-sm text-ink-graphite">{next.summary}</p>
              <span className="mt-6 inline-flex items-center gap-2 font-display font-semibold">
                Read case study
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform group-hover:translate-x-1"
                  strokeWidth={1.75}
                />
              </span>
            </div>
            <ProjectStage project={next} className="h-[300px] sm:h-[380px]" />
          </div>
        </Link>
      </nav>

      <ClosingCTA />
    </article>
  );
}
