"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { STUDIO_COOKIE, passwordMatches, sessionToken } from "./auth";
import { clearFailures, isLockedOut, noteFailure } from "./limit";

export type GateState = { error?: string };

/** The only thing a wrong (or blocked) attempt is told, so the page gives nothing away. */
const WRONG = "That password isn't right.";

export async function unlockStudio(_: GateState, form: FormData): Promise<GateState> {
  const attempt = String(form.get("password") ?? "");
  const h = await headers();
  const who = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  // a small pause on every miss makes guessing slow; too many misses blocks the address for a while
  if (isLockedOut(who) || !passwordMatches(attempt)) {
    noteFailure(who);
    await new Promise((r) => setTimeout(r, 600));
    return { error: WRONG };
  }
  clearFailures(who);
  (await cookies()).set(STUDIO_COOKIE, sessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/studio",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/studio");
}

export async function lockStudio() {
  (await cookies()).delete({ name: STUDIO_COOKIE, path: "/studio" });
  redirect("/studio");
}
