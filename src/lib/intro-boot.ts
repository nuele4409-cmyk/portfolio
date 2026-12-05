/** Shared constants for the notebook-cover intro (server-safe: no "use client"). */
export const INTRO_EVENT = "je:intro-done";
export const INTRO_KEY = "je-intro-seen";

/** Runs before first paint (inlined in <head>). Keep it tiny and dependency-free. */
export const introBootScript = `(function(){var d=document.documentElement;try{var skip=sessionStorage.getItem("${INTRO_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches;d.classList.add(skip?"intro-skip":"intro-play");if(!skip)setTimeout(function(){d.classList.add("intro-done")},5000)}catch(e){d.classList.add("intro-skip")}})();`;
