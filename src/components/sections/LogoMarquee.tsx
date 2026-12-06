"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { logos, type Logo } from "@/data/portfolio";
import { cn } from "@/lib/utils";

function Mark({ mark }: { mark: Logo["mark"] }) {
  const c = "size-5 shrink-0";
  switch (mark) {
    case "circle":
      return <span className={cn(c, "rounded-full bg-current")} />;
    case "square":
      return <span className={cn(c, "rounded-[5px] bg-current")} />;
    case "triangle":
      return (
        <svg viewBox="0 0 20 20" className={c} aria-hidden>
          <path d="M10 2 L19 18 H1 Z" fill="currentColor" />
        </svg>
      );
    case "ring":
      return <span className={cn(c, "rounded-full border-[3px] border-current")} />;
    case "slash":
      return (
        <svg viewBox="0 0 20 20" className={c} aria-hidden>
          <path d="M4 18 L12 2 M9 18 L17 2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "bars":
      return (
        <svg viewBox="0 0 20 20" className={c} aria-hidden>
          <rect x="1" y="4" width="18" height="3" rx="1.5" fill="currentColor" />
          <rect x="1" y="9" width="12" height="3" rx="1.5" fill="currentColor" />
          <rect x="1" y="14" width="16" height="3" rx="1.5" fill="currentColor" />
        </svg>
      );
  }
}

function LogoItem({ logo }: { logo: Logo }) {
  return (
    <li className="flex shrink-0 items-center px-8 text-accent opacity-60 grayscale-0 transition-opacity duration-300 hover:opacity-100 sm:px-12">
      {logo.src ? (
        <Image src={logo.src} alt={logo.name} width={120} height={32} className="h-7 w-auto" />
      ) : (
        <span className="flex items-center gap-2.5">
          <Mark mark={logo.mark} />
          <span
            className={cn(
              "whitespace-nowrap text-[22px] leading-none",
              logo.style === "serif" && "font-display font-medium",
              logo.style === "sans" && "font-sans font-bold tracking-[-0.02em]",
              logo.style === "mono" && "font-sans text-lg font-bold uppercase tracking-[0.06em]",
            )}
          >
            {logo.name}
          </span>
        </span>
      )}
    </li>
  );
}

/**
 * Seamless infinite marquee: two identical rows slide left together and wrap.
 * Driven frame by frame (not a CSS animation) so it runs on every phone: some mobile
 * browsers freeze CSS animations inside the fade-out edge mask, or stop them entirely
 * when the phone asks for less motion. It slows down in that case, pauses on mouse
 * hover (never on a tap) and stops while it's off screen.
 */
export function LogoMarquee() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const rows = [...el.querySelectorAll<HTMLElement>("ul")];
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seconds = calm ? 70 : 38; // time for one full row to pass
    let x = 0;
    let last = 0;
    let raf = 0;
    let hovering = false;
    const tick = (now: number) => {
      const w = rows[0].offsetWidth;
      if (last && !hovering && w) {
        x -= (w / seconds) * (Math.min(now - last, 64) / 1000);
        if (-x >= w) x += w;
        for (const r of rows) r.style.transform = `translateX(${x}px)`;
      }
      last = now;
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    io.observe(el);
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const enter = () => (hovering = mouse);
    const leave = () => (hovering = false);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => {
      stop();
      io.disconnect();
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section aria-label="Clients" className="relative py-10">
      <p className="text-center font-display text-lg font-medium text-ink-graphite">Brands and teams I&apos;ve worked with</p>
      <div ref={box} className="mask-fade-x mt-7 flex overflow-hidden">
        {[0, 1].map((k) => (
          <ul key={k} aria-hidden={k === 1 || undefined} className="flex min-w-full shrink-0 items-center justify-around">
            {logos.map((l) => (
              <LogoItem key={l.name} logo={l} />
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
