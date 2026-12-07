"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { STUDIO_COOKIE, passwordMatches, sessionToken } from "./auth";

export type GateState = { error?: string };

export async function unlockStudio(_: GateState, form: FormData): Promise<GateState> {
  const attempt = String(form.get("password") ?? "");
  if (!passwordMatches(attempt)) {
    // a small pause makes guessing slow
    await new Promise((r) => setTimeout(r, 600));
    return { error: "That password isn't right." };
  }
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
