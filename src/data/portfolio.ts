/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  PORTFOLIO CONTENT — the only file you need to edit.
 * ─────────────────────────────────────────────────────────────────────────────
 *  Every word, project, price and testimonial on the site lives here.
 *  Layout components read from these exports, so you never have to touch JSX
 *  to update content.
 *
 *  ✦ Everything below is SAMPLE content written to show the tone and length
 *    that works best in each slot. Replace names, companies, numbers and
 *    quotes with your own real ones before you publish.
 *
 *  Assets
 *  - Portrait ............ /public/images/portrait.jpg   (4:5, ≥ 1200px tall)
 *  - Client logos ........ /public/logos/<name>.svg       (monochrome SVG)
 *  - Project mockups ..... /public/images/work/<slug>-*.png (optional — the
 *                          site renders coded device mockups until you add them)
 *  - Resume .............. /public/resume.pdf
 *  - Social preview ...... generated from `site` by src/app/opengraph-image.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { PRICES, type TestimonialId } from "@/config/site";

/* ────────────────────────────── Types ────────────────────────────── */

export type ProjectCategory = "mobile" | "web" | "system";

export type Platform = {
  kind: "appstore" | "playstore" | "web" | "figma";
  label: string;
  href: string;
};

export type VisualPalette = {
  /** Background of the app/site being shown */
  bg: string;
  /** Card / surface color inside the UI */
  surface: string;
  /** Brand color of the product */
  brand: string;
  /** Text color inside the UI */
  ink: string;
  /** A soft secondary tint */
  soft: string;
};

export type ProjectVisual = {
  /** Which coded mockup to render */
  kind: "phone" | "browser" | "system";
  /** Which screen design to render inside the frame */
  screen: "finance" | "fitness" | "landing" | "editorial" | "tokens" | "dashboard" | "campus" | "exam" | "ledger" | "voting" | "support" | "sketch";
  palette: VisualPalette;
  /**
   * Optional: drop a real screenshot in /public/images/work and set it here.
   * When present it replaces the coded mockup (keep the same aspect ratio:
   * phone 9:19.5, browser 16:10).
   */
  image?: string;
};

export type CaseStudy = {
  tagline: string;
  timeline: string;
  team: string;
  tools: string[];
  problem: string[];
  exploration: {
    intro: string;
    notes: { title: string; body: string }[];
  };
  decisions: { title: string; body: string }[];
  results: { value: string; label: string }[];
  quote?: { text: string; author: string; role: string };
  /** Optional screenshots / photos shown as pinned prints in the case study */
  gallery?: { src: string; caption?: string }[];
};

export type Project = {
  slug: string;
  title: string;
  category: ProjectCategory;
  categoryLabel: string;
  year: string;
  featured: boolean;
  /** Max ~2 lines: the problem and the outcome */
  summary: string;
  /** 1–2 hard proof metrics */
  metrics: string[];
  role: string;
  platforms: Platform[];
  /** Tiny handwritten margin note beside the visual (optional, use on one project) */
  annotation?: string;
  /** Short status chip, e.g. "Public beta" (optional) */
  status?: string;
  /** Store links: the App Store / Google Play badges only show once these are set */
  appStoreUrl: string;
  playStoreUrl: string;
  visual: ProjectVisual;
  caseStudy: CaseStudy;
};

/* ────────────────────────────── Site ────────────────────────────── */

export const site = {
  name: "Akangbe Oluwanifemi Emmanuel", // ← full name (footer, page titles, social preview)
  nickname: "Big NIFS! 𓃵", // ← what people call you: logo, photo caption, intro cover
  monogram: "BN", // ← initials for the wordmark badge
  handle: "@big_nifs", // ← social handle: the signature on every post made in /studio
  // One clear positioning. Design and social media sit underneath it as proof (Scrapbook, Margin notes).
  role: "Full-stack web & mobile engineer who also designs",
  company: { name: "Nexus Core Innovations Limited", rc: "RC 9980742" },
  location: "Ile-Ife, Nigeria · Remote worldwide",
  // Email and social links are set in the admin (Photos & files → Contact & socials).
  // These are only used until then.
  email: "",
  url: "https://bignifs.vercel.app", // ← your production domain (used for OG + sitemap)
  resumeUrl: "", // ← upload a PDF in the admin to show the "Download résumé" button
  availability: { open: true, label: "Open for web, mobile, AI & design projects" },
  portrait: {
    // Upload your photo in the admin. This placeholder is used until then.
    src: "/images/portrait.svg",
    alt: "Akangbe Oluwanifemi Emmanuel (Big NIFS!), smiling",
    width: 960,
    height: 1200,
  },
  description:
    "Big NIFS! (Akangbe Oluwanifemi Emmanuel) is a full-stack web and mobile engineer who also designs, based in Ile-Ife, Nigeria, and the founder of Nexus Core Innovations Limited. Available for remote work.",
  // Built-in defaults: a link saved in the admin replaces these; a blank admin field falls back to them.
  socials: [{ label: "GitHub", href: "https://github.com/nuele4409-cmyk", icon: "github" }] as { label: string; href: string; icon: "linkedin" | "x" | "github" | "instagram" }[],
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Work", href: "/work" },
  // only shown once there's design work to see (added in the admin)
  { label: "Design", href: "/design" },
  { label: "Services", href: "/#services" },
  { label: "Testimonials", href: "/#testimonials" },
];

/* ────────────────────────────── 01 Hero ────────────────────────────── */

export const hero = {
  /** Small proof row under the hero buttons */
  proof: ["9,000+ students on my CBT platform", "13.4k+ community", "Registered company RC 9980742"],
  // The headline, in pieces: `hl` pieces get a highlighter swipe, one after another; `br` starts a new line after the piece
  headline: [
    { t: "I " },
    { t: "design", hl: true },
    { t: " it.", br: true },
    { t: "I " },
    { t: "build", hl: true },
    { t: " it.", br: true },
    { t: "I ship it." },
  ] as { t: string; hl?: boolean; br?: boolean }[],
  // Option A (live). Option B is in the report: swap the headline and these lines to use it.
  sub: [
    "I'm a full-stack web and mobile engineer who also designs, so the app you approve in Figma is the app that ships. My apps and portals already handle real traffic.",
    "I work with startups, businesses and organisations that want a solid product shipped without the extra fluff.",
  ],
  primaryCta: { label: "View my work", href: "/#work" },
  secondaryCta: { label: "Download résumé", href: "" },
  // Handwritten margin note pointing at the portrait — keep it under 5 words
  annotation: "that's me, hi!",
  stats: [
    { value: "10+", label: "Apps & platforms live" },
    { value: "13.4k+", label: "People in my community" },
    { value: "9,000+", label: "Students on my edtech portals" },
  ],
};

