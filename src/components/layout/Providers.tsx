"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { isCalm } from "@/lib/motion";
import { ToastProvider } from "@/components/ui/Toast";
import { SmoothScroll } from "./SmoothScroll";

export function Providers({ children }: { children: React.ReactNode }) {
  // Read once, synchronously, on the first client render: Framer fixes this per element when it
  // mounts, so it has to be right at hydration. (It only feeds context, so no DOM mismatch.)
  // "always" = movement (x/y/scale/rotate/layout) lands instantly; opacity, strokes and the
  // handwriting wipe still animate.
  const [calm] = useState(isCalm);
  return (
    <MotionConfig reducedMotion={calm ? "always" : "user"}>
      <ToastProvider>
        <SmoothScroll />
        {children}
      </ToastProvider>
    </MotionConfig>
  );
}
