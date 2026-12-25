"use client";

/**
 * The drop's memory in this browser (localStorage), plus a tiny event so every part of the page
 * (the button, the window, the snow) hears when something changes.
 */
import { useSyncExternalStore } from "react";

const KEY = { ticket: "hd-ticket2", snow: "hd-snow", mode: "hd-mode", unwrapped: "hd-unwrapped" } as const;
const EVENT = "holiday-drop";

export type TicketSummary = { serial: string; name: string };

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v == null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode: it just won't be remembered */
  }
  window.dispatchEvent(new Event(EVENT));
}

export type HolidayState = { ticket: TicketSummary | null; snow: boolean; mode: boolean; unwrapped: boolean };
const EMPTY: HolidayState = { ticket: null, snow: true, mode: false, unwrapped: false };
let cache: HolidayState = EMPTY;
let cacheKey = "";

function snapshot(): HolidayState {
  const next: HolidayState = { ticket: read<TicketSummary | null>(KEY.ticket, null), snow: read(KEY.snow, true), mode: read(KEY.mode, false), unwrapped: read(KEY.unwrapped, false) };
  const k = JSON.stringify(next);
  if (k !== cacheKey) {
    cacheKey = k;
    cache = next;
  }
  return cache;
}

function subscribe(change: () => void) {
  window.addEventListener(EVENT, change);
  window.addEventListener("storage", change);
  return () => {
    window.removeEventListener(EVENT, change);
    window.removeEventListener("storage", change);
  };
}

export const useHoliday = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY);
export const saveTicket = (t: TicketSummary) => write(KEY.ticket, t);
export const setSnow = (on: boolean) => write(KEY.snow, on);
export const setMode = (on: boolean) => write(KEY.mode, on);
export const setUnwrapped = () => write(KEY.unwrapped, true);

/** Where this visitor first came from: a ?via= tag on the link, a friend's gift, or the site that sent them. */
function firstSource(): string {
  const q = new URLSearchParams(window.location.search);
  const via = q.get("via");
  if (via) return via;
  if (q.get("from") || q.get("to")) return "friend";
  const utm = q.get("utm_source");
  if (utm === "giveaway") return q.get("utm_medium") === "gift" ? "gift-share" : "ticket-share";
  if (utm) return utm;
  let host = "";
  try {
    host = new URL(document.referrer).hostname.replace(/^www\./, "");
  } catch {
    /* no referrer */
  }
  if (!host || host === window.location.hostname) return "direct";
  const known: [RegExp, string][] = [
    [/(^|\.)(t\.co|x\.com|twitter\.com)$/, "x"],
    [/whatsapp/, "whatsapp"],
    [/instagram/, "instagram"],
    [/facebook|(^|\.)fb\.(com|me)$/, "facebook"],
    [/linkedin|lnkd\.in/, "linkedin"],
    [/tiktok/, "tiktok"],
    [/snapchat/, "snapchat"],
    [/(^|\.)google\./, "google"],
  ];
  return known.find(([re]) => re.test(host))?.[1] ?? host;
}

/**
 * An anonymous id for this browser (random letters, no name or email) and where it first came from,
 * so /admin/holiday can follow each person's steps through the gift.
 */
export function visitorTag(): { visitor: string; source: string } {
  try {
    let visitor = localStorage.getItem("hd-vid") ?? "";
    if (!/^[a-z0-9]{10,16}$/.test(visitor)) {
      const abc = "abcdefghijklmnopqrstuvwxyz0123456789";
      visitor = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => abc[b % 36]).join("");
      localStorage.setItem("hd-vid", visitor);
    }
    let source = localStorage.getItem("hd-src") ?? "";
    if (!source) {
      source = firstSource().toLowerCase().replace(/[^a-z0-9.-]+/g, "-").slice(0, 40) || "direct";
      localStorage.setItem("hd-src", source);
    }
    return { visitor, source };
  } catch {
    return { visitor: "", source: "" };
  }
}

/** Fire-and-forget steps, shown on /admin/holiday. */
export function track(name: string, props: Record<string, string | number | boolean> = {}) {
  try {
    const body = JSON.stringify({ action: "track", name, props, ...visitorTag() });
    if (!navigator.sendBeacon?.("/api/holiday", new Blob([body], { type: "application/json" }))) {
      fetch("/api/holiday", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
    }
  } catch {
    /* counting never breaks the page */
  }
}