/* ────────────────────────────── 02 Logos ────────────────────────────── */
/**
 * Outside brands and teams I've worked with (not my own company or products), shown as typographic wordmarks.
 * To use real logos: add `src: "/logos/name.svg"` (monochrome SVG works best).
 */
export type Logo = {
  name: string;
  src?: string;
  mark: "circle" | "square" | "triangle" | "slash" | "ring" | "bars";
  style: "sans" | "serif" | "mono";
};

export const logos: Logo[] = [
  { name: "Gat Noble Ventures", mark: "square", style: "serif" },
  { name: "Afolag Golden Profile", mark: "circle", style: "serif" },
  { name: "Tamkan Nigeria", mark: "triangle", style: "sans" },
  { name: "OTA FEST", mark: "bars", style: "mono" },
  { name: "Kayikunmi", mark: "slash", style: "sans" },
  { name: "Hertz Foundation", mark: "ring", style: "serif" },
  { name: "NACOS OAU", mark: "square", style: "mono" },
  { name: "Crème de la Style", mark: "circle", style: "serif" },
];

/* ────────────────────────────── Design work ────────────────────────────── */

export type DesignKind = "print" | "social" | "ui";

/** One finished design, shown as a taped print in the scrapbook. */
export type DesignPiece = {
  id: string;
  title: string;
  kind: DesignKind;
  /** Who it was for. Empty = my own work */
  client: string;
  year: string;
  /** One short line about what it was for */
  caption: string;
  src: string;
  /** The image's size in pixels, so each print keeps its shape before it loads */
  w: number;
  h: number;
  /** Optional: the live post, a Figma file, a Behance page… */
  href: string;
  /** Shown on the home page (the first 6) */
  featured: boolean;
};

export const designSection = {
  eyebrow: "Scrapbook",
  headline: "Things I've designed.",
  sub: "Flyers, posters, social media graphics and app screens. Tap any piece to see it up close.",
};

export const designKinds: { id: DesignKind; label: string }[] = [
  { id: "print", label: "Flyers & posters" },
  { id: "social", label: "Social media" },
  { id: "ui", label: "UI & app design" },
];

/**
 * TODO(Nifemi): your design work. Add pieces in the admin (Design work): upload the image and fill
 * in the title, type, client and year. The Scrapbook section, the /design page and the "Design" link
 * in the menu only appear once at least one piece is published.
 */
export const designWork: DesignPiece[] = [];

/* ────────────────────────────── 03 Projects ────────────────────────────── */

export const workSection = {
  eyebrow: "Selected work",
  headline: "Things I've built.",
  sub: "The ones I'm proudest of. There's more on the work page.",
};

export const workFilters: { id: "all" | ProjectCategory; label: string }[] = [
  { id: "all", label: "All work" },
  { id: "mobile", label: "Mobile apps" },
  { id: "web", label: "Web apps & sites" },
];

