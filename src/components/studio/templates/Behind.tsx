"use client";

import { FitBox, NotebookPage, Print, useSize } from "../kit";
import { fitFrame } from "../geometry";
import type { Post } from "../model";
import { Head, Shell, shotAt } from "./parts";

/** What's written on the notebook page: a code snippet, or numbered how-it-works steps. */
function PageText({ post, right = 0 }: { post: Post; right?: number }) {
  const s = useSize();
  const k = s.k;
  const lines = post.code.split("\n").map((l) => l.trimEnd());
  return (
    <FitBox max={34 * k} min={16 * k} deps={[post.code, post.codeKind]} className="absolute" style={{ left: 86 * k, right: 40 * k + right, top: 40 * k, bottom: 36 * k }}>
      {post.codeKind === "code" ? (
        // a code sample is the one place the studio uses a monospace face: code reads as code
        <pre className="whitespace-pre-wrap break-words font-semibold text-ink" style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: "0.78em", lineHeight: 1.62 }}>
          {post.code}
        </pre>
      ) : (
        <ol className="flex flex-col" style={{ gap: "0.55em" }}>
          {lines
            .filter((l) => l.trim())
            .map((l, i) => (
              <li key={i} className="flex items-baseline" style={{ gap: "0.6em" }}>
                <span className="display-soft shrink-0 font-display font-semibold text-accent" style={{ fontSize: "1.1em", width: "1.5em" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-sans font-bold text-ink" style={{ lineHeight: 1.32 }}>
                  {l.replace(/^\s*(\d+[.)]|[-•])\s*/, "")}
                </span>
              </li>
            ))}
        </ol>
      )}
    </FitBox>
  );
}

/** Behind the build: a code snippet or how-it-works note on a notebook page, the screenshot pinned beside it. */
export function Behind({ post }: { post: Post }) {
  const s = useSize();
  const k = s.k;
  const shot = shotAt(post);
  return (
    <Shell
      post={post}
      // words across the top on every size: the page needs the full width for the steps
      flow="stack"
      // landscape is short: the page and the print need the height more than the subtitle does
      head={<Head kicker={`Behind the build · ${post.name}`} title={post.title} sub={s.id === "landscape" ? "" : post.subtitle} scale={s.flow === "row" ? 0.8 : 0.92} />}
      visual={(box) => {
        // page on the left, print pinned over its right edge
        const pw = box.w * (s.id === "story" ? 0.44 : s.id === "landscape" ? 0.32 : 0.36);
        const f = shot ? fitFrame("none", { w: pw, h: box.h * 0.82 }, { shot, minAspect: 0.62 }) : null;
        // the print overlaps the page's edge by a fifth of its width; the writing stops short of it
        const overlap = f ? f.w * 0.2 : 0;
        const pageW = f ? box.w - f.w + overlap : box.w;
        return (
          <>
            <NotebookPage className="absolute left-0 top-0" style={{ width: pageW, height: box.h }}>
              <PageText post={post} right={overlap} />
            </NotebookPage>
            {shot && f && <Print shot={shot} post={post} caption={shot.caption} rotate={3} rect={{ ...f, x: box.w - f.w, y: box.h - f.h - 10 * k }} />}
          </>
        );
      }}
    />
  );
}
