"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { introPending } from "@/lib/intro";

let lenis: Lenis | null = null;

/** Lenis smooth editorial scrolling for mouse and trackpad — off for reduced motion and on touch screens. */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Touch screens scroll natively (Lenis leaves touch alone anyway), so skip its per-frame loop there.
    if (window.matchMedia("(pointer: coarse)").matches) return;
    lenis = new Lenis({ duration: 1.05, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: { offset: -88 } });
    // The notebook cover is still shut: hold the page still until it opens.
    if (introPending()) lenis.stop();
    let raf = 0;
    const loop = (time: number) => {
      lenis?.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  // Reset to the top on route change (hash links are handled by Lenis anchors)
  useEffect(() => {
    if (!window.location.hash) lenis?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}

export const getLenis = () => lenis;