export const projects: Project[] = [
  {
    slug: "inside",
    title: "INSIDE!",
    category: "mobile",
    categoryLabel: "Mobile app",
    year: "2026",
    featured: true,
    summary:
      "University students run campus life across WhatsApp groups, loose PDFs and payment links. I built INSIDE!, one app for every university, with a social feed, e-library, CGPA calculator, an AI tutor, a marketplace, QR event tickets and creator rewards. Its flagship campus is Obafemi Awolowo University.",
    metrics: ["80+ beta testers", "13.4k+ community"],
    role: "Founder & lead engineer (mobile & AI)",
    platforms: [{ kind: "web", label: "Inside OAU!, the flagship (beta)", href: "https://insideoau.app" }],
    annotation: "campus life, one app",
    status: "Public beta",
    appStoreUrl: "",
    playStoreUrl: "",
    visual: {
      kind: "phone",
      screen: "campus",
      palette: { bg: "#0C0C0E", surface: "#141517", brand: "#FFFFFF", ink: "#F5F5F5", soft: "#262626" },
      image: "/images/work/inside-feed.jpg",
    },
    caseStudy: {
      tagline: "One campus app for every university, starting with OAU.",
      timeline: "5 months · 2026",
      team: "Me as lead engineer, with our CTO and COO at Nexus Core",
      tools: ["React Native", "Expo SDK 57", "TypeScript", "Supabase", "PostgreSQL", "LLM APIs", "Paystack"],
      problem: [
        "On university campuses, news, notes and student business happen across hundreds of messy WhatsApp groups and payment links nobody fully trusts. Obafemi Awolowo University, our first campus, was no different.",
        "Students miss important academic updates, struggle to find past questions, and buying an event ticket or paying a student vendor takes far more effort than it should.",
      ],
      exploration: {
        intro:
          "Running a campus media channel with 13,400+ followers showed me what frustrates students every day, so I built the app around things they already do. I went with a clean, dark, X-style layout for speed, added an AI study assistant, and put beta builds on Google Play and TestFlight for over 80 students and class reps.",
        notes: [
          { title: "Audience first", body: "With 13k+ students already following us, we had real testers and honest feedback from day one." },
          { title: "Made for bad network", body: "Campus data drops a lot, so the feed and study materials are saved on the phone." },
          { title: "Tiny fees win", body: "A flat ₦50 ticket fee gave student event organisers no reason to say no." },
        ],
      },
      decisions: [
        { title: "Expo + Supabase", body: "One codebase let us ship to TestFlight and the Play Console at the same time, with live data sync." },
        { title: "Black and white only", body: "Leaving out colour keeps busy feeds, timetables and listings easy to read on small screens." },
        { title: "Built for more campuses", body: "INSIDE! is one platform for every university, and each campus gets its own space on it. Inside OAU!, at Obafemi Awolowo University, is the flagship." },
      ],
      results: [
        { value: "80+", label: "Students and class reps in the beta" },
        { value: "7", label: "Features in one app" },
        { value: "13.4k", label: "People ready for the public launch" },
      ],
      quote: {
        text: "Nifemi doesn't waste time talking—he takes an idea and pushes a working iOS and Android build before most people finish planning.",
        author: "Fola Adam",
        role: "CTO, Nexus Core Innovations Limited",
      },
      gallery: [
        { src: "/images/work/inside-splash.jpg", caption: "Own. Aspire. Unite." },
        { src: "/images/work/inside-feed.jpg", caption: "events with tickets, then the feed" },
      ],
    },
  },
  {
    slug: "utme-prepgrid",
    title: "UTME PrepGrid",
    category: "mobile",
    categoryLabel: "Mobile & web app",
    year: "2026",
    featured: true,
    summary:
      "Students preparing for JAMB needed realistic CBT practice that still works when their data doesn't. I built a web CBT portal used by over 9,000 students, then UTME PrepGrid, an offline-first Flutter app with a full JAMB simulator.",
    metrics: ["9,000+ students", "Works offline"],
    role: "Solo full-stack & Flutter developer",
    platforms: [],
    annotation: "9,000+ students prepped",
    status: "Store release coming",
    appStoreUrl: "",
    playStoreUrl: "",
    visual: {
      kind: "phone",
      screen: "exam",
      palette: { bg: "#F9FBFC", surface: "#FFFFFF", brand: "#3C82F5", ink: "#0F172A", soft: "#E6EFFD" },
      image: "/images/work/utme-prepgrid.jpg",
    },
    caseStudy: {
      tagline: "CBT exam practice that keeps working offline.",
      timeline: "6 months, over a few versions · 2026",
      team: "Just me, with 7 tutors writing the questions",
      tools: ["Flutter", "Dart", "SQLite (Drift)", "Supabase", "HTML", "CSS", "JavaScript"],
      problem: [
        "Thousands of Nigerian school leavers prepare for JAMB and Post-UTME with old PDFs, or with websites that fall over when mobile data drops.",
        "Without timed, realistic practice, even strong students lose marks to poor time management on exam day.",
      ],
      exploration: {
        intro:
          "I started with simple web CBT portals, run alongside free online crash classes, to see how they held up with lots of students at once. After more than 9,000 candidates had used them, I built UTME PrepGrid in Flutter, with the questions stored on the phone so a full exam runs smoothly offline.",
        notes: [
          { title: "Daily mocks spread fast", body: "Posting a fresh PIN in study groups each day brought a rush of students taking the mock together." },
          { title: "Web first, app second", body: "The web portals proved people wanted this before I spent time on offline mobile storage." },
        ],
      },
      decisions: [
        { title: "Questions saved on the phone", body: "Storing questions locally with SQLite (Drift) means no lag and no lost answers in a timed exam, even on bad network." },
        { title: "One Flutter codebase", body: "The same code runs on Android, iOS and the web." },
      ],
      results: [
        { value: "7,000+", label: "UTME candidates on the first portal" },
        { value: "2,000+", label: "Post-UTME applicants in 2026" },
        { value: "<1s", label: "To move between questions" },
      ],
      quote: {
        text: "Thousands of students logged in at once and the CBT site never crashed once. The kids got used to the timer before their actual exam.",
        author: "Tutor",
        role: "Post-UTME Prep Academy",
      },
      gallery: [
        { src: "/images/work/utme-prepgrid.jpg", caption: "today's mock, behind a daily code" },
        { src: "/images/work/utme-prepgrid-subjects.jpg", caption: "4,700+ questions across 4 subjects" },
        { src: "/images/work/utme-prepgrid-question.jpg", caption: "timer, calculator, read aloud" },
        { src: "/images/work/utme-prepgrid-review.jpg", caption: "every answer explained" },
      ],
    },
  },
  {
    slug: "squared",
    title: "Squared",
    category: "web",
    categoryLabel: "Onchain web app",
    year: "2026",
    featured: true,
    summary:
      "Splitting bills with friends usually ends with someone forgetting what they owe. For the Spark Hackathon I built Squared, a web app on Monad Testnet that records IOUs onchain and lets friends settle up.",
    metrics: ["Spark Hackathon 2026", "Live on Monad Testnet"],
    role: "Full-stack & smart contract developer",
    platforms: [{ kind: "web", label: "Live demo", href: "https://squared-alpha.vercel.app" }],
    annotation: "hackathon build",
    appStoreUrl: "",
    playStoreUrl: "",
    visual: {
      kind: "browser",
      screen: "ledger",
      palette: { bg: "#1A1714", surface: "#23201C", brand: "#9D8CFF", ink: "#F2EEE6", soft: "#2E2A25" },
      image: "/images/work/squared.jpg",
    },
    caseStudy: {
      tagline: "Friendly IOUs, recorded onchain.",
      timeline: "2 weeks · July 2026",
      team: "Solo hackathon build",
      tools: ["Solidity", "React", "Vite", "wagmi", "viem", "Vercel"],
      problem: [
        "Small loans and shared costs between friends run on memory and trust. When there's a disagreement, there's no shared record both people can check.",
        "Normal bill-splitting apps keep that record on their own servers, where neither person really owns it.",
      ],
      exploration: {
        intro:
          "I wrote a small Solidity contract that logs IOUs and settlements on Monad Testnet, then built a simple React + Vite front end with wagmi and viem, so connecting a wallet and creating an IOU takes seconds.",
        notes: [
          { title: "Fast chains feel normal", body: "Monad confirms so quickly that the app feels like any ordinary web app." },
          { title: "Typed wallet hooks", body: "Using viem and wagmi cut down wallet bugs while shipping under hackathon pressure." },
        ],
      },
      decisions: [
        { title: "Keep the contract small", body: "Storing only what's needed keeps gas costs low for every IOU." },
        { title: "No crypto jargon", body: "Creating an IOU reads like sending a receipt, not like making a transaction." },
      ],
      results: [
        { value: "2 wks", label: "From idea to a working app" },
        { value: "Live", label: "On Monad Testnet, submitted on time" },
      ],
      gallery: [
        { src: "/images/work/squared-dashboard.jpg", caption: "who owes who, at a glance" },
        { src: "/images/work/squared-add-debt.jpg", caption: "logging a debt: one transaction" },
      ],
    },
  },
  {
    slug: "oscess",
    title: "OSCESS",
    category: "web",
    categoryLabel: "Web platform",
    year: "2026",
    featured: false,
    summary:
      "When students are in crisis, the help they need is usually buried on old university pages. I built OSCESS, a simple site that gets students to urgent contacts, peer support and guidance quickly.",
    metrics: ["Help in two taps", "Built in 3 weeks"],
    role: "Lead front-end & full-stack developer",
    platforms: [{ kind: "web", label: "Live prototype", href: "https://oscess.vercel.app" }],
    annotation: "student support hub",
    status: "Live prototype",
    appStoreUrl: "",
    playStoreUrl: "",
    visual: {
      kind: "browser",
      screen: "support",
      palette: { bg: "#F8F6F1", surface: "#FFFFFF", brand: "#0F5C55", ink: "#13212B", soft: "#DDF3EE" },
      image: "/images/work/oscess.jpg",
    },
    caseStudy: {
      tagline: "Crisis and peer support for university students, made easy to find.",
      timeline: "3 weeks · October 2026",
      team: "Lead developer on a team project",
      tools: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Vercel"],
      problem: [
        "When students face serious stress, a health scare or an emergency on campus, the helpline numbers and counselling details are usually hidden on outdated university portals.",
        "In moments like that, people need something calm and fast that doesn't make them search.",
      ],
      exploration: {
        intro:
          "I designed a clean, distraction-free Next.js site focused on getting people to the right help quickly. An anonymous chat with a volunteer listener, emergency numbers you can tap to call, and short wellness guides are all within two taps on a phone.",
        notes: [
          { title: "Speed calms people down", body: "Fast pages and obvious buttons matter most when someone is stressed." },
          { title: "Easy to grow", body: "Keeping the Next.js layouts modular made adding new kinds of support simple." },
        ],
      },
      decisions: [
        { title: "Next.js on Vercel", body: "Server-rendered pages load fast and stay up." },
        { title: "High contrast, calm type", body: "The key buttons stand out straight away, with nothing competing for attention." },
      ],
      results: [
        { value: "2 taps", label: "To reach urgent help on a phone" },
        { value: "Prototype", label: "Live at oscess.vercel.app" },
      ],
      gallery: [
        { src: "/images/work/oscess-support.jpg", caption: "three ways to get support" },
        { src: "/images/work/oscess-chat.jpg", caption: "anonymous chat, no sign-up" },
        { src: "/images/work/oscess-get-help.jpg", caption: "tap a number to call" },
        { src: "/images/work/oscess-resources.jpg", caption: "short, gentle guides" },
      ],
    },
  },
  {
    slug: "payproof",
    title: "PayProof",
    category: "web",
    categoryLabel: "Fintech web app",
    year: "2026",
    featured: false,
    summary:
      "Sellers who take orders on WhatsApp get cheated with fake payment screenshots. I built PayProof, which checks every transfer with Monnify and holds the money until the buyer confirms delivery.",
    metrics: ["Payments checked with Monnify", "Paid out after delivery"],
    role: "Full-stack developer",
    platforms: [{ kind: "web", label: "Code on GitHub", href: "https://github.com/nuele4409-cmyk/payproof" }],
    annotation: "no more fake receipts",
    status: "Code on GitHub",
    appStoreUrl: "",
    playStoreUrl: "",
    visual: {
      kind: "browser",
      screen: "sketch",
      palette: { bg: "#EDE4D3", surface: "#F5F0E6", brand: "#1F5C3F", ink: "#1E1A14", soft: "#E3DCCB" },
      image: "/images/work/payproof.jpg",
    },
    caseStudy: {
      tagline: "Escrow for WhatsApp sellers: payments checked with the bank, not with screenshots.",
      timeline: "2026",
      team: "Solo",
      tools: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "Prisma", "PostgreSQL (Neon)", "Upstash Redis", "Monnify"],
      problem: [
        "Lots of sellers run their shop on WhatsApp and get paid by bank transfer. The buyer sends a screenshot as proof, and a fake screenshot is an easy way to steal from them.",
        "Checking every transfer by hand is slow, and buyers have to trust the seller to deliver once they've paid.",
      ],
      exploration: {
        intro:
          "I kept the way these shops already work: the seller shares a link on WhatsApp and the buyer pays by transfer. PayProof just takes the guessing out of it.",
        notes: [
          { title: "No sign-up to buy", body: "Buyers check out with a name and phone number. An account is only for tracking an order afterwards." },
          { title: "An account number per seller", body: "Monnify gives every seller their own reserved account, so each payment lands with the right shop." },
          { title: "Help on every order", body: "An AI assistant panel sits on each order to answer questions about it." },
        ],
      },
      decisions: [
        { title: "Ask the bank, not the buyer", body: "When Monnify reports a payment, PayProof checks it against Monnify's API before the order moves on." },
        { title: "Pay the seller after delivery", body: "The money only goes to the seller once the buyer confirms the item arrived." },
        { title: "One timeline for both sides", body: "Buyer and seller follow the same order stages, from payment to shipping to payout, and suspicious orders get flagged." },
      ],
      results: [
        { value: "0", label: "Screenshots needed to prove a payment" },
        { value: "6", label: "Order stages, from payment to payout" },
      ],
      gallery: [
        { src: "/images/work/payproof-how-it-works.jpg", caption: "three steps, zero screenshots" },
        { src: "/images/work/payproof-ledger.jpg", caption: "every sale on the record" },
      ],
    },
  },
  {
    slug: "sheyisusu-fashion-hub",
    title: "Sheyisusu Fashion Hub",
    category: "web",
    categoryLabel: "E-commerce site",
    year: "2026",
    featured: false,
    summary:
      "A full online store for a fashion brand: shop, product pages, cart, OPay checkout, flash sales and customer accounts, with a back office for orders, products, customers and promotions.",
    metrics: ["OPay checkout", "Full admin back office"],
    role: "Full-stack developer",
    platforms: [{ kind: "web", label: "Live site", href: "https://sheyisusu-fashion-hub.vercel.app" }],
    annotation: "a whole shop, end to end",
    appStoreUrl: "",
    playStoreUrl: "",
    visual: {
      kind: "browser",
      screen: "sketch",
      palette: { bg: "#FFFFFF", surface: "#F5F3FF", brand: "#6D28D9", ink: "#111111", soft: "#EDE9FE" },
      image: "/images/work/sheyisusu-fashion-hub.jpg",
    },
    caseStudy: {
      tagline: "A complete fashion store, from the shop window to the back office.",
      timeline: "", // TODO(Nifemi): optional, how long it took
      team: "Solo",
      tools: ["Next.js 16", "Tailwind CSS", "Supabase", "PostgreSQL", "OPay"],
      problem: [
        "Good fashion pieces are scarce. The styles people actually want are hard to find, and when a brand has them, buyers can't easily see what's available, in which size and at what price.",
        "Sheyisusu Fashion Hub needed a proper website: one place where customers can see everything the brand has, buy it before it's gone, and pay safely.",
      ],
      exploration: {
        intro:
          "I built a full online store, not just a catalogue. Customers browse men's, women's and kids' sections, add pieces to a cart and pay with OPay without leaving the site, while the owner runs orders, products, customers and promotions from one back office.",
        notes: [],
      },
      decisions: [
        { title: "Shop like you browse", body: "Men, women and kids sections, product pages, a cart and customer accounts." },
        { title: "Pay with OPay", body: "Customers pay inside the store with OPay." },
        { title: "Sales that sell", body: "Discounts show on every product, and flash sales get their own page." },
        { title: "A back office the owner can run", body: "Orders, products, categories, customers, promotions and site content are all managed from one dashboard." },
      ],
      results: [{ value: "Live", label: "At sheyisusu-fashion-hub.vercel.app" }],
    },
  },
  {
    slug: "campus-media-network",
    title: "Campus Media Network",
    category: "web",
    categoryLabel: "Media platform",
    year: "2026",
    featured: false,
    summary:
      "A platform for student journalists and influencers across Nigerian universities, with a creator studio, a feed you can filter by school, and ways to earn through Paystack.",
    metrics: ["Subscriptions, tips & badges", "Feed by university"],
    role: "Full-stack developer",
    platforms: [{ kind: "web", label: "Live site", href: "https://campusmedia.com.ng" }],
    annotation: "student press, nationwide",
    appStoreUrl: "",
    playStoreUrl: "",
    visual: {
      kind: "browser",
      screen: "sketch",
      palette: { bg: "#0B0B12", surface: "#15151F", brand: "#8B7CF6", ink: "#F4F4F5", soft: "#1F1F2B" },
      image: "/images/work/campus-media-network.jpg",
    },
    caseStudy: {
      tagline: "A home for student journalists and influencers across Nigerian universities.",
      timeline: "", // TODO(Nifemi): optional, how long it took
      team: "Solo",
      tools: ["JavaScript", "Tailwind CSS", "Supabase", "PostgreSQL", "Supabase Auth", "Supabase Edge Functions", "Paystack", "Vercel"],
      problem: [
        "Campus blogs are scattered. Every university has its own blogs and student journalists, each on a different site or social page, so readers have to chase stories across many places.",
        "The students writing those stories put real work in, but have few ways to get paid for it.",
      ],
      exploration: {
        intro:
          "Campus Media Network brings campus blogs from every university into one place. Readers get one feed they can filter by school, and creators earn stipends from their work through reader subscriptions and tips, paid out to their own bank accounts.",
        notes: [],
      },
      decisions: [
        { title: "A studio for creators", body: "Write articles, save drafts and schedule posts to go out later." },
        { title: "Ways to earn", body: "Readers can subscribe for ₦1,500 a month and send tips, and creators can get a verified badge for ₦2,500 a month, all through Paystack." },
        { title: "Your campus first", body: "The live feed can be filtered by university." },
        { title: "Money out", body: "Creators get a wallet and can withdraw to their bank account." },
        { title: "Run from one dashboard", body: "Admins review creator applications and keep an eye on everything happening on the platform." },
      ],
      results: [{ value: "Live", label: "With stories from OAU, UI and other campuses" }],
    },
  },
  {
    slug: "slipcard",
    title: "Slipcard",
    category: "mobile",
    categoryLabel: "Business & finance app",
    year: "2026",
    featured: true,
    summary:
      "Slipcard turns a sale into a branded invoice or receipt in about ten seconds, ready to send on WhatsApp. No account and no server: it works offline.",
    metrics: ["27 currencies, one dashboard", "No account, works offline"],
    role: "Lead product designer & mobile engineer",
    platforms: [],
    annotation: "a receipt in about ten seconds",
    status: "Coming soon to iPhone & Android",
    appStoreUrl: "",
    playStoreUrl: "",
    visual: {
      kind: "phone",
      screen: "finance",
      palette: { bg: "#F5F4EE", surface: "#F7F3DF", brand: "#143829", ink: "#141413", soft: "#7FD3A0" },
      image: "/images/work/slipcard-home.jpg",
    },
    caseStudy: {
      tagline: "Branded invoices and receipts for small and big businesses, sent on WhatsApp in seconds.",
      timeline: "Started December 2026",
      team: "Solo project, end to end",
      tools: [
        "Figma",
        "React Native",
        "Expo",
        "TypeScript",
        "SQLite + Drizzle",
      ],
      problem: [
        "From market stalls to growing companies, sales happen on WhatsApp, but receipts are handwritten, screenshotted or skipped.",
        "Customers can't tell what's genuine: a photo of a handwritten slip doesn't build trust, and it is easy to fake. Owners lose track of money owed, because unpaid invoices live in chat threads.",
        "Invoicing software is built for accountants and desktops, needs accounts and subscriptions, and isn't designed around sending a document into a WhatsApp chat.",
      ],
      exploration: {
        intro:
          "Slipcard makes a professional invoice or receipt in about ten seconds and shares it straight into a WhatsApp chat. Set up once with your business name, logo and payout details, tap New receipt or New invoice, add items, and share it as a PDF or image in one tap. The look is warm, tactile fintech: calm paper tones with one deep forest green, so documents feel trustworthy without looking like a bank.",
        notes: [
          { title: "Paper, not a bank", body: "Paper and cream backgrounds with a subtle grain, Deep Forest green for the brand, mint for success and terracotta for overdue." },
          { title: "Numbers that line up", body: "Inter with tabular numbers for amounts, IBM Plex Mono for document numbers like RCT-0008, and a handwritten script for signatures." },
          { title: "Motion with a job", body: "Amounts roll digit by digit like a mechanical counter, the tab bar thumb stretches like a drop of liquid, and everything respects Reduce Motion." },
        ],
      },
      decisions: [
        { title: "No sign-up, no server", body: "All data lives in SQLite on the phone, so it works offline. Backup and restore is a file you can take to a new phone." },
        { title: "Built for the chat", body: "Every invoice or receipt shares to WhatsApp as a PDF or image in one tap, with your account details and a one-tap Copy for the customer." },
        { title: "Know who still owes", body: "Home shows what was collected this month, the share paid, and what's unpaid or overdue, totalled for each of 27 currencies." },
        { title: "Hold to confirm", body: "Actions like Mark paid and Delete fill up as you hold them, so nothing important happens by accident." },
      ],
      results: [
        { value: "27", label: "Currencies supported, one dashboard" },
        { value: "5", label: "Brand themes for every document" },
        { value: "0", label: "Accounts or servers: data stays on the phone" },
        { value: "1 tap", label: "to share on WhatsApp" },
      ],
      gallery: [
        { src: "/images/work/slipcard-receipt.jpg", caption: "items, tax and currency in one screen" },
        { src: "/images/work/slipcard-share.jpg", caption: "share on WhatsApp in one tap" },
        { src: "/images/work/slipcard-pro-plan.jpg", caption: "your logo and signature on every page" },
      ],
    },
  },
];

