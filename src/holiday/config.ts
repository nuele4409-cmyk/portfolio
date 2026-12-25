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
/** Sat 26 Dec 2026, 11:59 PM in Lagos (WAT, UTC+1). The database checks the same moment. */
export const DEADLINE = new Date("2026-12-26T23:59:59+01:00");
export const DEADLINE_LABEL = "Saturday, December 26";
export const DRAW_LABEL = "Sunday, December 27";

export const SITE_URL = "https://bignifs.vercel.app";
export const GIFT_PATH = "/gift";
/** The link people share: opens the giveaway on the home page. */
export const SHARE_URL = `${SITE_URL}/?giveaway=1&utm_source=giveaway&utm_medium=ticket`;

export const LIMITS = { name: 80, idea: 280 } as const;

/** The giveaway's intro, and the outside-costs line shown right under it. */
export const GIVEAWAY_INTRO = "I’m building an app or website for 3 people, for free. Tell me what you’d like, and I’ll pick the 3 most useful ideas.";
export const OUTSIDE_COSTS = "My work is free. You only pay for outside costs you may need, like a domain, hosting or an app store account.";

/** "How it works", in plain words. */
export const HOW_IT_WORKS: string[] = [
  "On Sunday, December 27, I’ll choose the most useful ideas and pick 3 winners from them. I’ll email you if you win.",
  "Each winner gets a simple first version of their app or website, free: I design it and build it. We agree on the features before I start.",
  "Work starts in January and is done by early March.",
  "You only pay for outside costs you may need, like an app store account, a domain name or hosting.",
  "If you win, reply within 3 days, or the prize goes to the next person.",
  "I will show your finished app or website in my portfolio and on social media.",
];
