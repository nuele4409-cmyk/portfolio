"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { cmsEnabled } from "@/lib/supabase/config";

/** Set on a device from /admin → "Don't count my visits" (and on admin login). */
export const NO_TRACK_KEY = "je-no-track";

function sessionId() {
  try {
    let s = sessionStorage.getItem("je-sid");
    if (!s) {
      s = Math.random().toString(36).slice(2, 12);
      sessionStorage.setItem("je-sid", s);
    }
    return s;
  } catch {
    return null;
  }
}

/**
 * A random id for this browser, kept in localStorage, so one person counts once a day even when
 * their phone hops between Wi-Fi and mobile data (a new IP each time). The server only stores it
 * hashed with a salt that's deleted daily, so it can't follow anyone from one day to the next.
 */
function visitorId() {
  try {
    let v = localStorage.getItem("je-vid");
    if (!v || !/^[A-Za-z0-9-]{8,64}$/.test(v)) {
      v = crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem("je-vid", v);
    }
    return v;
  } catch {
    return null; // storage blocked: the server falls back to IP + browser
  }
}

/** Records each page view and how long it was actually looked at (visible time only). */
export function VisitTracker() {
  const pathname = usePathname();
  const firstView = useRef(true);

  useEffect(() => {
    if (!cmsEnabled || navigator.webdriver) return;
    try {
      if (localStorage.getItem(NO_TRACK_KEY)) return;
    } catch {}

    const params = new URLSearchParams(location.search);
    const payload = {
      p: pathname,
      r: firstView.current ? document.referrer : "",
      u: params.get("utm_source") ?? params.get("ref") ?? "",
      s: sessionId(),
      v: visitorId(),
      w: window.innerWidth,
    };
    firstView.current = false;

    let id: number | null = null;
    let active = 0;
    let since = document.visibilityState === "visible" ? Date.now() : 0;
    const seconds = () => Math.round((active + (since ? Date.now() - since : 0)) / 1000);
    const send = () => {
      if (id == null) return;
      const body = JSON.stringify({ id, d: seconds() });
      if (!navigator.sendBeacon?.("/api/t", body)) fetch("/api/t", { method: "POST", body, keepalive: true }).catch(() => {});
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (since) active += Date.now() - since;
        since = 0;
        send();
      } else {
        since = Date.now();
      }
    };

    fetch("/api/t", { method: "POST", body: JSON.stringify(payload), keepalive: true })
      .then((r) => (r.status === 200 ? r.json() : null))
      .then((j) => {
        if (typeof j?.id === "number") id = j.id;
      })
      .catch(() => {});

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", send);
    return () => {
      // navigating to another page: close this view out
      send();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", send);
    };
  }, [pathname]);

  return null;
}
