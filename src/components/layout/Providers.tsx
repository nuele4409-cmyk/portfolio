"use client";

import { useEffect, useState } from "react";
import { LazyMotion, MotionConfig } from "framer-motion";
import { isCalm } from "@/lib/motion";
import { ToastProvider } from "@/components/ui/Toast";
import { SmoothScroll } from "./SmoothScroll";
import { HYDRATED_CLASS } from "@/lib/intro-boot";

const loadMotionFeatures = () => import("@/lib/motion-features").then((mod) => mod.default);

export function Providers({ children }: { children: React.ReactNode }) {
  // Read once, synchronously, on the first client render: Framer fixes this per element when it
  // mounts, so it has to be right at hydration. (It only feeds context, so no DOM mismatch.)
  // "always" = movement (x/y/scale/rotate/layout) lands instantly; opacity, strokes and the
  // handwriting wipe still animate.
  const [calm] = useState(isCalm);
  // tells the boot script's slow-JS fallback that reveals are being handled
  useEffect(() => document.documentElement.classList.add(HYDRATED_CLASS), []);
  return (
    <LazyMotion features={loadMotionFeatures}>
      <MotionConfig reducedMotion={calm ? "always" : "user"}>
        <ToastProvider>
          <SmoothScroll />
          {children}
        </ToastProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
