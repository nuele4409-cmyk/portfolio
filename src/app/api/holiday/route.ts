import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { DEADLINE, HOLIDAY_DB, HOLIDAY_DROP_ENABLED, LIMITS } from "@/holiday/config";

/**
 * Christmas giveaway: enter an idea (name, email, idea) and count a few events.
 * Checked here and again in the database: lengths, email, a hidden field bots fill in,
 * the closing date, and how often one address may try.
 */
const rpc = (fn: string, args: Record<string, unknown>) =>
  fetch(`${HOLIDAY_DB.url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: HOLIDAY_DB.key, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
  });

// per server instance: 8 tries a minute per address (the database also caps entries per hour)
const hits = new Map<string, number[]>();
function tooFast(who: string, max = 8, windowMs = 60_000) {
  const now = Date.now();
  const list = (hits.get(who) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(who, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
const EVENTS = new Set(["gift_page_viewed", "holiday_modal_opened", "gift_opened", "ticket_minted", "ticket_png_downloaded", "ticket_shared", "card_made", "wallpaper_saved", "calendar_printed"]);
const say = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status });
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
// the anonymous visitor id and where they came from (checked again in the database)
const who = (body: Record<string, unknown>) => ({
  p_visitor: /^[a-z0-9]{10,16}$/.test(str(body.visitor)) ? str(body.visitor) : null,
  p_source: str(body.source).slice(0, 40) || null,
});

export async function POST(req: NextRequest) {
  if (!HOLIDAY_DROP_ENABLED) return say(404, { error: "The giveaway is over." });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(await req.text());
  } catch {
    return say(400, { error: "That didn’t go through. Please try again." });
  }
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const ipHash = createHash("sha256").update(`holiday-drop|${ip}`).digest("hex").slice(0, 32);

  if (body.action === "track") {
    const name = str(body.name);
    if (!EVENTS.has(name) || tooFast(`t|${ipHash}`, 60)) return new NextResponse(null, { status: 204 });
    const props = body.props && typeof body.props === "object" ? Object.fromEntries(Object.entries(body.props as Record<string, unknown>).slice(0, 6).filter(([, v]) => ["string", "number", "boolean"].includes(typeof v))) : {};
    await rpc("holiday_track", { p_name: name, p_props: props, ...who(body) }).catch(() => null);
    return new NextResponse(null, { status: 204 });
  }

  if (body.action !== "enter") return say(400, { error: "That didn’t go through. Please try again." });
  if (Date.now() > DEADLINE.getTime()) return say(410, { error: "The giveaway has closed.", closed: true });
  if (tooFast(`m|${ipHash}`)) return say(429, { error: "Too many tries. Please wait a minute and try again." });

  // spam trap: people never see the hd_extra field; bots fill it in. Act normal, save nothing.
  if (str(body.hd_extra)) return say(200, { status: "minted", ticket: { serial: "XMAS-000", name: str(body.name).slice(0, 80) } });

  const name = str(body.name);
  const email = str(body.email).toLowerCase();
  const idea = str(body.idea);
  const errors: Record<string, string> = {};
  if (!name || name.length > LIMITS.name) errors.name = "Please add your name.";
  if (!EMAIL.test(email) || email.length > 200) errors.email = "Please check your email address.";
  if (!idea || idea.length > LIMITS.idea) errors.idea = "Please tell me what you’d like built.";
  if (Object.keys(errors).length) return say(422, { error: "Please fix the boxes in red.", errors });

  const res = await rpc("holiday_mint", { p_name: name, p_email: email, p_title: null, p_idea: idea, p_track: "gold", p_flakes: 0, p_ip_hash: ipHash }).catch(() => null);
  if (!res?.ok) return say(503, { error: "Something went wrong on my side. Please try again in a few minutes." });
  const out = (await res.json()) as Record<string, unknown>;
  if (out.status === "closed") return say(410, { error: "The giveaway has closed.", closed: true });
  if (out.status === "slow") return say(429, { error: "Too many entries from this connection. Please try again later." });
  if (out.status === "taken") return say(409, { error: "This email has already entered. Use the same name you entered with to see your ticket." });
  // the entry step is counted here, not in the browser, so it is never lost; the ticket number links it to the entry
  if (out.status === "minted") await rpc("holiday_track", { p_name: "ticket_minted", p_props: { serial: String(out.serial) }, ...who(body) }).catch(() => null);
  return say(200, { status: out.status, ticket: { serial: out.serial, name: out.name } });
}
