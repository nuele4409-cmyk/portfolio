"use client";

import type { ReactNode } from "react";
import { site } from "@/data/portfolio";
import { ClothBoard, contentBox, Mat, ThemeProvider, useDark, useTheme, Device, FitBox, FitTitle, HandNote, Kicker, LinkChip, NotebookPage, PageMarker, PostCanvas, rich, Signature, Stamp, Ticket, useSize, VisualBox } from "../kit";
import { fitFrame } from "../geometry";
import type { Post } from "../model";
import { Head, shotAt, titleSpec } from "./parts";

export const CAROUSEL_SLIDES = ["Cover", "Problem", "Screens", "Result", "Call to action"] as const;

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** One carousel page: paper, page number at the top, signature at the bottom. */
function Page({ post, n, children, theme }: { post: Post; n: number; children: (box: { w: number; h: number }) => ReactNode; theme?: "paper" | "navy" | "kraft" }) {
  const s = useSize();
  const c = contentBox(s);
  const marker = 64 * s.k;
  const own = useTheme();
  return (
    <ThemeProvider value={theme ?? own}>
    <PostCanvas>
      <PageMarker n={n} className="absolute" style={{ left: c.x + c.w * 0.55, top: c.y, width: c.w * 0.45 }} />
      <div className="absolute" style={{ left: c.x, top: c.y + marker, width: c.w, height: c.h - marker }}>
        {children({ w: c.w, h: c.h - marker })}
      </div>
      <Signature post={post} />
    </PostCanvas>
    </ThemeProvider>
  );
}

function Cover({ post }: { post: Post }) {
  const s = useSize();
  const k = s.k;
  const shot = shotAt(post);
  const row = s.flow === "row";
  const paper = useTheme() === "paper";
  const visual = (box: { w: number; h: number }) => {
    if (!shot) return null;
    const f = fitFrame(post.frame, box, { shot, maxW: post.frame === "phone" ? box.w * 0.7 : undefined });
    const st = 200;
    return (
      <>
        <Device frame={post.frame} rect={f} shot={shot} post={post} />
        <Stamp text={post.stamp} size={st} style={{ left: Math.min(f.x + f.w - st * k * 0.6, box.w - st * k), top: Math.max(f.y - st * k * 0.3, 0) }} />
      </>
    );
  };
  return (
    <Page post={post} n={1}>
      {() => (
        <div className="flex h-full" style={{ flexDirection: row ? "row" : "column", gap: (row ? 64 : 40) * k }}>
          <div className="flex shrink-0 flex-col justify-center" style={row ? { width: "44%" } : undefined}>
            <Head kicker={`Case study · ${post.name}`} title={post.title} sub={post.subtitle} scale={1.06} />
            <HandNote text="swipe →" size={46} rotate={-4} className="mt-[0.6em]" />
          </div>
          {paper ? (
            <Mat className="min-h-0 min-w-0 flex-1" style={{ padding: 40 * k }}>
              <VisualBox className="h-full w-full">{visual}</VisualBox>
            </Mat>
          ) : (
            <VisualBox className="flex-1">{visual}</VisualBox>
          )}
        </div>
      )}
    </Page>
  );
}

function Problem({ post }: { post: Post }) {
  const s = useSize();
  const k = s.k;
  return (
    <Page post={post} n={2} theme="paper">
      {() => (
        <div className="flex h-full flex-col" style={{ gap: 34 * k }}>
          <Kicker>The problem</Kicker>
          <NotebookPage className="min-h-0 flex-1">
            <FitBox max={(s.id === "story" ? 70 : 62) * k} min={30 * k} deps={[post.problem]} className="absolute flex flex-col justify-center" style={{ left: 100 * k, right: 56 * k, top: 50 * k, bottom: 50 * k }}>
              <p className="display-soft font-display font-semibold text-ink" style={{ lineHeight: 1.22, letterSpacing: "-0.01em" }}>
                {rich(post.problem)}
              </p>
            </FitBox>
          </NotebookPage>
        </div>
      )}
    </Page>
  );
}

