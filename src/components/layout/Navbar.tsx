"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Menu, X } from "lucide-react";
import type { nav } from "@/data/portfolio";

type Links = typeof nav;
import { EASE, isCalm } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { getLenis } from "./SmoothScroll";
import { Logo } from "@/components/ui/Logo";
import { Squiggle } from "@/components/ui/Squiggle";
import { SketchOutline } from "@/components/ui/SketchOutline";
import { useContact } from "./ContactContext";
import { mailHref } from "@/lib/contact";

/** Pages whose preview section sits on the homepage: scrolling past it lights up that page's link. */
const PAGE_SECTIONS: Record<string, string> = { "/work": "work", "/design": "design" };

/** a section that has no link of its own is in view: nothing is underlined */
const NO_LINK = "-";

function useActiveHref(nav: Links) {
  const pathname = usePathname();
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    if (pathname !== "/") return;
    // "/#services" tracks #services; "/work" and "/design" track their homepage previews (#work, #design)
    const ids = nav.flatMap((n) => (n.href.startsWith("/#") ? [n.href.slice(2)] : PAGE_SECTIONS[n.href] ? [PAGE_SECTIONS[n.href]] : []));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    // every other section with an id (Margin notes, Tools…) is watched too: while one of those sits
    // across the middle of the screen, no link is underlined, instead of the last one staying lit
    // (the hero isn't one of them: over the hero, Home is the active link)
    const others = Array.from(document.querySelectorAll<HTMLElement>("main section")).filter(
      (el) => !els.some((t) => t === el || t.contains(el) || el.contains(t)) && el.getAttribute("aria-labelledby") !== "hero-title",
    );
    const visible = new Map<Element, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target, e.isIntersecting));
        const current = ids.find((id) => els.some((el) => el.id === id && visible.get(el))) ?? (others.some((el) => visible.get(el)) ? NO_LINK : null);
        setSection(current);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    others.forEach((el) => io.observe(el));
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname, nav]);

  // `section` is only tracked on the home page; elsewhere it's ignored
  if (pathname === "/") {
    if (section === NO_LINK) return null;
    return section ? (Object.keys(PAGE_SECTIONS).find((h) => PAGE_SECTIONS[h] === section) ?? `/#${section}`) : "/";
  }
  if (pathname.startsWith("/work")) return "/work";
  return pathname;
}

