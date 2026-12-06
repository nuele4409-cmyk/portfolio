import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL, cmsEnabled } from "@/lib/supabase/config";
import { BOT_RE, readUA } from "@/lib/analytics/ua";

/**
 * Visit counter. The browser sends the page; the server adds where it came from (Vercel's
 * geo headers), what it ran on (user agent) and passes it to the database, which turns
 * the browser's random id (or IP + browser, if it has none) into a one-day anonymous visitor id.
 * No cookies, no IP stored.
 */
const clip = (v: unknown, n = 300) => (typeof v === "string" && v ? v.slice(0, n) : null);

async function call(fn: string, args: Record<string, unknown>) {
  return fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
  });
}

async function rpc(fn: string, args: Record<string, unknown>) {
  const res = await call(fn, args);
  return res.ok ? res.json() : null;
}

export async function POST(req: NextRequest) {
  if (!cmsEnabled) return new NextResponse(null, { status: 204 });
  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOT_RE.test(ua)) return new NextResponse(null, { status: 204 });

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(await req.text());
  } catch {
    return new NextResponse(null, { status: 400 });
  }

  // time-on-page update for a view we already recorded
  if (body.id != null) {
    const id = Number(body.id);
    const secs = Math.max(0, Math.min(1800, Math.round(Number(body.d) || 0)));
    if (Number.isFinite(id)) await rpc("track_leave", { p_id: id, p_seconds: secs }).catch(() => null);
    return new NextResponse(null, { status: 204 });
  }

  const path = clip(body.p, 200);
  if (!path || !path.startsWith("/") || path.startsWith("/admin")) return new NextResponse(null, { status: 204 });

  const h = req.headers;
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "";
  const city = h.get("x-vercel-ip-city");
  const { device, browser, os } = readUA(ua, Number(body.w) || undefined);

  // where they came from: ?utm_source wins, else the referring site (not ourselves)
  let source = clip(body.u, 80);
  const referrer = clip(body.r, 400);
  if (!source && referrer) {
    try {
      const host = new URL(referrer).hostname.replace(/^www\./, "");
      if (host && host !== req.nextUrl.hostname.replace(/^www\./, "")) source = host;
    } catch {}
  }

  const args = {
    p_ip: ip,
    p_ua: ua.slice(0, 400),
    p_path: path,
    p_referrer: referrer,
    p_source: source,
    p_country: clip(h.get("x-vercel-ip-country"), 2),
    p_region: clip(h.get("x-vercel-ip-country-region"), 10),
    p_city: city ? clip(decodeURIComponent(city), 80) : null,
    p_device: device,
    p_browser: browser,
    p_os: os,
    p_session: clip(body.s, 40),
  };
  const vid = typeof body.v === "string" && /^[A-Za-z0-9-]{8,64}$/.test(body.v) ? body.v : null;
  const id = await (async () => {
    // newer database: one visitor per browser per day (supabase/updates/2026-12-unique-visitors.sql)
    const res = await call("track_view", { ...args, p_vid: vid });
    if (res.ok) return res.json();
    // that update not run yet: record the view the old way rather than lose it
    if (res.status === 404 || res.status === 400) return rpc("track_view", args);
    return null;
  })().catch(() => null);

  return NextResponse.json({ id });
}
