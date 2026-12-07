import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/** The studio's lock. Set STUDIO_PASSWORD in the environment (Vercel → Settings → Environment Variables). */
export const STUDIO_COOKIE = "studio_session";

/** The password as saved, minus stray spaces and the quotes people often paste around it in Vercel. */
const password = () => (process.env.STUDIO_PASSWORD ?? "").trim().replace(/^(["'])(.*)\1$/, "$2").trim();

export const studioConfigured = () => password().length > 0;

/** The cookie holds a hash of the password, never the password, so changing it signs everyone out. */
export const sessionToken = () => createHash("sha256").update(`post-studio:${password()}`).digest("hex");

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export const passwordMatches = (attempt: string) => studioConfigured() && same(attempt.trim(), password());

export async function hasStudioAccess() {
  if (!studioConfigured()) return false;
  const value = (await cookies()).get(STUDIO_COOKIE)?.value ?? "";
  return same(value, sessionToken());
}
