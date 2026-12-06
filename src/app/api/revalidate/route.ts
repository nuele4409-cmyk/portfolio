import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { SUPABASE_KEY, SUPABASE_URL, cmsEnabled } from "@/lib/supabase/config";
import { CONTENT_TAG } from "@/lib/content";

/**
 * Called by /admin after every save: checks the caller is a signed-in admin (with their own
 * session token), then expires the cached content so the live site shows the change on the
 * next visit.
 */
export async function POST(req: NextRequest) {
  if (!cmsEnabled) return NextResponse.json({ ok: false }, { status: 503 });
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ ok: false }, { status: 401 });

  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_admin`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: "{}",
    cache: "no-store",
  });
  if (!res.ok || (await res.json()) !== true) return NextResponse.json({ ok: false }, { status: 403 });

  revalidateTag(CONTENT_TAG, { expire: 0 });
  return NextResponse.json({ ok: true });
}