/** `nav` = the menu links that have something behind them (the layout leaves out Design until there's work). */
export function Navbar({ nav }: { nav: Links }) {
  const active = useActiveHref(nav);
  const { email } = useContact();
  const [open, setOpen] = useState(false);
  // Tucks away while you read downwards, drops back in as soon as you scroll up.
  const [tucked, setTucked] = useState(false);
  // Past the top, the header carries its own sheet of paper so links stay legible over cards.
  const [overContent, setOverContent] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--line-gap")) || 40;
    // Only sync the header's ruled lines where scrolling runs on the main thread (Lenis, mouse/trackpad).
    // On touch screens native scrolling runs ahead of JS, so synced lines would visibly jitter.
    const syncLines = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    // Hysteresis: the direction has to hold for a real distance before the header moves,
    // so finger wobble, momentum settling and iOS rubber-banding never make it flap.
    const HIDE_AFTER = 24;
    const SHOW_AFTER = 56;
    let lastY = window.scrollY;
    let turn = lastY; // where the current scroll direction began
    let dir = 0;
    // Phones: the header just stays at the top (calm version).
    const set = (v: boolean) => setTucked(isCalm() ? false : v); // React skips same-value updates
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), max); // ignore overscroll bounce
      setOverContent(y > 140);
      if (syncLines) headerRef.current?.style.setProperty("--rule-y", `${-(y % gap)}px`);
      const d = Math.sign(y - lastY);
      if (d !== 0 && d !== dir) {
        dir = d;
        turn = lastY;
      }
      lastY = y;
      if (y < 140) return set(false);
      const travelled = Math.abs(y - turn);
      if (dir > 0 && travelled > HIDE_AFTER) set(true);
      else if (dir < 0 && travelled > SHOW_AFTER) set(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close the mobile menu when the route changes (adjusting state during render, not in an effect)
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const l = getLenis();
    if (open) {
      l?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      l?.start();
      document.documentElement.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <m.header
        ref={headerRef}
        className={cn(
          // Transparent: the notebook's ruled lines run straight through behind it.
          "sticky top-0 z-50 transition-colors duration-300",
          open ? "bg-paper" : overContent ? "header-paper" : "bg-transparent",
        )}
        initial={false}
        animate={{ y: tucked && !open ? "-110%" : "0%" }}
        transition={tucked && !open ? { duration: 0.45, ease: EASE } : { type: "spring", stiffness: 240, damping: 20, mass: 0.9 }}
        onFocusCapture={() => setTucked(false)}
      >
        <nav aria-label="Main" className="container flex h-[84px] items-center justify-between gap-6">
          <Link href="/" className="transition-transform duration-300 ease-editorial hover:-rotate-2">
            <Logo />
          </Link>

          <ul className="hidden items-center gap-7 lg:flex xl:gap-9">
            {nav.map((item) => {
              const isActive = active === item.href;
              return (
                <li key={item.href} className="relative">
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "block py-2 text-[16px] font-semibold transition-colors",
                      isActive ? "text-ink" : "text-ink-graphite hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                  {/* Plain CSS draw-in. (A shared-layout underline made Framer re-measure the whole
                      page on every section change, briefly straightening every tilted element:
                      the "shake" on phones.) */}
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute -bottom-1 left-[-10%] h-2.5 w-[120%] origin-left transition-transform ease-editorial",
                      // the old underline goes at once, so two items are never underlined together
                      isActive ? "scale-x-100 duration-500" : "scale-x-0 duration-0",
                    )}
                  >
                    <Squiggle className="h-full w-full" />
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2 sm:gap-5 lg:gap-2">
            <a
              href={mailHref(email)}
              className="group relative hidden h-12 items-center rounded-full bg-accent px-6 font-display text-[17px] font-semibold text-paper-card shadow-[0_3px_0_#14275E] transition-[transform,box-shadow,background-color] duration-200 ease-editorial hover:bg-accent-ink active:translate-y-[2px] active:shadow-[0_1px_0_#14275E] sm:inline-flex"
            >
              <SketchOutline seed="nav-lets-talk" />
              Let&apos;s talk
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="grid size-11 place-items-center rounded-full border border-rule-strong bg-paper-card text-ink lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="size-5" strokeWidth={1.75} /> : <Menu className="size-5" strokeWidth={1.75} />}
            </button>
          </div>
        </nav>
      </m.header>

      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="ruled-page fixed inset-0 top-[84px] z-40 overflow-y-auto lg:hidden"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
            transition={{ duration: 0.35, ease: EASE }}
            data-lenis-prevent
          >
            <span aria-hidden className="absolute inset-y-0 left-12 w-px bg-margin" />
            <span aria-hidden className="absolute inset-y-0 left-[52px] w-px bg-margin" />
            <m.ul
              className="relative px-5 pt-4"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } } }}
            >
              {nav.map((item, i) => (
                <m.li
                  key={item.href}
                  variants={{ hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE } } }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex h-20 items-center gap-6"
                    aria-current={active === item.href ? "page" : undefined}
                  >
                    <span className="w-6 font-display text-sm text-crimson">{String(i + 1).padStart(2, "0")}</span>
                    <span className="relative font-display text-[34px] font-semibold">
                      {item.label}
                      {active === item.href && <Squiggle className="absolute -bottom-2 left-0 h-3 w-full" />}
                    </span>
                  </Link>
                </m.li>
              ))}
            </m.ul>
            <div className="relative px-5 pb-10 pl-[68px] pt-6">
              <a
                href={mailHref(email)}
                className="group relative inline-flex h-14 w-full items-center justify-center rounded-full bg-accent font-display text-lg font-semibold text-paper-card shadow-[0_3px_0_#14275E]"
              >
                <SketchOutline seed="menu-lets-talk" />
                Let&apos;s talk
              </a>
              {email && <p className="mt-6 text-sm font-semibold text-ink-muted">{email}</p>}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
