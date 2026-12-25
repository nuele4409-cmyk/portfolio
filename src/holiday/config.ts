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

export const DROP_NAME = "Holiday Drop v12.25"; // internal name (admin, docs)
/** Tue 5 Jan 2027, 11:59 PM in Lagos (WAT, UTC+1). The database checks the same moment. */
export const DEADLINE = new Date("2027-01-05T23:59:59+01:00");
export const DEADLINE_LABEL = "Tuesday, January 5";
export const DRAW_LABEL = "Friday, January 8";

export const SITE_URL = "https://bignifs.vercel.app";
export const GIFT_PATH = "/gift";
/** The link people share: opens the giveaway on the home page. */
export const SHARE_URL = `${SITE_URL}/?giveaway=1&utm_source=giveaway&utm_medium=ticket`;

export const LIMITS = { name: 80, idea: 280 } as const;

/** "How it works", in plain words. */
export const HOW_IT_WORKS: string[] = [
  "On Friday, January 8, I’ll choose the most useful ideas and pick 3 winners from them. I’ll email you if you win.",
  "Each winner gets a simple app made for them, free: I design it and build it, with one main feature and up to 5 screens.",
  "Work starts in January and is done by early March.",
  "You only pay for outside costs you may need, like an app store account, a domain name or hosting.",
  "If you win, reply within 3 days, or the prize goes to the next person.",
  "I may show the finished app on my website and social media.",
];
