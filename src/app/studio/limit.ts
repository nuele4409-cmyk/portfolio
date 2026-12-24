/**
 * Wrong-password limit for the studio: after 5 misses in 15 minutes from one address, every
 * attempt from it is refused for 15 minutes (even the right password), with the same message.
 *
 * Kept in the server's memory, so it holds per running instance and resets on a redeploy or cold
 * start. That stops a script hammering the page; a shared store (Upstash Redis, a Supabase table)
 * would make it hold across instances.
 */
const WINDOW = 15 * 60 * 1000;
const MAX = 5;

const misses = new Map<string, { count: number; first: number; until: number }>();

export function isLockedOut(who: string, now = Date.now()) {
  const m = misses.get(who);
  return Boolean(m && m.until > now);
}

export function noteFailure(who: string, now = Date.now()) {
  const m = misses.get(who);
  const fresh = !m || now - m.first > WINDOW;
  const next = fresh ? { count: 1, first: now, until: 0 } : { ...m, count: m.count + 1 };
  if (next.count >= MAX) next.until = Math.max(next.until, now + WINDOW);
  misses.set(who, next);
  // keep the map small: forget addresses whose window and block have both passed
  if (misses.size > 5000) for (const [k, v] of misses) if (now - v.first > WINDOW && v.until < now) misses.delete(k);
}

export function clearFailures(who: string) {
  misses.delete(who);
}
