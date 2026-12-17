"use client";

import { useEffect, useState } from "react";

/**
 * The notebook-cover intro plays on the first page load of a session. While it is on screen,
 * entrance animations wait for it, so the page "writes itself" as the cover swings open.
 *
 * <html> classes (set by an inline script in <head> before first paint):
 *   intro-play  → the cover is showing
 *   intro-done  → the cover has started opening, entrances may run
 *   intro-skip  → any later load in the session (or /admin, /studio): no cover at all
 */
import { INTRO_EVENT } from "./intro-boot";

export { INTRO_EVENT, INTRO_KEY } from "./intro-boot";

export function introPending() {
  if (typeof document === "undefined") return true;
  const c = document.documentElement.classList;
  return c.contains("intro-play") && !c.contains("intro-done");
}

/** False until the intro cover has opened (or immediately true when there is no intro). */
export function useIntroReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!introPending()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads a class the boot script set before hydration; unknowable during the server render
      setReady(true);
      return;
    }
    const on = () => setReady(true);
    window.addEventListener(INTRO_EVENT, on);
    const failsafe = window.setTimeout(on, 3000);
    return () => {
      window.removeEventListener(INTRO_EVENT, on);
      window.clearTimeout(failsafe);
    };
  }, []);
  return ready;
}