/**
 * Extra, code-only parts of a case study (not edited in the admin): keyed by project slug.
 * Anything marked `todo` shows only on dev and preview builds (SHOW_TODOS), never on the live site.
 */
export type CaseStudyExtras = {
  /** the paragraph beside the title on the case study, when it should differ from the card summary */
  lede?: string;
  /** heading of the results chapter (default "What changed") */
  resultsTitle?: string;
  /** flagship status bar, shown in place of the spec table */
  statusBar?: { label: string; value: string; todo?: string; href?: string }[];
  /** v1 → v2 screenshots for a before/after slider (paths under /public) */
  versions?: { before: string; after: string; beforeLabel: string; afterLabel: string; todo: string };
  /** results still waiting on real numbers */
  outcomesTodo?: string[];
  /** "Under the hood" engineering notes */
  engineering?: { title: string; body: string; todo?: boolean }[];
  /** interactive demo under the engineering notes */
  demo?: "cbt" | "receipt";
};

export const caseStudyExtras: Record<string, CaseStudyExtras> = {
  "utme-prepgrid": {
    statusBar: [
      { label: "Students", value: "9,000+" },
      { label: "Status", value: "Web CBT live · app store release coming" },
      // TODO(Nifemi): the live web CBT link (add it to the project's links in the admin, or here)
      { label: "Live", value: "", todo: "live link to the web CBT" },
      { label: "Timeline", value: "6 months, over a few versions · 2026" },
      { label: "Stack", value: "Flutter · SQLite (Drift) · Supabase" },
    ],
    // TODO(Nifemi): two screenshots, the first web portal (v1) and the Flutter app (v2), same size
    versions: {
      before: "",
      after: "",
      beforeLabel: "v1 · web portal",
      afterLabel: "v2 · Flutter app",
      todo: "v1 web portal and v2 app screenshots, e.g. /images/work/utme-prepgrid-v1.jpg and -v2.jpg",
    },
    outcomesTodo: ["peak number of students in one mock at the same time", "average score change between first and last mock"],
    engineering: [
      {
        title: "Questions live on the phone",
        body: "The app stores the question bank in SQLite through Drift, so a full timed exam runs with no network at all, and moving between questions takes under a second.",
      },
      {
        title: "One daily code, thousands at once",
        body: "Each day's mock sat behind a fresh code posted in study groups, so students arrived in a rush and took the same mock together on a Supabase backend.",
      },
      {
        title: "Web first, offline second",
        body: "The web portals proved the demand with over 9,000 candidates before I spent time on offline storage in the Flutter app.",
      },
      // TODO(Nifemi): how each of these works in UTME PrepGrid, in a sentence or two
      { title: "Data fetching & caching", body: "", todo: true },
      { title: "Auth & security", body: "", todo: true },
      { title: "Exam-timer integrity", body: "", todo: true },
      { title: "Payment & access sync", body: "", todo: true },
    ],
    demo: "cbt",
  },
  slipcard: {
    lede: "Set up your business once with your name, logo and payout details. After that, every sale becomes a branded PDF or image your customer can trust, shared in one tap.",
    resultsTitle: "Built in",
    engineering: [
      {
        title: "Offline-first: SQLite + Drizzle",
        body: "Receipts, customers and settings live in SQLite on the phone, typed end to end with Drizzle. There is no account and no server, and a backup is a file you can carry to a new phone.",
      },
      {
        title: "Integer money, 27 currencies",
        body: "Amounts are kept as whole minor units (kobo, cents, pence), never floating-point, so line totals, tax and the dashboard never drift by a fraction in any of the 27 currencies.",
      },
      {
        title: "Hold-to-confirm gestures",
        body: "Mark paid and Delete fill up while you hold them. Let go early and the action is cancelled, so a stray tap in a busy shop can't change a record.",
      },
    ],
    demo: "receipt",
  },
};

