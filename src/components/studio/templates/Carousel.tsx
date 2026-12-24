"use client";

import type { CSSProperties, ReactNode } from "react";
import { HandCheck } from "@/components/ui/HandCheck";
import { site } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import { ClothBoard, contentBox, Mat, ThemeProvider, useDark, useTheme, Device, FitBox, FitTitle, HandNote, Kicker, LinkChip, NotebookPage, PageMarker, PostCanvas, rich, Signature, Sub, Ticket, useSize, VisualBox } from "../kit";
import { fitFrame } from "../geometry";
import type { Post, Shot, Theme } from "../model";
import { titleSpec } from "./parts";
import { PairVisual } from "./BeforeAfter";
import { FieldHead, fieldNotes, SketchStage } from "./SketchFinal";

/* ───────────────────────── which slides ───────────────────────── */

export type SlideKind = "cover" | "problem" | "sketch" | "how" | "screen" | "features" | "built" | "results" | "cta";
export type SlideDef = { id: string; kind: SlideKind; label: string; shot?: Shot };

const filled = (s?: string) => Boolean(s?.trim());

/** The screens that get a slide each: every screenshot with a caption (all of them if none has one), six at most. */
export function carouselShots(post: Post) {
  const captioned = post.shots.filter((s) => filled(s.caption));
  return (captioned.length ? captioned : post.shots).slice(0, 6);
}

/** Every slide this post can have, in story order. A slide with nothing to say is left out. */
export function allSlides(post: Post): SlideDef[] {
  const list: SlideDef[] = [{ id: "cover", kind: "cover", label: "Cover" }];
  if (filled(post.problem)) list.push({ id: "problem", kind: "problem", label: "Problem" });
  if (post.shots[0]) list.push({ id: "sketch", kind: "sketch", label: "Sketch to final" });
  if (filled(post.solution) || post.steps?.some(filled)) list.push({ id: "how", kind: "how", label: "How it works" });
  carouselShots(post).forEach((shot, i) => list.push({ id: `screen:${shot.id}`, kind: "screen", label: `Screen ${i + 1}`, shot }));
  if (post.features?.some((f) => filled(f.title))) list.push({ id: "features", kind: "features", label: "Features" });
  if (filled(post.role) || filled(post.team) || filled(post.tools)) list.push({ id: "built", kind: "built", label: "Built by" });
  if (post.results.some((r) => filled(r.value) || filled(r.label))) list.push({ id: "results", kind: "results", label: "Results" });
  list.push({ id: "cta", kind: "cta", label: "Call to action" });
  return list;
}

/** The short carousel: cover, problem, sketch to final, two screens, call to action. */
const inShort = (list: SlideDef[]) => {
  const screens = list.filter((s) => s.kind === "screen").slice(0, 2);
  return list.filter((s) => ["cover", "problem", "sketch", "cta"].includes(s.kind) || screens.includes(s));
};

/**
 * Every slide of this version (full or short), in your order: slides you've moved keep the place you
 * gave them; one that's new since (a screenshot added) comes in after the slide it follows in the story.
 */
export function orderedSlides(post: Post): SlideDef[] {
  const story = post.length === "short" ? inShort(allSlides(post)) : allSlides(post);
  const order = post.slideOrder ?? [];
  if (!order.length) return story;
  const out = order.map((id) => story.find((s) => s.id === id)).filter((s): s is SlideDef => Boolean(s));
  story.forEach((s, i) => {
    if (out.includes(s)) return;
    const before = story.slice(0, i).reverse().find((x) => out.includes(x));
    out.splice(before ? out.indexOf(before) + 1 : 0, 0, s);
  });
  return out;
}

/** The slides that export: this version's, in your order, minus the ones switched off (never none). */
export function carouselSlides(post: Post): SlideDef[] {
  const all = orderedSlides(post);
  const hidden = post.hiddenSlides ?? [];
  const on = all.filter((s) => !hidden.includes(s.id));
  return on.length ? on : all.slice(0, 1);
}

