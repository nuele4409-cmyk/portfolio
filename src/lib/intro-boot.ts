/** Shared constants for the notebook-cover intro (server-safe: no "use client"). */
export const INTRO_EVENT = "je:intro-done";
export const INTRO_KEY = "je-intro-seen";
/** Fired when the cover starts to open (the boot script adds <html class="intro-open"> at the same moment). */
export const INTRO_OPEN_EVENT = "je:intro-open";
/** The cover opens by itself this soon after the page starts loading (the name is written by then). */
export const INTRO_SHUT_MS = 1400;
/** Cover swing (keep in sync with `intro-open` in globals.css); reduced motion fades instead. */
export const INTRO_SWING_MS = 1100;
export const INTRO_FADE_MS = 600;

/** Added to <html> by Providers once React has started (see the slow-JS fallback below). */
export const HYDRATED_CLASS = "hydrated";

/**
 * Runs before first paint (inlined in <head>). Keep it tiny and dependency-free.
 *
 * 1. Marks <html class="js">. Scroll reveals only start hidden under .js (globals.css), so with
 *    JavaScript off everything is simply there. If React still hasn't started 3s in (slow phone,
 *    slow network), the class comes off again and everything shows.
 * 2. The notebook cover plays on the first page load of a session only. Any later load (another
 *    page, a refresh) skips it. Reduced-motion visitors get a still cover that fades.
 *    The private /admin and /studio tools skip it.
 * 3. Opening is driven from here, not from React, so it never waits for the page's JavaScript:
 *    the cover opens by itself at 1.4s, or at once on any key or tap. Entrances start a third of
 *    the way into the swing (intro-done).
 */
export const introBootScript = `(function(){var d=document.documentElement;d.classList.add("js");setTimeout(function(){if(!d.classList.contains("${HYDRATED_CLASS}"))d.classList.remove("js")},3000);var p=location.pathname;if(p.indexOf("/admin")===0||p.indexOf("/studio")===0){d.classList.add("intro-skip");return}try{if(sessionStorage.getItem("${INTRO_KEY}")){d.classList.add("intro-skip");return}sessionStorage.setItem("${INTRO_KEY}","1");d.classList.add("intro-play");var r=matchMedia("(prefers-reduced-motion: reduce)").matches;if(r)d.classList.add("intro-reduce");var o=0;function op(){if(o)return;o=1;window.__jeIntroAt=performance.now();d.classList.add("intro-open");removeEventListener("keydown",op);removeEventListener("pointerdown",op);dispatchEvent(new Event("${INTRO_OPEN_EVENT}"));setTimeout(function(){d.classList.add("intro-done");dispatchEvent(new Event("${INTRO_EVENT}"))},(r?${INTRO_FADE_MS}:${INTRO_SWING_MS})*.3)}setTimeout(op,${INTRO_SHUT_MS});addEventListener("keydown",op);addEventListener("pointerdown",op);setTimeout(function(){d.classList.add("intro-done")},2800)}catch(e){d.classList.add("intro-skip")}})();`;
