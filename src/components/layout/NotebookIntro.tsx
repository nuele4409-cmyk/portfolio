"use client";

import { useEffect, useState } from "react";
import { INTRO_FADE_MS, INTRO_OPEN_EVENT, INTRO_SWING_MS } from "@/lib/intro-boot";
import { getLenis } from "./SmoothScroll";

/**
 * First-visit intro: the site is a closed notebook. A gold border is pressed into the
 * blue cloth cover, the owner's name is written in, then the cover swings open on its spine
 * and you land on the first ruled page. Plays once per browser session (the boot script
 * decides), opens by itself within 1.4s, and a click, tap, Esc or any key opens it at once.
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
      // the 2.8s failsafe gave up on the cover (it never opened): nothing left to show
      (root.classList.contains("intro-done") && !root.classList.contains("intro-open"))
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads a class the boot script set before hydration; unknowable during the server render
      setGone(true);
      return;
    }

    // The boot script in <head> opens the cover (timer, key or tap) so it never waits for React.
    // Here we only hold smooth scrolling while it's shut and unmount it once it has swung away.
    const SWING = root.classList.contains("intro-reduce") ? INTRO_FADE_MS : INTRO_SWING_MS;
    getLenis()?.stop();
    const timers: number[] = [];
    const afterOpen = () => {
      const at = (window as Window & { __jeIntroAt?: number }).__jeIntroAt ?? performance.now();
      const since = performance.now() - at;
      timers.push(window.setTimeout(() => getLenis()?.start(), Math.max(0, SWING * 0.3 - since)));
      timers.push(window.setTimeout(() => setGone(true), Math.max(0, SWING + 60 - since)));
    };
    if (root.classList.contains("intro-open")) afterOpen();
    else window.addEventListener(INTRO_OPEN_EVENT, afterOpen, { once: true });
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener(INTRO_OPEN_EVENT, afterOpen);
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
          <p className="intro-skip-hint">tap or press any key to open</p>
        </div>
      </div>
    </div>
  );
}
