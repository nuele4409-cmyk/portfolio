"use client";

import { useEffect, useRef, useState } from "react";

/** The page's sound: an original piece (made for this page) that loops, and three short sounds. */
const SRC = { music: "/wrapped/music.mp3", tap: "/wrapped/tap.mp3", open: "/wrapped/open.mp3", save: "/wrapped/save.mp3" } as const;
export type Fx = "tap" | "open" | "save";
const KEY = "wr-sound"; // "off" once someone turns the sound off

const wanted = () => {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
};
const remember = (on: boolean) => {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
};

/** Browsers only allow sound after a tap: start() runs on "Tap to start", toggle() is the sound button. */
export function useWrappedSound() {
  const music = useRef<HTMLAudioElement | null>(null);
  const fx = useRef<Partial<Record<Fx, HTMLAudioElement>>>({});
  const on = useRef(false); // sound allowed now (started, and not turned off)
  const away = useRef(false); // paused because they left the page
  const [playing, setPlaying] = useState(false);

  const make = () => {
    if (music.current) return music.current;
    const a = new Audio(SRC.music);
    a.loop = true;
    a.preload = "auto";
    a.volume = 0.7;
    a.addEventListener("play", () => setPlaying(true));
    a.addEventListener("pause", () => setPlaying(false));
    music.current = a;
    for (const k of ["tap", "open", "save"] as const) {
      const s = new Audio(SRC[k]);
      s.preload = "auto";
      s.volume = k === "tap" ? 0.6 : 0.4; // all well under the music
      fx.current[k] = s;
    }
    return a;
  };

  // pause when they leave the page, carry on when they come back
  useEffect(() => {
    const onVisibility = () => {
      const a = music.current;
      if (!a) return;
      if (document.hidden && !a.paused) {
        away.current = true;
        a.pause();
      } else if (!document.hidden && away.current && on.current) {
        away.current = false;
        a.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      music.current?.pause();
    };
  }, []);

  // the music comes in slowly, never all at once
  const fadeIn = (a: HTMLAudioElement) => {
    a.volume = 0;
    const t0 = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / 4000);
      a.volume = 0.7 * k * k;
      if (k < 1 && !a.paused) requestAnimationFrame(step);
    };
    a.play().then(() => requestAnimationFrame(step)).catch(() => {});
  };
  const start = () => {
    const a = make();
    if (!wanted() || !a.paused) return;
    on.current = true;
    fadeIn(a);
  };
  const toggle = () => {
    const a = make();
    if (!a.paused) {
      a.pause();
      on.current = false;
      remember(false);
      return;
    }
    on.current = true;
    remember(true);
    fadeIn(a);
  };
  const play = (k: Fx) => {
    const s = fx.current[k];
    if (!on.current || !s) return;
    s.currentTime = 0;
    s.play().catch(() => {});
  };
  return { playing, start, toggle, play };
}
