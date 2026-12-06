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
 * TODO(Nifemi): Campus Media Network's stack. Only Paystack is listed; add the framework, database etc.
 *
 * Later, when you have time: screenshots for Sheyisusu Fashion Hub and Campus Media Network
 *   (2–4 each), and one or two more for Squared, PayProof and INSIDE!. Upload them in the admin.
 *   Optional: a timeline ("how long it took") for those two case studies.
 *
 * Note: public/images/me.jpg is the portrait you uploaded in the admin, cropped to 4:5.
 *   To use a different photo, replace that file (4:5, at least 1200 × 1500, face roughly centred).
 */