/* ────────────────────────────── 04 Proof ────────────────────────────── */

export const proofSection = {
  eyebrow: "Margin notes",
  headline: "A few things I'm proud of.",
  sub: "The things that don't fit in a repo: my company, my student leadership, my studies and my brand work.",
};

/**
 * Each proof point is drawn as a different keepsake:
 * seal (award rosette) · ticket (stub with a big figure) · card (index card + rubber stamp) · sticky (handwritten note)
 */
export type ProofItem = {
  kind: "seal" | "ticket" | "card" | "sticky";
  /** small caps label, e.g. "Recognition" */
  stamp: string;
  title: string;
  detail: string;
  /** big number for ticket / sticky */
  figure?: string;
  /** seal: text running around the rim; card: the rubber-stamp text */
  mark?: string;
};

export const proof: ProofItem[] = [
  {
    kind: "seal",
    stamp: "Founder",
    title: "Nexus Core",
    mark: "Nexus Core Innovations Limited \u00b7 RC 9980742 \u00b7 ",
    // TODO(Nifemi): a concrete metric for the company (e.g. clients served, products shipped) to add here
    detail: "My registered software company, home of INSIDE! and UTME PrepGrid.",
  },
  {
    kind: "ticket",
    stamp: "Leadership",
    figure: "4",
    title: "student leadership roles",
    detail: "NACOS is the Nigeria Association of Computing Students. I'm acting PRO for its OAU chapter and PRO for the South West zone. I'm also an Honourable Member of the Great Ife Students' Union and my class rep.",
  },
  {
    kind: "card",
    stamp: "Education",
    title: "B.Sc. Information Systems, OAU",
    mark: "Two degrees in progress",
    detail: "Alongside a B.Sc. in Computer Science at University of the People, due 2029.",
  },
  {
    kind: "sticky",
    stamp: "Distribution & growth",
    title: "I ran the online campaigns for OTA FEST",
    detail: "Plus BBNaija Season 10 housemate Kayikunmi, the Hertz Foundation's celebrity roster and other brands. It's why I plan how people will find a product from day one.",
  },
];

