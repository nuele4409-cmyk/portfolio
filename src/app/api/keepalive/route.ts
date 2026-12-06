import { NextResponse } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL, cmsEnabled } from "@/lib/supabase/config";

/**
 * Called once a day by Vercel (see vercel.json). Supabase's free plan pauses a project after
 * about a week with no activity, and a paused database means no WhatsApp button, no client
 * email, no stats and no admin. One tiny uncached read a day counts as activity.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  if (!cmsEnabled) return NextResponse.json({ ok: false, reason: "no database configured" });
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/settings?select=key&limit=1`, {
      headers: { apikey: SUPABASE_KEY },
      cache: "no-store",
    });
    return NextResponse.json({ ok: res.ok, status: res.status }, { status: res.ok ? 200 : 502 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