function Screens({ post }: { post: Post }) {
  const s = useSize();
  const dark = useDark();
  const k = s.k;
  const shots = post.shots.slice(0, 3);
  return (
    <Page post={post} n={3} theme="kraft">
      {() => (
        <div className="flex h-full flex-col" style={{ gap: 30 * k }}>
          <Kicker>The screens</Kicker>
          <VisualBox className="flex-1">
            {(box) => {
              if (!shots.length) return null;
              const capH = (s.id === "landscape" ? 70 : 96) * k;
              const gap = 40 * k;
              const n = shots.length;
              // one row, or two rows when that makes each screen bigger
              const fitIn = (cols: number, rows: number) => fitFrame(post.frame, { w: (box.w - gap * (cols - 1)) / cols, h: (box.h - (capH + gap) * rows + gap) / rows }, { shot: shots[0] });
              const one = fitIn(n, 1);
              const two = n > 1 ? fitIn(Math.ceil(n / 2), 2) : one;
              const rows = two.w > one.w * 1.08 ? 2 : 1;
              const cols = rows === 2 ? Math.ceil(n / 2) : n;
              const f = rows === 2 ? two : one;
              const totalH = rows * (f.h + capH) + (rows - 1) * gap;
              return shots.map((sh, i) => {
                const r = Math.floor(i / cols);
                const inRow = r === rows - 1 ? n - r * cols : cols;
                const rowW = inRow * f.w + (inRow - 1) * gap;
                const x = (box.w - rowW) / 2 + (i - r * cols) * (f.w + gap);
                const y = (box.h - totalH) / 2 + r * (f.h + capH + gap);
                return (
                  <div key={sh.id}>
                    <Device frame={post.frame} rect={{ x, y, w: f.w, h: f.h }} shot={sh} post={post} />
                    {sh.caption && (
                      <div className="absolute flex items-start justify-center" style={{ left: x - gap / 2, width: f.w + gap, top: y + f.h + 12 * k, height: capH - 12 * k }}>
                        {/* two lines at most: sized to the screen's width */}
                        <HandNote text={sh.caption} size={Math.min(rows === 2 || n > 2 ? 34 : 40, (f.w + gap) / k / (sh.caption.length * 0.24))} rotate={-2} align="center" className={dark ? "" : "!text-ink"} />
                      </div>
                    )}
                  </div>
                );
              });
            }}
          </VisualBox>
        </div>
      )}
    </Page>
  );
}

function Results({ post }: { post: Post }) {
  const s = useSize();
  const k = s.k;
  const items = post.results.filter((r) => r.value.trim() || r.label.trim()).slice(0, 3);
  const row = s.flow === "row";
  return (
    <Page post={post} n={4} theme={post.theme === "navy" ? "navy" : "paper"}>
      {() => (
        <div className="flex h-full flex-col" style={{ gap: 34 * k }}>
          <Kicker>The result</Kicker>
          <div className="flex min-h-0 flex-1 items-center justify-center" style={{ flexDirection: row ? "row" : "column", gap: (row ? 40 : 46) * k }}>
            {items.map((r, i) => (
              <Ticket
                key={i}
                value={r.value}
                label={r.label}
                className={row ? "flex-1" : "w-full"}
                style={{ rotate: `${[-1.6, 1.2, -0.8][i]}deg`, maxWidth: row ? undefined : 760 * k, scale: s.id === "story" ? "1.12" : undefined }}
              />
            ))}
          </div>
        </div>
      )}
    </Page>
  );
}

function Cta({ post }: { post: Post }) {
  const s = useSize();
  const k = s.k;
  const t = titleSpec(s, 1.1);
  return (
    <Page post={post} n={5} theme="paper">
      {(box) => (
        <ClothBoard style={{ left: -24 * k, top: 0, width: box.w + 48 * k, height: box.h }} seed={23}>
          <ThemeProvider value="navy">
          <div className="flex h-full flex-col justify-center" style={{ padding: `${70 * k}px ${80 * k}px` }}>
            <Kicker>{post.name}</Kicker>
            <FitTitle text={post.cta} {...t} style={{ marginTop: 20 * k }} />
            {post.url && (
              <div style={{ marginTop: 44 * k, fontSize: 26 * k }} className="[&_svg]:size-[1.3em]">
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

/** Carousel: cover → problem → screens → result → call to action, numbered p. 01–05. */
export function CarouselSlide({ post, index }: { post: Post; index: number }) {
  switch (index) {
    case 0:
      return <Cover post={post} />;
    case 1:
      return <Problem post={post} />;
    case 2:
      return <Screens post={post} />;
    case 3:
      return <Results post={post} />;
    default:
      return <Cta post={post} />;
  }
}
