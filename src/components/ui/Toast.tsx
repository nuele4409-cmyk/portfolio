"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { SPRING } from "@/lib/motion";

type ToastCtx = { show: (message: string) => void };
const Ctx = createContext<ToastCtx>({ show: () => {} });

export const useToast = () => useContext(Ctx);

/** Crisp tactile toast — a little index card that slides up from the bottom. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((m: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMessage(m);
    timer.current = setTimeout(() => setMessage(null), 2400);
  }, []);

  return (
    <Ctx.Provider value={{ show }}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4">
        <AnimatePresence>
          {message && (
            <motion.div
              key={message}
              initial={{ opacity: 0, y: 24, rotate: -2, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, rotate: -0.6, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.18 } }}
              transition={SPRING}
              className="flex items-center gap-3 rounded-xl border border-rule-strong bg-paper-card px-4 py-3 text-[15px] font-bold text-ink shadow-lift"
            >
              <span className="grid size-6 place-items-center rounded-full bg-accent text-paper-card">
                <Check aria-hidden className="size-3.5" strokeWidth={2.5} />
              </span>
              {message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