/* ────────────────────────────── 05 Services ────────────────────────────── */

export const servicesSection = {
  eyebrow: "Working together",
  headline: "Four ways I can help.",
  sub: "Every project gets its own quote, based on what you need. We start with a free 30-minute call to talk through your idea and timeline.",
  /** used instead of `sub` while starting prices are shown */
  subPriced: "Prices are starting points. After a free 30-minute call about your idea and timeline, you get a fixed quote before any work starts.",
  /** the "Plan your project" card under the services: prices and timelines come from `services` below */
  estimator: {
    eyebrow: "Plan your project",
    headline: "What are we building?",
    sub: "Pick what you need and see where it starts. Then send me the brief on WhatsApp or by email, already written for you.",
    when: ["As soon as possible", "In the next 1–2 months", "In 3 months or more", "Just exploring for now"],
    note: "These are starting prices. After a free 30-minute call you get a fixed quote before any work starts.",
  },
};

/**
 * Starting prices are whole amounts: `usd` in dollars (the headline figure) and `ngn` in naira
 * for clients in Nigeria. They're only the built-in defaults: the admin (Photos & files → Starting prices)
 * overrides them. Leave both out to show the timeline in their place and "Custom quote" in the corner.
 */
export const services: {
  index: string;
  name: string;
  badge?: string;
  featured: boolean;
  ngn?: number;
  usd?: number;
  /** what the price is for when it isn't the whole project, e.g. "per design" */
  unit?: string;
  cadence: string;
  timeline: string;
  summary: string;
  deliverables: string[];
  cta: string;
}[] = [
  {
    index: "01",
    name: "Web apps, AI & MVPs",
    badge: "Most asked for",
    featured: true,
    ...PRICES.web,
    cadence: "Typical timeline",
    timeline: "2–5 weeks",
    summary: "For founders and businesses who need a working web platform, AI feature or first version launched quickly.",
    deliverables: [
      "A fast, responsive front end in Next.js and React",
      "AI features and automations using LLM APIs",
      "A secure Supabase / PostgreSQL backend with logins",
      "Paystack or Stripe payments, deployed on Vercel",
    ],
    cta: "Start a web or AI project",
  },
  {
    index: "02",
    name: "Mobile apps for iOS & Android",
    featured: false,
    ...PRICES.mobile,
    cadence: "Typical timeline",
    timeline: "4–8 weeks",
    summary: "One app for both stores, built for people on real phones and patchy data.",
    deliverables: [
      "One app for iPhone and Android, built once so it costs less",
      "Keeps working on bad network, with notifications that bring people back",
      "Payments, tickets and user accounts right inside the app",
      "I handle getting it approved on the App Store and Google Play",
    ],
    cta: "Build a mobile app",
  },
  {
    index: "03",
    name: "Business, event & shop websites",
    featured: false,
    ...PRICES.websites,
    cadence: "Typical timeline",
    timeline: "1–3 weeks",
    summary: "For companies and event organisers who want a site that takes payments, bookings or votes on its own.",
    deliverables: [
      "A fast website that looks right on every phone",
      "Registration, tickets or voting that run themselves, with payments confirmed for you",
      "A simple dashboard to see sign-ups, sales and visitors",
      "Set up to be found on Google, with support after launch",
    ],
    cta: "Ask for a quote",
  },
  {
    index: "04",
    name: "Embedded engineer, monthly retainer",
    featured: false,
    usd: PRICES.retainer.usd,
    ...(PRICES.retainer.ngn ? { ngn: PRICES.retainer.ngn } : {}),
    unit: "per month",
    cadence: "Commitment",
    timeline: "Month to month",
    summary: "For teams who need an engineer on their product every month, not just for one project.",
    deliverables: [
      "Ongoing web, mobile and AI work on your product",
      "New features, fixes and releases, planned in short cycles",
      "I work inside your repo, your tools and your team chat",
      "Weekly updates, and a clean handover whenever you need one",
    ],
    cta: "Ask about a retainer",
  },
];

