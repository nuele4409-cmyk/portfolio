"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import type { DesignPiece } from "@/data/portfolio";
import { EASE } from "@/lib/motion";
import { pad } from "@/lib/utils";
import { getLenis } from "@/components/layout/SmoothScroll";
import { designAlt, designMeta, kindLabel, seeded } from "./DesignPrint";

const noop = () => () => {};

const ROUND_BTN =
  "grid size-11 shrink-0 place-items-center rounded-full bg-paper-card text-ink shadow-paper transition-colors hover:bg-accent hover:text-gold disabled:pointer-events-none disabled:opacity-35";

/**
 * A print lifted off the page to look at closely: the full design, its label card underneath,
 * and the next and previous pieces by button, arrow key or swipe. Escape (or the ×) puts it back.
 */
export function DesignViewer({ pieces, index, onIndex, onClose }: { pieces: DesignPiece[]; index: number | null; onIndex: (i: number) => void; onClose: () => void }) {
  const open = index !== null;
  // false while hydrating (no portal in the server HTML), true after
  const onClient = useSyncExternalStore(noop, () => true, () => false);
  const piece = open ? pieces[index] : null;
  const dialog = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const swipeFrom = useRef<number | null>(null);
  const go = (d: number) => index !== null && index + d >= 0 && index + d < pieces.length && onIndex(index + d);

  // the page stays put underneath, focus goes into the viewer and comes back to the print on close
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      back?.focus();
    };
  }, [open]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "Tab") {
      // keep Tab inside the viewer
      const items = [...(dialog.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]") ?? [])];
      if (!items.length) return;
      const [first, last] = [items[0], items[items.length - 1]];
      const wrapTo = e.shiftKey ? (document.activeElement === first ? last : null) : document.activeElement === last ? first : null;
      if (wrapTo) {
        e.preventDefault();
        wrapTo.focus();
      }
    }
  };

  const meta = piece ? designMeta(piece) : "";
  // on <body>, so it covers the menu bar too (inside <main> it would sit under the sticky header)
  if (!onClient) return null;
  return createPortal(
    <AnimatePresence>
      {piece && index !== null && (
        <motion.div
          ref={dialog}
          key="viewer"
          role="dialog"
          aria-modal="true"
          aria-label={piece.title || kindLabel(piece)}
          onKeyDown={onKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[90] flex flex-col bg-[rgba(27,35,51,0.9)] px-4 pb-5 pt-4 sm:px-8 sm:pb-8"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <div className="flex items-center justify-between gap-4">
            <p aria-live="polite" className="font-hand text-[24px] leading-none text-paper-card">
              {pad(index + 1)} / {pad(pieces.length)}
            </p>
            <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close" className={ROUND_BTN}>
              <X aria-hidden className="size-5" strokeWidth={2} />
            </button>
          </div>

          <div
            className="relative my-4 min-h-0 flex-1 sm:mx-16"
            onPointerDown={(e) => (swipeFrom.current = e.clientX)}
            onPointerUp={(e) => {
              const from = swipeFrom.current;
              swipeFrom.current = null;
              if (from !== null && Math.abs(e.clientX - from) > 50) go(e.clientX < from ? 1 : -1);
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={piece.id}
                initial={{ opacity: 0, y: 14, rotate: (seeded(piece.id) - 0.5) * 3 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
                transition={{ duration: 0.45, ease: EASE }}
                className="absolute inset-0 flex items-center justify-center"
                onClick={(e) => e.target === e.currentTarget && onClose()}
              >
                {/* the white border is the image's own padding, so the print always fits the space it has */}
                <Image
                  src={piece.src}
                  alt={designAlt(piece)}
                  width={piece.w}
                  height={piece.h}
                  sizes="(min-width: 1024px) 70vw, 100vw"
                  draggable={false}
                  className="h-auto max-h-full w-auto max-w-full select-none rounded-[6px] bg-paper-card object-contain p-2 shadow-lift sm:p-3"
                />
              </motion.div>
            </AnimatePresence>
            <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous design" className={`${ROUND_BTN} absolute -left-16 top-1/2 hidden -translate-y-1/2 sm:grid`}>
              <ArrowLeft aria-hidden className="size-5" strokeWidth={2} />
            </button>
            <button type="button" onClick={() => go(1)} disabled={index === pieces.length - 1} aria-label="Next design" className={`${ROUND_BTN} absolute -right-16 top-1/2 hidden -translate-y-1/2 sm:grid`}>
              <ArrowRight aria-hidden className="size-5" strokeWidth={2} />
            </button>
          </div>

          {/* the label card that goes with the print */}
          <div className="mx-auto flex w-full max-w-2xl items-center gap-3">
            <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous design" className={`${ROUND_BTN} sm:hidden`}>
              <ArrowLeft aria-hidden className="size-5" strokeWidth={2} />
            </button>
            <div className="min-w-0 flex-1 rounded-[6px] bg-paper-card px-4 py-3 shadow-paper sm:px-6 sm:py-4">
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-crimson">{kindLabel(piece)}</p>
              {piece.title && <p className="mt-1 text-pretty font-display text-[20px] font-semibold leading-tight sm:text-[24px]">{piece.title}</p>}
              {meta && <p className="mt-0.5 font-hand text-[21px] leading-6 text-accent">{meta}</p>}
              {piece.caption && <p className="mt-1.5 text-pretty text-[15px] font-medium leading-relaxed text-ink-graphite">{piece.caption}</p>}
              {piece.href && (
                <a href={piece.href} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[15px] font-bold text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent">
                  See it live <ArrowUpRight aria-hidden className="size-4" strokeWidth={2} />
                </a>
              )}
            </div>
            <button type="button" onClick={() => go(1)} disabled={index === pieces.length - 1} aria-label="Next design" className={`${ROUND_BTN} sm:hidden`}>
              <ArrowRight aria-hidden className="size-5" strokeWidth={2} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
