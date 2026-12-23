/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SITE SWITCHES: things only you can fill in, and on/off toggles.
 * ─────────────────────────────────────────────────────────────────────────────
 *  Search this file for "TODO(Nifemi)" to see everything still waiting on you.
 *  Content (projects, quotes, copy) stays in src/data/portfolio.ts and the admin.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ─────────────────────────── Booking ─────────────────────────── */

/**
 * Link to book the free 30-minute call (Calendly, Cal.com, Google Calendar booking page…).
 * Empty = no "Book a free 30-min call" buttons anywhere; the email/WhatsApp layout stays as it is.
 */
export const BOOKING_URL = "https://cal.com/akangbe-oluwanifemi-ta2qvc/30min";

/* ───────────────────────── Email ───────────────────────── */

/**
 * The one address every email button, the copy-email button and the footer use.
 * Empty = the address saved in the admin (Photos & files → Contact & socials) is used.
 * Once you have an address on your own domain, put it here, e.g. "hello@yourdomain.com".
 */
export const SITE_EMAIL = "";

/* ───────────────────────── Company number ───────────────────────── */

/**
 * The big figure under the Nexus Core seal (Margin notes).
 * TODO(Nifemi): the value below is a stand-in. While `placeholder` is true it shows only on local
 *   and preview builds, never on the live site. Put in your real number and label, then set
 *   `placeholder: false` and it appears on the live site.
 */
export const NEXUS_METRIC = { value: "12+", label: "products and client builds shipped", placeholder: true };

/* ─────────────────────────── Prices ─────────────────────────── */

/**
 * Starting prices, whole amounts: `usd` in dollars, `ngn` in naira. The admin's
 * "Starting prices" (if saved) still wins over these. null = no price, "Custom quote" shows.
 */
export const PRICES = {
  web: { usd: 1500, ngn: 1000000 },
  mobile: { usd: 2500, ngn: 1500000 },
  websites: { usd: 500, ngn: 350000 },
  /** per month. Shown in USD only while `ngn` is null: add a naira figure here to show both. */
  retainer: { usd: 1200, ngn: null as number | null },
  /** graphic & brand design add-on, per design */
  design: { usd: 40, ngn: 15000 },
};

/* ───────────────────────── Draft notes ───────────────────────── */

/**
 * [TODO: …] markers and anything that is still waiting on real content show only on local
 * dev and Vercel preview builds, never on the live site.
 */
export const SHOW_TODOS =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview" || process.env.NEXT_PUBLIC_SHOW_TODOS === "1";

/* ───────────────────────── Portraits ───────────────────────── */

/**
 * New, professional photos for the home page and the About page polaroids. Drop the files at these
 * paths (4:5, at least 1200 × 1500 px, JPG). Until a file exists, the current photo stays.
 * TODO(Nifemi): send both photos (they can be the same shot).
 */
export const HERO_PORTRAIT = "/images/hero-portrait.jpg";
export const ABOUT_PORTRAIT = "/images/about-portrait.jpg";

/* ───────────────────────── Hero photo ───────────────────────── */

/**
 * The photo in the polaroid at the top of the home page. Swap the file and change this one value.
 *
 * TODO(Nifemi): send a new, professional photo to replace the current selfie (it has the Instagram
 *   "still🤍" sticker and a dotted filter baked into the image, so code can't clean it up).
 *   - Portrait, 4:5 ratio, at least 1200 × 1500 px (1600 × 2000 is ideal), JPG.
 *   - Face roughly centred and in the top half; head and shoulders; plain or soft background.
 *   - Natural light, no filters, stickers or text on the image.
 *   Save it as public/images/me.jpg (same name: nothing else to change), or under another
 *   name in public/images/ and put that path here.
 */
export const HERO_PHOTO = "/images/me.jpg"; // fallback until HERO_PORTRAIT exists

/* ───────────────────────── Testimonials ───────────────────────── */

/** Ids match `id` in the testimonials list in src/data/portfolio.ts. */
export type TestimonialId = "tamkan" | "afolag" | "gat-noble" | "inside-oau" | "nexus-core";

export type TestimonialSettings = {
  /** true = this testimonial is not shown (the "01 / 05" counter adjusts) */
  hidden: boolean;
  /** Photo URL (square works best). Empty = the drawn avatar (the current choice for everyone). */
  avatarUrl: string;
  /** Their LinkedIn profile. Empty = the name isn't a link. */
  linkedinUrl: string;
};

export const TESTIMONIALS: Record<TestimonialId, TestimonialSettings> = {
  tamkan: { hidden: false, avatarUrl: "", linkedinUrl: "" },
  afolag: { hidden: false, avatarUrl: "", linkedinUrl: "" },
  "gat-noble": { hidden: false, avatarUrl: "", linkedinUrl: "" },
  "inside-oau": { hidden: false, avatarUrl: "", linkedinUrl: "" },
  "nexus-core": { hidden: false, avatarUrl: "", linkedinUrl: "" },
};

/* ──────────────────────── Still to send me ──────────────────────── */

/*
 * TODO(Nifemi): App Store / Google Play links for INSIDE! and UTME PrepGrid once they're live.
 *   Put them in `appStoreUrl` / `playStoreUrl` on the project (or in the admin's project editor).
 *   The store badges appear on their own when a link is set.
 *
 * Later, when you have time: screenshots for Sheyisusu Fashion Hub and Campus Media Network
 *   (2–4 each), and one or two more for Squared, PayProof and INSIDE!. Upload them in the admin.
 *   Optional: a timeline ("how long it took") for those two case studies.
 *
 * The hero photo: see HERO_PHOTO above.
 */