/** Graphic & brand design: an add-on to a build, or its own enquiry (not one of the four main offers). */
export const designAddon = {
  name: "Graphic & brand design",
  line: "Need flyers, launch visuals or Figma screens? Available as an add-on or separate inquiry",
  estimatorLabel: "Add graphic & brand design",
  estimatorHint: "Flyers, launch visuals or Figma screens",
  unit: "per design",
  ...PRICES.design,
};

/* ────────────────────────────── 06 Toolkit ────────────────────────────── */

export const toolkitSection = {
  eyebrow: "Core stack",
  headline: "What I ship production work with.",
  /** tools I've used, but not what I reach for on client work */
  alsoLabel: "Also worked with:",
  also: ["PHP", "Solidity (Squared, on Monad Testnet)", "Prisma", "Upstash Redis", "OPay checkout"],
};

/**
 * Only tools with a shipped project behind them. TODO(Nifemi): confirm before adding any of
 * TanStack Query, Stripe, webhooks, CI/testing or Docker (none of the case studies mention them yet).
 */
export const toolkit = [
  {
    index: "01",
    title: "Apps & web",
    note: "For the apps themselves.",
    tools: ["React Native", "Expo", "Flutter", "Next.js", "React", "TypeScript / JavaScript", "Tailwind CSS"],
  },
  {
    index: "02",
    title: "Backend, data & AI",
    note: "For everything behind the screen.",
    tools: ["Supabase", "PostgreSQL", "SQLite + Drizzle", "Python", "LLM / AI APIs"],
  },
  {
    index: "03",
    title: "Payments & shipping",
    note: "For getting paid, and getting it live.",
    tools: ["Paystack", "Monnify", "Figma", "Git", "Vercel", "Netlify"],
  },
];

/* ────────────────────────────── 07 Principles ────────────────────────────── */

export const principlesSection = {
  eyebrow: "How I work",
  headline: "Five things I try to stick to.",
  /** title of the index card the rules are written on */
  card: "House rules",
};

export const principles = [
  {
    title: "Ship early, learn from real users, think about distribution.",
    body: "Working software in people's hands teaches you more than months of planning in private. Good code only matters once it reaches the people it was built for.",
  },
  {
    title: "Keep it simple, and build for real phones and real networks.",
    body: "In code and in interfaces, cutting the noise makes things faster and easier to use. Apps should stay quick on mid-range phones and patchy mobile data.",
  },
  {
    title: "AI speeds me up. I own every line.",
    body: "I use AI tools to move faster, never to ship blind. Every generated line is reviewed, properly typed, tested, and understood before it reaches production.",
  },
  {
    title: "Built for failure states and the next engineer.",
    body: "\u201cIt works on my phone\u201d isn't done. I build for poor networks, edge cases, and clean handovers so the next developer inherits readable code, not tech debt.",
  },
  {
    title: "Be straight with people.",
    body: "Clear milestones, honest updates and no vague timelines.",
  },
];

/* ────────────────────────────── 08 Testimonials ────────────────────────────── */

export const testimonialsSection = {
  eyebrow: "Kind words",
  headline: "What people I've worked with say.",
};

/**
 * Order here is the order on the site. `tag`: "Client" or "My team".
 * TODO(Nifemi): for the three clients, what you built for them (a project slug, or tell me the
 *   project and I'll add a short case study) so their card can say "Built: …".
 * Hide one, or add a photo / LinkedIn link, in src/config/site.ts (TESTIMONIALS).
 */
