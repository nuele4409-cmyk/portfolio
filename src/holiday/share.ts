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
