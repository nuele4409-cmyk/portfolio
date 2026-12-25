"use client";

import { SHARE_URL } from "./config";
import { track } from "./store";

/** What a friend receives when someone passes the gift on. */
export const GIFT_TEXT = "I left you a Christmas gift on Big NIFS’s portfolio 🎁 Unwrap it:";

/** Share sheet where there is one (phones), else copy the message. Returns a note to show, or "" if cancelled. */
export async function sendGift(text = GIFT_TEXT, url = SHARE_URL, from = "gift"): Promise<string> {
  try {
    if (navigator.share) {
      await navigator.share({ text, url });
      track("ticket_shared", { from, platform: "share" });
      return "";
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    track("ticket_shared", { from, platform: "copy" });
    return "Message copied. Paste it to a friend on WhatsApp or anywhere.";
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") return "";
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank", "noopener,noreferrer");
    track("ticket_shared", { from, platform: "whatsapp" });
    return "";
  }
}

const clean = (v: string | null) => (v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 22);

/** A present sent by someone: who it's to and from, read from the link (?to=&from=). */
export function readGiftNames(): { to: string; from: string } {
  if (typeof window === "undefined") return { to: "", from: "" };
  const q = new URLSearchParams(window.location.search);
  return { to: clean(q.get("to")), from: clean(q.get("from")) };
}

/** The link that opens the present for one person, with their card already made. */
export function presentLink(base: string, to: string, from: string) {
  const url = new URL(base);
  if (to.trim()) url.searchParams.set("to", to.trim());
  if (from.trim()) url.searchParams.set("from", from.trim());
  return url.toString();
}
