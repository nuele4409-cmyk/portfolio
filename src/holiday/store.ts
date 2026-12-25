"use client";

/**
 * The drop's memory in this browser (localStorage), plus a tiny event so every part of the page
 * (snowflakes, the modal, the snow) hears when something changes.
 */
import { useSyncExternalStore } from "react";
import { FLAKES, type FlakeId, type Track } from "./config";

const KEY = { flakes: "hd-flakes", ticket: "hd-ticket", snow: "hd-snow", mode: "hd-mode" } as const;
const EVENT = "holiday-drop";

export type TicketSummary = { serial: string; name: string; appTitle: string; track: Track; wildcard: boolean; token?: string };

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

export type HolidayState = { flakes: FlakeId[]; ticket: TicketSummary | null; snow: boolean; mode: boolean };
const EMPTY: HolidayState = { flakes: [], ticket: null, snow: true, mode: false };
let cache: HolidayState = EMPTY;
let cacheKey = "";

function snapshot(): HolidayState {
  const flakes = read<string[]>(KEY.flakes, []).filter((f): f is FlakeId => (FLAKES as readonly string[]).includes(f));
  const next: HolidayState = { flakes, ticket: read<TicketSummary | null>(KEY.ticket, null), snow: read(KEY.snow, true), mode: read(KEY.mode, false) };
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

/** Returns how many have been found, or 0 if this one was already found. */
export function findFlake(id: FlakeId): number {
  const s = snapshot();
  if (s.flakes.includes(id)) return 0;
  const flakes = [...s.flakes, id];
  write(KEY.flakes, flakes);
  return flakes.length;
}
export const saveTicket = (t: TicketSummary) => write(KEY.ticket, t);
export const setSnow = (on: boolean) => write(KEY.snow, on);
export const setMode = (on: boolean) => write(KEY.mode, on);

/** Fire-and-forget analytics: counted in the drop's own table, shown on /admin/holiday. */
export function track(name: string, props: Record<string, string | number | boolean> = {}) {
  try {
    const body = JSON.stringify({ action: "track", name, props });
    if (!navigator.sendBeacon?.("/api/holiday", new Blob([body], { type: "application/json" }))) {
      fetch("/api/holiday", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
    }
  } catch {
    /* analytics never breaks the page */
  }
}

/** The ticket's 2x Wildcard stamp, once all three snowflakes are found after entering. */
export async function boostTicket(t: TicketSummary, flakes: number) {
  if (!t.token || t.wildcard || flakes < 3) return;
  const res = await fetch("/api/holiday", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "boost", serial: t.serial, token: t.token, flakes }) }).catch(() => null);
  if (res?.ok) saveTicket({ ...t, wildcard: true });
}
