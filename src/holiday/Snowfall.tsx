"use client";

import { useEffect, useRef } from "react";

/**
 * Holiday Mode's snow: one canvas, about one flake per 18px of width, paused when the tab is
 * hidden, never in the way of a click. Not mounted at all when motion is reduced.
 */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const x = c?.getContext("2d");
    if (!c || !x) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let raf = 0;
    let flakes: { x: number; y: number; r: number; s: number; d: number }[] = [];
    const size = () => {
      w = c.width = window.innerWidth * dpr;
      h = c.height = window.innerHeight * dpr;
      flakes = Array.from({ length: Math.round(window.innerWidth / 18) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (0.9 + Math.random() * 2.2) * dpr, s: (0.35 + Math.random() * 0.8) * dpr, d: Math.random() * Math.PI * 2 }));
    };
    const tick = () => {
      if (!document.hidden) {
        x.clearRect(0, 0, w, h);
        x.fillStyle = "rgba(170, 190, 225, 0.75)"; // pale blue-grey: shows on paper and on navy
        x.beginPath();
        for (const f of flakes) {
          f.y += f.s;
          f.d += 0.01;
          f.x += Math.sin(f.d) * 0.35 * dpr;
          if (f.y > h + 4) {
            f.y = -4;
            f.x = Math.random() * w;
          }
          x.moveTo(f.x, f.y);
          x.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        }
        x.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    size();
    tick();
    window.addEventListener("resize", size);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[60] h-full w-full" />;
}
