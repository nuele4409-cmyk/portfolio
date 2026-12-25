/**
 * Holiday Drop v12.25. Everything for the giveaway lives in src/holiday/, plus:
 *   src/app/api/holiday/route.ts, src/app/admin/holiday/page.tsx,
 *   supabase/updates/2026-12-holiday-drop.sql (applied to the oau-app project), public/holiday/,
 *   and the mount lines marked "Holiday Drop" in (site)/layout.tsx, Hero.tsx, Footer.tsx and the
 *   case study page.
 * Turn it off: set NEXT_PUBLIC_HOLIDAY_DROP_ENABLED=false on Vercel (or flip DEFAULT_ON below) and
 * redeploy. Remove it: delete those files and the marked lines.
 */
export const DEFAULT_ON = true;

/**
 * Where entries are saved: the drop's own "holiday" schema in the oau-app Supabase project
 * (public URL + publishable key; visitors can only call the holiday_* functions).
 */
export const HOLIDAY_DB = {
  url: "https://cyduoaukbwcrvoldfsrt.supabase.co",
  key: "sb_publishable_6pd6OFMxOm_Sh2sNNyIKUw_cNLfIJwE",
};
export const HOLIDAY_DROP_ENABLED = process.env.NEXT_PUBLIC_HOLIDAY_DROP_ENABLED ? process.env.NEXT_PUBLIC_HOLIDAY_DROP_ENABLED !== "false" : DEFAULT_ON;

export const DROP_NAME = "Holiday Drop v12.25";
/** Tue 5 Jan 2027, 11:59 PM in Lagos (WAT, UTC+1). The database checks the same moment. */
export const DEADLINE = new Date("2027-01-05T23:59:59+01:00");
export const DEADLINE_LABEL = "Tue, Jan 5, 2027 · 11:59 PM WAT";
export const DRAW_LABEL = "Jan 8, 2027";

export const SITE_URL = "https://bignifs.vercel.app";
export const SHARE_URL = `${SITE_URL}/?drop=ticket&utm_source=holiday_drop&utm_medium=ticket`;
export const CRAFT_PACK_URL = "/holiday/big-nifs-craft-pack.zip";

export type Track = "gold" | "silver" | "emerald";
export const EDITIONS: { id: Track; no: string; name: string; title: string; how: string }[] = [
  { id: "gold", no: "#01 / 03", name: "Gold", title: "The Builder’s Pick", how: "Shortlisted for clarity and feasibility, then drawn at random." },
  { id: "silver", no: "#02 / 03", name: "Silver", title: "The Wildcard", how: "Drawn from everyone who finds all 3 hidden snowflakes." },
  { id: "emerald", no: "#03 / 03", name: "Emerald", title: "The Community Pick", how: "Picked from tickets shared on social media." },
];

export const LIMITS = { name: 80, title: 40, idea: 280 } as const;

/** The fine print, word for word. */
export const FINE_PRINT: { term: string; text: string }[] = [
  { term: "Scope Ceiling", text: "1 focused MVP sprint per winner: 1 core user flow, 4–5 designed screens in Figma, plus a working test build (Expo / React Native)." },
  { term: "Schedule (Q1 2027 Cohort)", text: "Entries close Tue, Jan 5, 2027 · Live draw Fri, Jan 8, 2027 · Sprint 1 (Jan 11 – Jan 25) · Sprint 2 (Feb 1 – Feb 15) · Sprint 3 (Feb 22 – Mar 8)." },
  { term: "Excluded Costs", text: "Third-party fees (Apple/Google developer accounts, paid APIs, domain/hosting, database scaling) are covered by the winner." },
  { term: "Claim Window", text: "Winners have 72 hours after the Jan 8 announcement to confirm their brief and slot; otherwise, the ticket passes to an alternate finalist." },
  { term: "Selection & Case Study", text: "Finalists are shortlisted for feasibility and real-world usefulness before the live draw; winners agree to let me document progress and publish the finished app as a portfolio case study." },
];

export const CRAFT_PACK: { title: string; detail: string }[] = [
  { title: "3 UI micro-interactions", detail: "Gift unwrap, highlighter swipe and sketch-outline button: React + CSS code, and Figma-ready SVG frames" },
  { title: "The 20-Point “Anti-Template” Polish Checklist", detail: "What I check before anything ships, as a printable page" },
  { title: "3 minimalist wallpapers", detail: "Desktop (2560×1440) and phone (1170×2532)" },
  { title: "The snow + unwrap snippet", detail: "Drop-in, no libraries, respects reduced motion" },
];

export const FLAKES = ["hero", "case-study", "footer"] as const;
export type FlakeId = (typeof FLAKES)[number];
