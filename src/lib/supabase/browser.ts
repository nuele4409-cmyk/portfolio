"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL, cmsEnabled } from "./config";

let client: SupabaseClient | null = null;

/** Browser client for /admin (session kept in localStorage). null when Supabase isn't connected. */
export function supabase(): SupabaseClient | null {
  if (!cmsEnabled) return null;
  client ??= createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: "je-admin-auth" },
  });
  return client;
}
