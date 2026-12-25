import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/config";
import { DEADLINE, HOLIDAY_DROP_ENABLED, LIMITS } from "@/holiday/config";

/**
 * Holiday Drop: mint a Golden Ticket, add the 2x Wildcard stamp, count an event.
 * Checked here and again in the database: lengths, email, track, the honeypot, the deadline,
 * and how often one address may try.
 */
const rpc = (fn: string, args: Record<string, unknown>) =>
  fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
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
const TRACKS = new Set(["gold", "silver", "emerald"]);
const EVENTS = new Set(["holiday_modal_opened", "craft_pack_downloaded", "snow_snippet_copied", "snowflake_found", "ticket_minted", "ticket_png_downloaded", "ticket_shared"]);
const say = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status });
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export async function POST(req: NextRequest) {
  if (!HOLIDAY_DROP_ENABLED) return say(404, { error: "The Holiday Drop is over." });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(await req.text());
  } catch {
    return say(400, { error: "That didn’t come through. Try again." });
  }
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const ipHash = createHash("sha256").update(`holiday-drop|${ip}`).digest("hex").slice(0, 32);

  if (body.action === "track") {
    const name = str(body.name);
    if (!EVENTS.has(name) || tooFast(`t|${ipHash}`, 60)) return new NextResponse(null, { status: 204 });
    const props = body.props && typeof body.props === "object" ? Object.fromEntries(Object.entries(body.props as Record<string, unknown>).slice(0, 6).filter(([, v]) => ["string", "number", "boolean"].includes(typeof v))) : {};
    await rpc("holiday_track", { p_name: name, p_props: props }).catch(() => null);
    return new NextResponse(null, { status: 204 });
  }

  if (body.action === "boost") {
    const serial = str(body.serial);
    const token = str(body.token);
    if (!/^XMAS-\d{3,}$/.test(serial) || !/^[0-9a-f-]{36}$/i.test(token) || tooFast(`b|${ipHash}`, 10)) return say(400, { error: "Couldn’t update that ticket." });
    const res = await rpc("holiday_boost", { p_serial: serial, p_token: token, p_flakes: Number(body.flakes) || 0 }).catch(() => null);
    const ok = res?.ok ? await res.json() : false;
    return ok ? say(200, { ok: true }) : say(400, { error: "Couldn’t update that ticket." });
  }

  if (body.action !== "mint") return say(400, { error: "Unknown request." });
  if (Date.now() > DEADLINE.getTime()) return say(410, { error: "Entries are closed.", closed: true });
  if (tooFast(`m|${ipHash}`)) return say(429, { error: "That’s a lot of tries. Wait a minute and try again." });

  // the honeypot: people never see this field, bots fill it in. Act normal, save nothing.
  if (str(body.website)) return say(200, { status: "minted", ticket: { serial: "XMAS-000", name: str(body.name).slice(0, 80), appTitle: str(body.appTitle).slice(0, 40), track: "gold", wildcard: false } });

  const name = str(body.name);
  const email = str(body.email).toLowerCase();
  const appTitle = str(body.appTitle);
  const appIdea = str(body.appIdea);
  const track = str(body.track);
  const errors: Record<string, string> = {};
  if (!name || name.length > LIMITS.name) errors.name = "Add your full name.";
  if (!EMAIL.test(email) || email.length > 200) errors.email = "That email doesn’t look right.";
  if (!appTitle || appTitle.length > LIMITS.title) errors.appTitle = `Give your app a title (up to ${LIMITS.title} characters).`;
  if (!appIdea || appIdea.length > LIMITS.idea) errors.appIdea = `Describe the idea in up to ${LIMITS.idea} characters.`;
  if (!TRACKS.has(track)) errors.track = "Pick a ticket.";
  if (body.agree !== true) errors.agree = "Tick the box to agree to the fine print.";
  if (Object.keys(errors).length) return say(422, { error: "Check the fields marked in red.", errors });

  const res = await rpc("holiday_mint", { p_name: name, p_email: email, p_title: appTitle, p_idea: appIdea, p_track: track, p_flakes: Math.max(0, Math.min(3, Number(body.flakes) || 0)), p_ip_hash: ipHash }).catch(() => null);
  if (!res?.ok) return say(503, { error: "Tickets can’t be minted right now. Try again in a little while." });
  const out = (await res.json()) as Record<string, unknown>;
  if (out.status === "closed") return say(410, { error: "Entries are closed.", closed: true });
  if (out.status === "slow") return say(429, { error: "A few tickets came from here already. Try again in an hour." });
  if (out.status === "taken") return say(409, { error: "That email already has a ticket. Use the same name you entered with to see it again." });
  return say(200, { status: out.status, ticket: { serial: out.serial, name: out.name, appTitle: out.appTitle, track: out.track, wildcard: out.wildcard, token: out.token } });
}