/* ───────────────────────── page ───────────────────────── */

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Header row (kicker left, page number right), the slide's own room below it, the signature at the bottom. */
function Page({ post, n, kicker, theme, children }: { post: Post; n: number; kicker: ReactNode; theme?: Theme; children: (box: { w: number; h: number }) => ReactNode }) {
  const s = useSize();
  const k = s.k;
  const c = contentBox(s);
  const head = 64 * k;
  const gap = 30 * k;
  const own = useTheme();
  return (
    <ThemeProvider value={theme ?? own}>
      <PostCanvas>
        <div className="absolute flex items-center justify-between" style={{ left: c.x, top: c.y, width: c.w, height: head, gap: 24 * k }}>
          <Kicker className="min-w-0">{kicker}</Kicker>
          <PageMarker n={n} className="shrink-0" style={{ width: 230 * k }} />
        </div>
        <div className="absolute" style={{ left: c.x, top: c.y + head + gap, width: c.w, height: c.h - head - gap }}>
          {children({ w: c.w, h: c.h - head - gap })}
        </div>
        <Signature post={post} />
      </PostCanvas>
    </ThemeProvider>
  );
}

/** Phones (and tall screenshots) stand beside the words on every size but the story; wide screens go beside them only on landscape. */
function useSideBySide(post: Post, shot?: Shot) {
  const s = useSize();
  if (s.id === "landscape") return true;
  if (s.id === "story") return false;
  const tall = post.frame === "phone" || (post.frame === "none" && !!shot && shot.h > shot.w);
  return tall;
}

/** The screen as big as its box allows; on the cream page it sits on the kraft mat. */
function BigScreen({ post, shot, className, style }: { post: Post; shot?: Shot; className?: string; style?: CSSProperties }) {
  const s = useSize();
  const paper = useTheme() === "paper";
  const visual = (box: { w: number; h: number }) => (shot ? <Device frame={post.frame} rect={fitFrame(post.frame, box, { shot })} shot={shot} post={post} /> : null);
  if (paper)
    return (
      <Mat className={cn("min-h-0 min-w-0", className)} style={{ padding: 28 * s.k, ...style }}>
        <VisualBox className="h-full w-full">{visual}</VisualBox>
      </Mat>
    );
  return (
    <VisualBox className={className} style={style}>
      {visual}
    </VisualBox>
  );
}

