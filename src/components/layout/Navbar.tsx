"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { nav, site } from "@/data/portfolio";
import { SPRING, EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { getLenis } from "./SmoothScroll";

function useActiveHref() {
  const pathname = usePathname();
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    if (pathname !== "/") {
      setSection(null);
      return;
    }
    const ids = nav.filter((n) => n.href.startsWith("/#")).map((n) => n.href.slice(2));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        const current = ids.find((id) => visible.get(id));
        setSection(current ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  if (pathname === "/") return section ? `/#${section}` : "/";
  if (pathname.startsWith("/work")) return "/work";
  return pathname;
}

export function Navbar() {
  const active = useActiveHref();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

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
      <header
        className={cn(
          "sticky top-0 z-50 border-b backdrop-blur-md transition-[background-color,border-color] duration-300",
          scrolled || open ? "border-rule bg-paper/85" : "border-transparent bg-paper/60",
        )}
      >
        <nav aria-label="Main" className="container flex h-[72px] items-center justify-between gap-6">
          <Link href="/" className="group flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg bg-ink font-mono text-[11px] font-medium tracking-wider text-paper transition-transform duration-300 ease-editorial group-hover:-rotate-6">
              {site.monogram}
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[15px] font-semibold tracking-tight">{site.name}</span>
              <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">{site.discipline}</span>
            </span>
          </Link>

          <ul className="hidden items-center gap-1 rounded-full border border-rule bg-paper-card/70 p-1 md:flex">
            {nav.map((item) => {
              const isActive = active === item.href;
              return (
                <li key={item.href} className="relative">
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "relative z-10 block rounded-full px-4 py-2 text-sm font-medium transition-colors",
                      isActive ? "text-paper" : "text-ink-graphite hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                  {isActive && (
                    <motion.span layoutId="nav-pill" transition={SPRING} className="absolute inset-0 rounded-full bg-ink" aria-hidden />
                  )}
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href={site.calendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-11 items-center gap-2 rounded-full bg-ink px-5 font-display text-sm font-semibold text-paper shadow-[0_2px_0_#000] transition-[transform,box-shadow,background-color] duration-200 ease-editorial hover:bg-[#262624] active:translate-y-[1px] active:shadow-[0_1px_0_#000] sm:inline-flex"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-pulse-dot rounded-full bg-emerald-400" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              Book a call
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="grid size-11 place-items-center rounded-full border border-rule bg-paper-card text-ink md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="size-5" strokeWidth={1.5} /> : <Menu className="size-5" strokeWidth={1.5} />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="ruled-page fixed inset-0 top-[72px] z-40 overflow-y-auto border-t border-rule md:hidden"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
            transition={{ duration: 0.35, ease: EASE }}
            data-lenis-prevent
          >
            <span aria-hidden className="absolute inset-y-0 left-12 w-px bg-margin" />
            <span aria-hidden className="absolute inset-y-0 left-[52px] w-px bg-margin" />
            <motion.ul
              className="relative px-5 pt-6"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } } }}
            >
              {nav.map((item, i) => (
                <motion.li
                  key={item.href}
                  variants={{ hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE } } }}
                  className="border-b border-rule"
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-6 py-5"
                    aria-current={active === item.href ? "page" : undefined}
                  >
                    <span className="w-6 font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <span className={cn("font-display text-3xl font-semibold tracking-tight", active === item.href ? "text-ink" : "text-ink-graphite")}>
                      {item.label}
                    </span>
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
            <div className="relative px-5 pb-10 pt-8 pl-[68px]">
              <a
                href={site.calendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-14 w-full items-center justify-center rounded-full bg-ink font-display text-base font-semibold text-paper shadow-[0_2px_0_#000]"
              >
                Book a call
              </a>
              <p className="mt-6 font-mono text-xs text-ink-muted">{site.email}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
