"use client";

import { useEffect, useState } from "react";
import { INTRO_EVENT, INTRO_KEY } from "@/lib/intro";
import { getLenis } from "./SmoothScroll";

/** Minimum time the cover stays shut, so the name finishes writing itself. */
const MIN_SHUT = 4000;
/** Repeat loads in a session: the cover is already lettered, so it opens sooner. */
const MIN_SHUT_QUICK = 1700;
/** Never hold a visitor longer than this, however slow the network. */
const MAX_SHUT = 5600;
/** Cover swing duration (keep in sync with `intro-open` in globals.css). */
const SWING_MS = 2100;
/** Reduced motion: the cover fades instead of swinging. */
const FADE_MS = 600;

/**
 * First-visit intro: the site is a closed notebook. A gold border is pressed into the
 * blue cloth cover, the owner's name is written in, then the cover swings open on its spine
 * and you land on the first ruled page. Plays on every full load (quicker after the
 * first one in a session); click, tap or any key skips.
 *
 * Server-rendered so it is on screen at first paint; all drawing is CSS, so it runs
 * before hydration and never blocks the page underneath (which is painted as normal).
 */
export function NotebookIntro({
  name,
  kicker,
  sub,
}: {
  name: string;
  kicker: string;
  sub: string;
}) {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const el = document.getElementById("intro");
    if (
      !el ||
      !root.classList.contains("intro-play") ||
      root.classList.contains("intro-done")
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads a class the boot script set before hydration; unknowable during the server render
      setGone(true);
      return;
    }

    const quick = root.classList.contains("intro-quick");
    const SWING = root.classList.contains("intro-reduce") ? FADE_MS : SWING_MS;
    const lenis = getLenis();
    lenis?.stop();
    const timers: number[] = [];
    let opened = false;

    const open = () => {
      if (opened) return;
      opened = true;
      el.classList.add("is-open");
      // Let the page start writing itself while the cover is mid-swing.
      timers.push(
        window.setTimeout(() => {
          root.classList.add("intro-done");
          window.dispatchEvent(new Event(INTRO_EVENT));
          getLenis()?.start();
        }, SWING * 0.3),
      );
      timers.push(
        window.setTimeout(() => {
          try {
            sessionStorage.setItem(INTRO_KEY, "1");
          } catch {}
          setGone(true);
        }, SWING + 60),
      );
    };

    const pageLoaded = new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", () => resolve(), { once: true });
    });
    Promise.all([pageLoaded, document.fonts?.ready]).then(() => {
      timers.push(
        window.setTimeout(open, Math.max(0, (quick ? MIN_SHUT_QUICK : MIN_SHUT) - performance.now())),
      );
    });
    timers.push(window.setTimeout(open, MAX_SHUT));

    const skip = () => open();
    el.addEventListener("click", skip);
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      timers.forEach(clearTimeout);
      el.removeEventListener("click", skip);
      window.removeEventListener("keydown", skip);
      getLenis()?.start();
    };
  }, []);

  if (gone) return null;

  return (
    <div id="intro" role="status" aria-label={`Loading ${name}'s portfolio`}>
      <div className="intro-shade" aria-hidden />
      <div className="intro-cover" aria-hidden>
        {/* ── Front of the cover ── */}
        <div className="intro-face intro-front">
          <svg className="intro-frame" preserveAspectRatio="none" aria-hidden>
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              rx="18"
              pathLength={1}
            />
          </svg>
          <span className="intro-band" />
          <span className="intro-light" />
          <span className="intro-corner intro-corner--t" />
          <span className="intro-corner intro-corner--b" />

          <div className="intro-center">
            <p className="intro-kicker">{kicker}</p>
            <div className="intro-name">
              <svg viewBox="0 0 640 170" aria-hidden>
                <text x="320" y="118" textAnchor="middle">
                  {name}
                </text>
              </svg>
              <span className="intro-nib" />
            </div>
            <svg
              className="intro-squiggle"
              viewBox="0 0 260 18"
              fill="none"
              aria-hidden
            >
              <path
                d="M4 11 C 60 3, 120 15, 180 8 S 240 6, 256 10"
                pathLength={1}
              />
            </svg>
            <p className="intro-sub">
              {/* a long title wraps between roles, never in the middle of one */}
              {sub.split(" · ").map((r, i, all) => (
                <span key={r}>
                  <span className="whitespace-nowrap">{i < all.length - 1 ? `${r}\u00a0·` : r}</span>{" "}
                </span>
              ))}
            </p>
          </div>
          <p className="intro-skip-hint">click anywhere to open</p>
        </div>
      </div>
    </div>
  );
}
