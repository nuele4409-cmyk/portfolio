/** Shared constants for the notebook-cover intro (server-safe: no "use client"). */
export const INTRO_EVENT = "je:intro-done";
export const INTRO_KEY = "je-intro-seen";

/**
 * Runs before first paint (inlined in <head>). Keep it tiny and dependency-free.
 * The cover plays on every full page load (phones keep tabs open for weeks, so "once per
 * session" meant most phone visits never saw it). Repeat loads in a session get the quick
 * version (already lettered, just opens); reduced-motion gets a still cover that fades.
 * The private /admin and /studio tools skip it.
 */
export const introBootScript = `(function(){var d=document.documentElement;var p=location.pathname;if(p.indexOf("/admin")===0||p.indexOf("/studio")===0){d.classList.add("intro-skip");return}try{var seen=sessionStorage.getItem("${INTRO_KEY}"),rm=matchMedia("(prefers-reduced-motion: reduce)").matches;d.classList.add("intro-play");if(seen||rm)d.classList.add("intro-quick");if(rm)d.classList.add("intro-reduce");setTimeout(function(){d.classList.add("intro-done")},7500)}catch(e){d.classList.add("intro-skip")}})();`;