/** Words beside the screen (or above it on tall canvases), the screen taking all the room it can. */
function WordsAndScreen({ post, shot, words, ratio }: { post: Post; shot?: Shot; words: ReactNode; ratio?: number }) {
  const s = useSize();
  const side = useSideBySide(post, shot);
  const k = s.k;
  if (side) {
    // a phone is narrow: give the words what the phone doesn't need
    const wordsW = ratio ?? (post.frame === "browser" ? 0.36 : s.id === "landscape" ? 0.52 : 0.47);
    return (
      <div className="flex h-full" style={{ gap: 44 * k }}>
        <div className="flex min-w-0 shrink-0 flex-col justify-center" style={{ width: `${wordsW * 100}%` }}>
          {words}
        </div>
        <BigScreen post={post} shot={shot} className="flex-1" />
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col" style={{ gap: 36 * k }}>
      <div className="shrink-0">{words}</div>
      <BigScreen post={post} shot={shot} className="flex-1" />
    </div>
  );
}

/** Small status pill under the cover title ("Coming soon to iPhone & Android", "Live"). */
function StatusPill({ text }: { text: string }) {
  const { k } = useSize();
  const dark = useDark();
  if (!text.trim()) return null;
  return (
    <span
      className={cn("inline-flex w-fit items-center font-sans font-bold", dark ? "border-gold/50 text-paper-card" : "border-accent/30 bg-paper-card text-accent")}
      style={{ fontSize: 24 * k, lineHeight: 1.25, gap: 12 * k, padding: `${12 * k}px ${18 * k}px`, borderRadius: 14 * k, borderWidth: 2 * k }}
    >
      <span className="shrink-0 rounded-full bg-gold" style={{ width: 12 * k, height: 12 * k, boxShadow: `0 0 0 ${4 * k}px rgba(255,210,51,0.3)` }} />
      {text}
    </span>
  );
}

/* ───────────────────────── slides ───────────────────────── */

/**
 * The cover: the Sketch + final layout, as the carousel's first page. The Field Notes entry, the name
 * and a line under it, then the final screen with its sketch behind and the project's note.
 */
function Cover({ post, n }: { post: Post; n: number }) {
  const s = useSize();
  const k = s.k;
  const row = s.flow === "row";
  return (
    <Page post={post} n={n} kicker={fieldNotes(post)}>
      {(box) => (
        <div className="flex h-full" style={{ flexDirection: row ? "row" : "column", gap: (row ? 52 : 30) * k }}>
          <div className={cn("flex shrink-0 flex-col", row && "justify-center")} style={row ? { width: box.w * (post.frame === "browser" ? 0.36 : 0.44) } : undefined}>
            <FieldHead
              post={post}
              kicker=""
              row={row}
              after={
                filled(post.status) && (
                  <div style={{ marginTop: (row ? 26 : 20) * k }}>
                    <StatusPill text={post.status} />
                  </div>
                )
              }
            />
          </div>
          <VisualBox className="min-h-0 min-w-0 flex-1">{(b) => <SketchStage post={post} box={b} />}</VisualBox>
        </div>
      )}
    </Page>
  );
}

/** Where it started and where it ended up: the pencil sketch beside the final screen. */
function SketchSlide({ post, n }: { post: Post; n: number }) {
  const shot = post.shots[0];
  return (
    <Page post={post} n={n} kicker="Sketch to final" theme={post.theme === "kraft" ? "kraft" : "paper"}>
      {(box) => <PairVisual post={post} box={box} b={shot} beforeLabel={post.beforeLabel.trim() || "the first sketch"} afterLabel={post.afterLabel.trim() || "the final screen"} />}
    </Page>
  );
}

function Problem({ post, n }: { post: Post; n: number }) {
  const s = useSize();
  const k = s.k;
  const pains = (post.pains ?? []).filter(filled);
  const wide = s.id === "landscape";
  return (
    <Page post={post} n={n} kicker="The problem" theme="paper">
      {() => (
        <NotebookPage className="h-full">
          <FitBox max={(s.id === "story" ? 72 : 64) * k} min={30 * k} deps={[post.problem, pains, s.id]} className="absolute flex flex-col justify-center" style={{ left: 100 * k, right: 60 * k, top: 54 * k, bottom: 54 * k }}>
            {/* landscape is short: the lead and the pain points sit side by side */}
            <div className={wide && pains.length ? "grid grid-cols-[1.1fr_1fr] items-center" : ""} style={wide && pains.length ? { gap: "1.2em" } : undefined}>
            <p className="display-soft font-display font-semibold text-ink" style={{ lineHeight: 1.2, letterSpacing: "-0.01em" }}>
              {rich(post.problem)}
            </p>
            {pains.length > 0 && (
              <ul className="flex flex-col" style={{ marginTop: wide ? 0 : "0.9em", gap: "0.55em" }}>
                {pains.map((p, i) => (
                  <li key={i} className="flex items-start font-sans font-semibold text-ink-graphite" style={{ fontSize: "0.5em", lineHeight: 1.38, gap: "0.6em" }}>
                    <span aria-hidden className="shrink-0 font-hand font-bold text-crimson" style={{ fontSize: "1.5em", lineHeight: 0.95 }}>
                      ×
                    </span>
                    <span>{rich(p)}</span>
                  </li>
                ))}
              </ul>
            )}
            </div>
          </FitBox>
        </NotebookPage>
      )}
    </Page>
  );
}

function How({ post, n }: { post: Post; n: number }) {
  const s = useSize();
  const k = s.k;
  const steps = (post.steps ?? []).filter(filled).slice(0, 4);
  const two = s.id === "landscape" && steps.length > 0 && filled(post.solution);
  return (
    <Page post={post} n={n} kicker="How it works" theme="paper">
      {(box) => (
        <FitBox max={(steps.length ? 58 : 64) * k} min={28 * k} deps={[post.solution, steps, s.id]} className="flex flex-col justify-center" style={{ height: box.h, paddingLeft: 10 * k }}>
          {/* landscape is short: what it does on the left, the steps on the right */}
          <div className={two ? "grid grid-cols-[1fr_1.1fr] items-center" : ""} style={two ? { gap: "1.1em" } : undefined}>
          {filled(post.solution) && (
            <p className="display-soft font-display font-semibold text-ink" style={{ lineHeight: 1.2, letterSpacing: "-0.01em", fontSize: steps.length ? "0.86em" : "1em" }}>
              {rich(post.solution)}
            </p>
          )}
          {steps.length > 0 && (
            <ol className="flex flex-col" style={{ marginTop: filled(post.solution) && !two ? "0.95em" : 0, gap: "0.5em" }}>
              {steps.map((st, i) => (
                <li key={i} className="flex items-center rounded-[0.35em] bg-paper-card shadow-[0_10px_18px_-12px_rgba(27,35,51,0.45)]" style={{ gap: "0.55em", padding: "0.42em 0.6em", rotate: `${[-0.6, 0.5, -0.3, 0.4][i]}deg` }}>
                  <span className="grid shrink-0 place-items-center rounded-full bg-gold font-hand font-bold text-accent-ink" style={{ width: "1.3em", height: "1.3em", fontSize: "0.82em", lineHeight: 1 }}>
                    {i + 1}
                  </span>
                  <span className="font-sans font-bold text-ink" style={{ fontSize: "0.56em", lineHeight: 1.3 }}>
                    {rich(st)}
                  </span>
                </li>
              ))}
            </ol>
          )}
          </div>
        </FitBox>
      )}
    </Page>
  );
}

function Screen({ post, n, shot, index, count }: { post: Post; n: number; shot: Shot; index: number; count: number }) {
  const s = useSize();
  const k = s.k;
  const t = titleSpec(s, s.id === "story" ? 0.82 : 0.78);
  const title = filled(shot.caption) ? capital(shot.caption.trim()) : post.name;
  return (
    <Page post={post} n={n} kicker={count > 1 ? `The screens · ${index + 1} of ${count}` : "The screen"} theme="kraft">
      {() => (
        <WordsAndScreen
          post={post}
          shot={shot}
          words={
            <>
              <span aria-hidden className="block font-hand font-bold text-crimson" style={{ fontSize: 70 * k, lineHeight: 0.9, marginBottom: 10 * k }}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <FitTitle text={title} max={t.max} min={t.min} lines={4} />
              {filled(shot.detail) && (
                <Sub className="mt-[0.6em]" size={s.id === "landscape" ? 25 : 31}>
                  {shot.detail ?? ""}
                </Sub>
              )}
              {index < count - 1 && <HandNote text="next screen →" size={38} rotate={-3} style={{ marginTop: 26 * k }} />}
            </>
          }
        />
      )}
    </Page>
  );
}

function Features({ post, n }: { post: Post; n: number }) {
  const s = useSize();
  const k = s.k;
  const items = (post.features ?? []).filter((f) => filled(f.title)).slice(0, 4);
  const cols = s.id === "story" || items.length === 1 ? 1 : 2;
  return (
    <Page post={post} n={n} kicker="What it does" theme="paper">
      {(box) => (
        <FitBox max={(s.id === "story" ? 58 : s.id === "landscape" ? 40 : 54) * k} min={22 * k} deps={[items, s.id]} className="flex flex-col justify-center" style={{ height: box.h }}>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: "1fr", gap: "0.6em" }}>
            {items.map((f, i) => (
              <div key={i} className="flex flex-col rounded-[0.4em] bg-paper-card shadow-[0_14px_24px_-14px_rgba(27,35,51,0.5)] ring-1 ring-black/5" style={{ padding: "0.7em 0.75em", rotate: `${[-0.7, 0.6, 0.5, -0.5][i]}deg` }}>
                <div className="flex items-start" style={{ gap: "0.4em" }}>
                  <HandCheck index={i} className="shrink-0" style={{ width: "1.05em", height: "1em", marginTop: "0.05em" }} />
                  <p className="display-soft font-display font-semibold text-ink" style={{ lineHeight: 1.12 }}>
                    {rich(f.title)}
                  </p>
                </div>
                {filled(f.body) && (
                  <p className="font-sans font-semibold text-ink-graphite" style={{ fontSize: "0.6em", lineHeight: 1.38, marginTop: "0.6em" }}>
                    {rich(f.body)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </FitBox>
      )}
    </Page>
  );
}

function Built({ post, n }: { post: Post; n: number }) {
  const s = useSize();
  const k = s.k;
  const tools = post.tools
    .split(/\s*(?:·|,|\n)\s*/)
    .map((x) => x.trim())
    .filter(Boolean);
  const wide = s.id === "landscape";
  const t = titleSpec(s, wide ? 0.86 : 0.9);
  return (
    <Page post={post} n={n} kicker="Who built it" theme="navy">
      {(box) => (
        // landscape is short: the role on the left, the stack in its own column on the right
        <div className={cn("flex", wide ? "flex-row items-stretch" : "flex-col", (!tools.length || wide) && "justify-center")} style={{ height: box.h, paddingTop: tools.length && !wide ? box.h * 0.06 : 0, gap: wide ? 56 * k : 0 }}>
          <div className={cn("shrink-0", wide && "flex flex-col justify-center")} style={wide && tools.length ? { width: "48%" } : undefined}>
            <HandNote text="designed & built by Big NIFS!" size={44} rotate={-3} />
            {filled(post.role) && <FitTitle text={post.role} max={t.max} min={t.min} lines={3} style={{ marginTop: 22 * k }} />}
            {filled(post.team) && (
              <Sub className="mt-[0.5em]" size={s.id === "landscape" ? 26 : 32}>
                {post.team}
              </Sub>
            )}
          </div>
          {tools.length > 0 && (
            <div className="flex min-h-0 min-w-0 flex-1 flex-col" style={wide ? { paddingBlock: 24 * k } : undefined}>
              <p className="shrink-0 font-sans font-bold uppercase text-gold" style={{ fontSize: 22 * k, letterSpacing: "0.14em", marginTop: wide ? 0 : 44 * k }}>
                Built with
              </p>
              {/* the tags get whatever room is left, a fixed box (flex-1), so their size settles once instead of
                  resizing the box it's measured against */}
              <FitBox max={{ landscape: 26, square: 34, portrait: 40, story: 44 }[s.id] * k} min={16 * k} deps={[tools, s.id]} className="flex-1" style={{ marginTop: 18 * k }}>
                <ul className="flex flex-wrap" style={{ gap: "0.45em" }}>
                  {tools.map((tool) => (
                    <li key={tool} className="rounded-[0.5em] border-gold/45 bg-white/[0.06] font-sans font-bold text-paper-card" style={{ borderWidth: "0.08em", padding: "0.32em 0.7em", lineHeight: 1.2 }}>
                      {tool}
                    </li>
                  ))}
                </ul>
              </FitBox>
            </div>
          )}
        </div>
      )}
    </Page>
  );
}

function Results({ post, n }: { post: Post; n: number }) {
  const s = useSize();
  const k = s.k;
  const items = post.results.filter((r) => filled(r.value) || filled(r.label)).slice(0, 3);
  const row = s.flow === "row";
  const tag = post.resultsLabel?.trim() || "Result";
  return (
    <Page post={post} n={n} kicker={tag.toLowerCase() === "result" ? "The result" : capital(tag.toLowerCase())} theme={post.theme === "navy" ? "navy" : "paper"}>
      {() => (
        <div className="flex h-full items-center justify-center" style={{ flexDirection: row ? "row" : "column", gap: (row ? 40 : 46) * k }}>
          {items.map((r, i) => (
            <Ticket
              key={i}
              value={r.value}
              label={r.label}
              tag={tag}
              className={row ? "flex-1" : "w-full"}
              style={{ rotate: `${[-1.6, 1.2, -0.8][i]}deg`, maxWidth: row ? undefined : 780 * k, scale: s.id === "story" ? "1.12" : undefined }}
            />
          ))}
        </div>
      )}
    </Page>
  );
}

function Cta({ post, n }: { post: Post; n: number }) {
  const s = useSize();
  const k = s.k;
  const t = titleSpec(s, 1.1);
  return (
    <Page post={post} n={n} kicker={post.name} theme="paper">
      {(box) => (
        <ClothBoard style={{ left: -24 * k, top: 0, width: box.w + 48 * k, height: box.h }} seed={23}>
          <ThemeProvider value="navy">
            <div className="flex h-full flex-col justify-center" style={{ padding: `${70 * k}px ${80 * k}px` }}>
              <FitTitle text={post.cta || " "} {...t} />
              {filled(post.status) && (
                <div style={{ marginTop: 30 * k }}>
                  <StatusPill text={post.status} />
                </div>
              )}
              {post.url && (
                <div style={{ marginTop: 40 * k, fontSize: 26 * k }} className="[&_svg]:size-[1.3em]">
                  <LinkChip kind="web" label={host(post.url)} top={post.url.startsWith(site.url) ? "Case study at" : undefined} />
                </div>
              )}
            </div>
          </ThemeProvider>
        </ClothBoard>
      )}
    </Page>
  );
}

/** The carousel's slide at `index` (of the slides switched on), numbered p. 01, p. 02… */
export function CarouselSlide({ post, index }: { post: Post; index: number }) {
  const slides = carouselSlides(post);
  const def = slides[Math.min(index, slides.length - 1)];
  const n = slides.indexOf(def) + 1;
  const screens = slides.filter((x) => x.kind === "screen");
  switch (def.kind) {
    case "cover":
      return <Cover post={post} n={n} />;
    case "problem":
      return <Problem post={post} n={n} />;
    case "sketch":
      return <SketchSlide post={post} n={n} />;
    case "how":
      return <How post={post} n={n} />;
    case "screen":
      return <Screen post={post} n={n} shot={def.shot!} index={screens.indexOf(def)} count={screens.length} />;
    case "features":
      return <Features post={post} n={n} />;
    case "built":
      return <Built post={post} n={n} />;
    case "results":
      return <Results post={post} n={n} />;
    default:
      return <Cta post={post} n={n} />;
  }
}
