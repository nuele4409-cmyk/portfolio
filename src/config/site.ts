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
 * Link to book the free 20-minute call (Calendly, Cal.com, Google Calendar booking page…).
 * Empty = no "Book a free 20-min call" buttons anywhere; the email/WhatsApp layout stays as it is.
 */
export const BOOKING_URL = ""; // TODO(Nifemi): paste your booking link, e.g. https://cal.com/your-name/20min

/* ───────────────────────── Testimonials ───────────────────────── */

/** Ids match `id` in the testimonials list in src/data/portfolio.ts. */
export type TestimonialId = "tamkan" | "afolag" | "gat-noble" | "inside-oau" | "nexus-core";

export type TestimonialSettings = {
  /** true = this testimonial is not shown (the "01 / 05" counter adjusts) */
  hidden: boolean;
  /** Photo URL (square works best). Empty = the drawn avatar. */
  avatarUrl: string;
  /** Their LinkedIn profile. Empty = the name isn't a link. */
  linkedinUrl: string;
};

export const TESTIMONIALS: Record<TestimonialId, TestimonialSettings> = {
  // TODO(Nifemi): Mr Olamide's full name and job title (role is empty in portfolio.ts), plus a photo / LinkedIn if he's happy to share them
  tamkan: { hidden: false, avatarUrl: "", linkedinUrl: "" },
  // TODO(Nifemi): Mr Joel's full name and job title (role is empty in portfolio.ts), plus a photo / LinkedIn if he's happy to share them
  afolag: { hidden: false, avatarUrl: "", linkedinUrl: "" },
  // TODO(Nifemi): photo / LinkedIn for Mr Idowu Akangbe, if he's happy to share them
  "gat-noble": { hidden: false, avatarUrl: "", linkedinUrl: "" },
  // TODO(Nifemi): photo / LinkedIn for Zikkish, if he's happy to share them
  "inside-oau": { hidden: false, avatarUrl: "", linkedinUrl: "" },
  // TODO(Nifemi): photo / LinkedIn for Fola Adam, if he's happy to share them
  "nexus-core": { hidden: false, avatarUrl: "", linkedinUrl: "" },
};

/* ──────────────────────── Still to send me ──────────────────────── */

/*
 * TODO(Nifemi): App Store / Google Play links for INSIDE! and UTME PrepGrid once they're live.
 *   Put them in `appStoreUrl` / `playStoreUrl` on the project in src/data/portfolio.ts
 *   (or in the admin's project editor). The store badges appear on their own when a link is set.
 *
 * TODO(Nifemi): Sheyisusu Fashion Hub case study: the problem, what you built (approach + notes),
 *   timeline, and 2–4 screenshots. Only the decisions, results and one cover screenshot exist today.
 *
 * TODO(Nifemi): Campus Media Network case study: the problem, what you built (approach + notes),
 *   timeline, and 2–4 screenshots. Only the decisions, results and one cover screenshot exist today.
 *
 * TODO(Nifemi): Campus Media Network's stack. Only Paystack is listed; add the framework, database etc.
 *
 * TODO(Nifemi): Squared and PayProof have 2 screenshots each; INSIDE! has 2 (splash + feed).
 *   One or two more each (e.g. INSIDE!'s e-library, AI tutor, marketplace or a QR ticket) would round them out.
 *
 * TODO(Nifemi): public/images/me.jpg is the portrait you uploaded in the admin, cropped to 4:5.
 *   To use a different photo, replace that file (4:5, at least 1200 × 1500, face roughly centred).
 */
