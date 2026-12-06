/**
 * Supabase connection. Both values are PUBLIC by design (the publishable/anon key only
 * allows what the database's row-level security policies allow), so they can live in
 * Vercel env vars or be pasted here as fallbacks.
 */
const PROJECT_URL = "https://ucfnynlkuiiacmoxzzzs.supabase.co";
const PUBLISHABLE_KEY = "sb_publishable_aTxdun0qHBt6y2E9a2jUZQ_y7Kyb44q";

export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || PROJECT_URL).replace(/\/$/, "");
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || PUBLISHABLE_KEY;

/** false until a Supabase project is connected: the site then serves the built-in content */
export const cmsEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const MEDIA_BUCKET = "media";