export const testimonials: {
  id: TestimonialId;
  tag: "Client" | "My team";
  quote: string;
  name: string;
  avatar: "man" | "woman";
  role: string;
  company: string;
  /** slug of the case study this person's work was on: shows "Built: <project>" linking to it */
  project?: string;
}[] = [
  {
    id: "tamkan",
    tag: "Client",
    quote:
      "He took time to understand how our business actually runs before building anything. What we got was clean, simple for our team to use, and it has worked without fuss since.",
    name: "Mr Olamide Ayoola",
    avatar: "man" as const,
    role: "Director",
    company: "Tamkan Nigeria Limited",
  },
  {
    id: "afolag",
    tag: "Client",
    quote:
      "Professional from the first call to the handover. Clear timelines, quick replies, and he delivered exactly what he said he would.",
    name: "Mr Pelumi Joel",
    avatar: "man" as const,
    role: "Director",
    company: "Afolag Golden Profile",
  },
  {
    id: "gat-noble",
    tag: "Client",
    quote:
      "I told Nifemi what we needed once, and he handled everything from start to finish without me having to chase him for updates.",
    name: "Mr Idowu Afolabi",
    avatar: "man" as const,
    role: "CEO",
    company: "Gat Noble Ventures Limited",
  },
  {
    id: "inside-oau",
    tag: "My team",
    quote:
      "Working with Nifemi made pushing campus campaigns way easier. He actually understands how students think online and builds tools people use immediately.",
    name: "Zikkish (Oluwagbami M. Isaac)",
    avatar: "man" as const,
    role: "Chief Marketing Partner",
    company: "Inside OAU!",
    project: "inside",
  },
  {
    id: "nexus-core",
    tag: "My team",
    quote:
      "Nifemi doesn't waste time talking—he takes an idea and pushes a working iOS and Android build before most people finish planning.",
    name: "Fola Adam",
    avatar: "man" as const,
    role: "CTO",
    company: "Nexus Core Innovations Limited",
    project: "inside",
  },
];

/* ────────────────────────────── 09 Closing ────────────────────────────── */

export const closing = {
  eyebrow: "Get in touch",
  lead: "Got an app, a website or a design",
  emphasis: "in mind?",
  tail: "Let's talk.",
  sub: "I take on two client projects at a time, so each one gets my full attention. Send a quick summary, your timeline and any links.",
  /** the navy button when there's no booking link (BOOKING_URL in src/config/site.ts) */
  primaryCta: "Email me",
  annotation: "I reply within 24 hours",
};

/* ────────────────────────────── About page ────────────────────────────── */

export const about = {
  headline: "Studying Information Systems, shipping real products.",
  intro:
    "I'm Akangbe Oluwanifemi Emmanuel—most people call me Big NIFS. I'm a full-stack web, mobile, and AI engineer who designs and ships real products end to end, from Figma screens to live traffic. I also run Nexus Core Innovations Limited.",
  story: [
    "I started out building websites and small tools to fix problems right in front of me, from publishing campus news to helping students get ready for exams. I learned quickly that people only stick with software that's simple to use.",
    "Since then I've grown Inside OAU! to more than 13,400 followers, built UTME and Post-UTME practice portals used by over 9,000 students, run digital campaigns for festivals, brands and public figures, and registered Nexus Core Innovations Limited (RC 9980742).",
    "Right now I'm rolling out INSIDE!, a campus app for every university, starting with its flagship, Inside OAU!, in closed beta on iOS and Android, building UTME PrepGrid, and taking on web, mobile and AI work for clients. I'm also studying for two degrees: Information Systems at OAU and Computer Science at University of the People. On campus, I'm PRO for the Nigeria Association of Computing Students (NACOS) in the South West and acting PRO for NACOS OAU. I'm also an Honourable Member of the Great Ife Students' Union and my class rep.",
  ],
  timeline: [
    // newest first, by start date
    {
      year: "2026",
      title: "Public Relations Officer",
      place: "Nigeria Association of Computing Students (NACOS), South West · since Nov",
      detail: "I handle communications for computing students' chapters across the South West zone.",
    },
    {
      year: "2026",
      title: "Honourable Member",
      place: "Great Ife Students' Union · since Nov",
      detail: "I speak for the students I represent and help shape decisions in the Union.",
    },
    {
      year: "2026",
      title: "Founder & CEO",
      place: "Nexus Core Innovations Limited · now",
      detail: "I lead product and engineering for client work and our own products, INSIDE! and UTME PrepGrid.",
    },
    {
      year: "2026",
      title: "Acting Public Relations Officer",
      place: "Nigeria Association of Computing Students (NACOS), OAU · now",
      detail: "I run the creative and editorial team, weekly bulletins and the faculty's online channels.",
    },
    {
      year: "2026",
      title: "Full-Stack Developer & Academy Lead",
      place: "UTME & Post-UTME Prep Portal",
      detail: "Built a Supabase-backed CBT exam platform and led an 8-person team serving 9,000+ students.",
    },
    {
      year: "2025",
      title: "Founder & Lead Engineer",
      place: "INSIDE! & Inside OAU! · now",
      detail: "Grew the Inside OAU! media channel to 13,400+ followers, then built INSIDE!, a campus app for every university, with OAU as its flagship.",
    },
    {
      year: "2025",
      title: "Social Media & Digital Brand Manager",
      place: "Kayikunmi (BBNaija Season 10), Hertz Foundation & brands",
      detail: "Ran Kayikunmi's social media through BBNaija Season 10, from the voting campaigns to growing the fanbase after the show. Also managed accounts for the Hertz Foundation's celebrity roster, music artists, blogs and a PR agency.",
    },
    {
      year: "2025",
      title: "Digital Growth & Social Media Manager",
      place: "OTA FEST, Ogun State",
      detail: "Ran the online campaigns and audience growth for one of Ogun State's biggest cultural festivals.",
    },
    {
      year: "2024",
      title: "Class Representative",
      place: "Information Systems, OAU · since Nov 2024",
      detail: "The link between my classmates and the department: timetables, updates and getting problems sorted.",
    },
  ],
  education: [
    { year: "Now", title: "B.Sc. Information Systems (300 level)", place: "Obafemi Awolowo University, Ile-Ife" },
    { year: "2029", title: "B.Sc. Computer Science (expected)", place: "University of the People, online" },
  ],
  /** handwritten quick facts on the first notebook spread */
  facts: [
    { label: "Based in", value: "Ile-Ife, Nigeria" },
    { label: "Doing this for", value: "2+ years" },
    { label: "Best at", value: "web apps, mobile apps & AI features, shipped fast" },
    { label: "Also", value: "flyers, posters & app screens, plus social media growth" },
    { label: "Off the clock", value: "the gym, singing, styling & cooking" },
  ],
  now: [
    "Taking INSIDE! from closed beta to more campuses",
    "Learning Go and high-traffic PostgreSQL backends",
    "Shipping UTME PrepGrid for 2027 candidates",
  ],
};
