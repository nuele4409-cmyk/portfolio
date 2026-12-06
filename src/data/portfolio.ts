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
  screen: "finance" | "fitness" | "landing" | "editorial" | "tokens" | "dashboard";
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
  visual: ProjectVisual;
  caseStudy: CaseStudy;
};

/* ────────────────────────────── Site ────────────────────────────── */

export const site = {
  name: "Jordan Ellis", // ← your full name
  monogram: "JE", // ← initials for the wordmark badge
  role: "Product Designer & Engineer",
  discipline: "Design × Code",
  location: "Lagos · Working worldwide",
  email: "hello@jordanellis.design", // ← used by Copy Email + mailto links
  url: "https://jordanellis.design", // ← your production domain (used for OG + sitemap)
  calendarUrl: "https://cal.com/your-handle/intro", // ← Cal.com / Calendly link for "Book a call"
  resumeUrl: "/resume.pdf", // ← replace /public/resume.pdf
  availability: { open: true, label: "Available for new projects · Q1 2027" },
  portrait: {
    // Replace with /images/portrait.jpg (4:5 crop). SVG placeholder ships by default.
    src: "/images/portrait.svg",
    alt: "Portrait of Jordan Ellis, smiling, in a studio",
    width: 960,
    height: 1200,
  },
  description:
    "Product designer and engineer. I design and build mobile apps, websites and design systems for founders and small product teams.",
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/your-handle", icon: "linkedin" },
    { label: "X", href: "https://x.com/your-handle", icon: "x" },
    { label: "GitHub", href: "https://github.com/your-handle", icon: "github" },
    { label: "Dribbble", href: "https://dribbble.com/your-handle", icon: "dribbble" },
  ] as const,
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Work", href: "/work" },
  { label: "Services", href: "/#services" },
  { label: "Testimonials", href: "/#testimonials" },
];

/* ────────────────────────────── 01 Hero ────────────────────────────── */

export const hero = {
  // Headline renders as: lead + [highlight, drawn with an animated swipe] + tail
  lead: "I design apps and websites,",
  highlight: "then I build them",
  tail: "too.",
  sub: [
    "I'm a product designer who also writes the code. For six years I've been taking products from rough sketches to the app store.",
    "Most of my clients are founders and small teams who want one person to handle both the design and the build.",
  ],
  primaryCta: { label: "View my work", href: "/#work" },
  secondaryCta: { label: "Download resume", href: "/resume.pdf" },
  // Handwritten margin note pointing at the portrait — keep it under 5 words
  annotation: "that's me, hi!",
  stats: [
    { value: "6 yrs", label: "Designing & building" },
    { value: "30+", label: "Products shipped" },
    { value: "1.2M", label: "People using them" },
  ],
};

/* ────────────────────────────── 02 Logos ────────────────────────────── */
/**
 * Fictional sample brands rendered as typographic wordmarks.
 * To use real logos: add `src: "/logos/acme.svg"` (monochrome SVG works best).
 */
export type Logo = {
  name: string;
  src?: string;
  mark: "circle" | "square" | "triangle" | "slash" | "ring" | "bars";
  style: "sans" | "serif" | "mono";
};

export const logos: Logo[] = [
  { name: "Halcyon", mark: "circle", style: "serif" },
  { name: "Tally", mark: "square", style: "sans" },
  { name: "Northwind", mark: "triangle", style: "sans" },
  { name: "Orbit", mark: "ring", style: "sans" },
  { name: "Fieldwork", mark: "slash", style: "mono" },
  { name: "Granite", mark: "bars", style: "sans" },
  { name: "Lumen & Co", mark: "circle", style: "serif" },
  { name: "Meridian", mark: "bars", style: "mono" },
];

/* ────────────────────────────── 03 Projects ────────────────────────────── */

export const workSection = {
  eyebrow: "Selected work",
  headline: "Things I've designed and built.",
  sub: "Apps, websites and design systems. Most of them are still in use today.",
};

export const workFilters: { id: "all" | ProjectCategory; label: string }[] = [
  { id: "all", label: "All work" },
  { id: "mobile", label: "Mobile apps" },
  { id: "web", label: "Websites" },
  { id: "system", label: "Design systems" },
];

export const projects: Project[] = [
  {
    slug: "tally",
    title: "Tally",
    category: "mobile",
    categoryLabel: "Mobile app",
    year: "2026",
    featured: true,
    summary:
      "Small shop owners were spending hours on paper invoices. I designed and built an app that lets them send one in under 30 seconds.",
    metrics: ["3× faster invoicing", "48k+ downloads"],
    role: "Lead product designer & React Native engineer",
    platforms: [
      { kind: "appstore", label: "App Store", href: "https://apps.apple.com" },
      { kind: "playstore", label: "Play Store", href: "https://play.google.com" },
    ],
    annotation: "30-sec invoices!",
    visual: {
      kind: "phone",
      screen: "finance",
      palette: { bg: "#F3F1EA", surface: "#FFFFFF", brand: "#1F3D2B", ink: "#14201A", soft: "#D9E7DC" },
    },
    caseStudy: {
      tagline: "Invoicing for people with a shop to run.",
      timeline: "14 weeks · 2025–2026",
      team: "1 designer (me), 2 engineers, 1 PM",
      tools: ["Figma", "React Native", "Expo", "TypeScript", "Reanimated", "Supabase"],
      problem: [
        "Tally's users run salons, repair shops and catering businesses. Most of them wrote invoices on paper or sent them over WhatsApp, and then forgot to chase payment.",
        "The apps already out there were made for accountants. Nobody had designed one for someone standing at a counter with a customer waiting.",
      ],
      exploration: {
        intro:
          "For the first two weeks I sat in with six business owners while they worked. After that I sketched every flow on paper and tested it as a clickable prototype before writing any code.",
        notes: [
          { title: "One-thumb use", body: "Every main action sits in the bottom 40% of the screen, where your thumb already is." },
          { title: "Less typing", body: "Items, tax and due date are copied from the last invoice you sent that customer." },
          { title: "Works without signal", body: "Invoices save on the phone and go out once the connection comes back. A lot of our users have patchy data." },
        ],
      },
      decisions: [
        { title: "Dropping the long form", body: "The first version had a 14-field form. I replaced it with a builder that asks one thing at a time, and completion went from 61% to 94%." },
        { title: "Money first", body: "The home screen opens on how much you're owed this week. We left out the charts because nobody asked for them." },
        { title: "A clear “sent”", body: "A short animation confirms when an invoice has gone out. Duplicate sends dropped by 80%." },
      ],
      results: [
        { value: "3×", label: "Faster to send an invoice" },
        { value: "48k", label: "Downloads in 6 months" },
        { value: "4.8★", label: "Average store rating" },
        { value: "−32%", label: "Late payments" },
      ],
      quote: {
        text: "Jordan spent time in our customers' shops before designing anything, and you can feel it in the app.",
        author: "Ama K.",
        role: "Co-founder, Tally",
      },
    },
  },
  {
    slug: "halcyon",
    title: "Halcyon",
    category: "web",
    categoryLabel: "Marketing website",
    year: "2026",
    featured: true,
    summary:
      "Halcyon had a good product and a website that undersold it. I rewrote the story and rebuilt the site in five weeks.",
    metrics: ["+62% demo requests", "98 Lighthouse"],
    role: "Brand, web design & Next.js build",
    platforms: [{ kind: "web", label: "Live site", href: "https://example.com" }],
    visual: {
      kind: "browser",
      screen: "landing",
      palette: { bg: "#0F1B17", surface: "#16261F", brand: "#C7F284", ink: "#EEF3EC", soft: "#2A3D34" },
    },
    caseStudy: {
      tagline: "Carbon accounting, explained plainly.",
      timeline: "5 weeks · 2026",
      team: "1 designer-engineer (me), founder, copywriter",
      tools: ["Figma", "Next.js", "Tailwind CSS", "Framer Motion", "Sanity"],
      problem: [
        "The old site listed features. Buyers mostly wanted to know if they could trust the numbers.",
        "Sales calls kept starting with the basics, because the website wasn't covering them.",
      ],
      exploration: {
        intro: "I asked the sales team for the five objections they heard most, then built the page to answer them one by one.",
        notes: [
          { title: "Words first", body: "I wrote the copy straight into the wireframes, so we knew the story worked before anything was styled." },
          { title: "Three directions", body: "In five buyer interviews, a calm editorial look beat the “climate green” and dark fintech options." },
          { title: "Show the real thing", body: "The stock globe illustration went. A small animation of the actual audit trail took its place." },
        ],
      },
      decisions: [
        { title: "One goal", body: "Every section ends with the same “book a demo” button. The menu went from 9 links to 4." },
        { title: "Animation that explains", body: "The animations show how data moves through the product. Nothing moves just for decoration." },
        { title: "Marketing can edit it", body: "Each section is a Sanity block, so the team can put up new pages without me." },
      ],
      results: [
        { value: "+62%", label: "Demo requests in 60 days" },
        { value: "98", label: "Lighthouse performance" },
        { value: "−41%", label: "Bounce rate" },
        { value: "5 wks", label: "Brief to launch" },
      ],
    },
  },
  {
    slug: "granite",
    title: "Granite",
    category: "system",
    categoryLabel: "Design system",
    year: "2025",
    featured: true,
    summary:
      "Four product teams had built four versions of every button. I made one shared system in Figma and React, and all four teams use it now.",
    metrics: ["120+ components", "−40% UI build time"],
    role: "Design systems lead",
    platforms: [{ kind: "figma", label: "Figma library", href: "https://figma.com" }],
    visual: {
      kind: "system",
      screen: "tokens",
      palette: { bg: "#FFFFFF", surface: "#F6F5F1", brand: "#2563EB", ink: "#141413", soft: "#DBE6FD" },
    },
    caseStudy: {
      tagline: "One set of components, from Figma to code.",
      timeline: "6 months · 2025",
      team: "2 designers, 3 engineers, squad champions",
      tools: ["Figma Variables", "Storybook", "React", "TypeScript", "Style Dictionary", "Radix UI"],
      problem: [
        "An audit found 47 button styles, 23 shades of grey and no shared spacing scale across four products.",
        "Every new feature started from zero, and the same accessibility bugs kept coming back.",
      ],
      exploration: {
        intro: "I ran the audit as a workshop so each team could see the mess for themselves. After that, nobody needed convincing.",
        notes: [
          { title: "Tokens first", body: "We agreed on colour, type, spacing and motion tokens before building any components." },
          { title: "A real test", body: "One team rebuilt checkout with the early version, which showed us what broke in real use." },
          { title: "Docs people read", body: "Each component comes with do and don't examples, plus code you can copy." },
        ],
      },
      decisions: [
        { title: "Small pieces", body: "We built small parts that fit together, instead of huge components with 30 settings." },
        { title: "Accessible by default", body: "Focus states, contrast and keyboard support are built into the components, so nobody has to catch them in review." },
        { title: "One changelog", body: "Figma and npm releases share a changelog, so design and code stay in step." },
      ],
      results: [
        { value: "120+", label: "Components in production" },
        { value: "−40%", label: "UI build time per feature" },
        { value: "4/4", label: "Squads adopted in 6 months" },
        { value: "AA", label: "WCAG 2.2 across all primitives" },
      ],
    },
  },
  {
    slug: "orbit",
    title: "Orbit",
    category: "mobile",
    categoryLabel: "Mobile app",
    year: "2025",
    featured: false,
    summary: "A strength-training app that fits your workouts around your week.",
    metrics: ["71% week-4 retention"],
    role: "Product designer",
    platforms: [{ kind: "appstore", label: "App Store", href: "https://apps.apple.com" }],
    visual: {
      kind: "phone",
      screen: "fitness",
      palette: { bg: "#111111", surface: "#1C1C1C", brand: "#FF6A3D", ink: "#F5F5F2", soft: "#2B2B2B" },
    },
    caseStudy: {
      tagline: "A training plan that copes with busy weeks.",
      timeline: "10 weeks · 2025",
      team: "2 designers, 3 engineers",
      tools: ["Figma", "Protopie", "SwiftUI handoff"],
      problem: [
        "People quit fitness apps the first week life gets busy. Miss a few sessions and the plan makes you feel behind.",
      ],
      exploration: {
        intro: "We built three ways of rescheduling missed sessions and tested them with real users for two weeks.",
        notes: [
          { title: "Diary study", body: "Twelve people logged every session they skipped, and why." },
          { title: "A calendar that moves", body: "Missed sessions shift to another day instead of turning red." },
        ],
      },
      decisions: [
        { title: "No guilt", body: "We took out all the “you broke your streak” messages." },
        { title: "Big numbers", body: "The set counter is big enough to read from a bench, mid-rep." },
      ],
      results: [
        { value: "71%", label: "Week-4 retention" },
        { value: "+2.3", label: "Sessions / week" },
      ],
    },
  },
  {
    slug: "fieldwork-journal",
    title: "Fieldwork Journal",
    category: "web",
    categoryLabel: "Editorial website",
    year: "2024",
    featured: false,
    summary: "An online journal for an architecture studio, designed so people actually finish the long essays.",
    metrics: ["4m 40s avg. read time"],
    role: "Design & front-end",
    platforms: [{ kind: "web", label: "Live site", href: "https://example.com" }],
    visual: {
      kind: "browser",
      screen: "editorial",
      palette: { bg: "#F4EFE6", surface: "#FFFFFF", brand: "#9A3412", ink: "#1C1917", soft: "#E7DFD1" },
    },
    caseStudy: {
      tagline: "Long essays, made easy to read.",
      timeline: "6 weeks · 2024",
      team: "Solo, with the studio's editor",
      tools: ["Figma", "Astro", "MDX"],
      problem: ["The studio's essays were PDFs that nobody finished. They wanted them read, shared and quoted."],
      exploration: {
        intro: "I started with the reading itself (line length, spacing, footnotes) before thinking about layout.",
        notes: [
          { title: "Sidenotes", body: "Footnotes sit in the margin, so you don't lose your place." },
          { title: "Pictures and text", body: "Full-width images and text take turns at a steady pace." },
        ],
      },
      decisions: [
        { title: "68-character lines", body: "Lines stay around 68 characters on every screen size, which is easy on the eyes." },
        { title: "No popups", body: "The newsletter sign-up comes at the end of the essay, after people have read it." },
      ],
      results: [
        { value: "4:40", label: "Average read time" },
        { value: "3×", label: "Newsletter sign-ups" },
      ],
    },
  },
  {
    slug: "northwind-ops",
    title: "Northwind Ops",
    category: "system",
    categoryLabel: "Product UI kit",
    year: "2024",
    featured: false,
    summary: "A dashboard kit for a logistics platform. 300 dispatchers use it every day.",
    metrics: ["−22% task time"],
    role: "Product designer",
    platforms: [{ kind: "figma", label: "Figma library", href: "https://figma.com" }],
    visual: {
      kind: "browser",
      screen: "dashboard",
      palette: { bg: "#F7F7F5", surface: "#FFFFFF", brand: "#0D6B63", ink: "#111827", soft: "#D5EEEA" },
    },
    caseStudy: {
      tagline: "Dashboards for a stressful job.",
      timeline: "4 months · 2024",
      team: "2 designers, 6 engineers",
      tools: ["Figma", "React", "AG Grid"],
      problem: ["Dispatchers had six tabs open at once and kept missing late shipments buried in long tables."],
      exploration: {
        intro: "I sat with dispatchers during their busiest hours to see what they actually looked at.",
        notes: [
          { title: "Problems first", body: "Only rows that need action stand out. Everything else stays quiet." },
          { title: "Keyboard shortcuts", body: "Every action has a shortcut, so the mouse is optional." },
        ],
      },
      decisions: [
        { title: "Colour means status", body: "Colour is only used for status, so problems are easy to spot." },
        { title: "Two densities", body: "There's a roomy view and a compact one, both built from the same tokens." },
      ],
      results: [
        { value: "−22%", label: "Average task time" },
        { value: "300", label: "Daily active dispatchers" },
      ],
    },
  },
];

/* ────────────────────────────── 04 Proof ────────────────────────────── */

export const proofSection = {
  eyebrow: "Outside client work",
  headline: "A few things I'm proud of.",
  sub: "Awards, teaching and side projects.",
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
    stamp: "Recognition",
    title: "Honorable Mention",
    mark: "Awwwards \u00b7 Honorable Mention \u00b7 2026 \u00b7 ",
    detail: "Awwwards, for the Halcyon marketing site.",
  },
  {
    kind: "ticket",
    stamp: "Shipped",
    figure: "30+",
    title: "products launched",
    detail: "From first versions for new startups to apps with a million users.",
  },
  {
    kind: "card",
    stamp: "Education",
    title: "B.Sc. Computer Science",
    mark: "First Class",
    detail: "Thesis on gesture-driven mobile interfaces.",
  },
  {
    kind: "sticky",
    stamp: "Community",
    figure: "200+",
    title: "designers mentored",
    detail: "Monthly portfolio reviews and an open-source UI kit.",
  },
];

/* ────────────────────────────── 05 Services ────────────────────────────── */

export const servicesSection = {
  eyebrow: "Working together",
  headline: "Three ways to work with me.",
  sub: "Each one has a set price and a clear scope. We always start with a free 30-minute call.",
  helper: {
    text: "Not sure which one you need? Tell me what you're building and I'll point you to the right one.",
    cta: "Book a call with me",
  },
};

export const services = [
  {
    index: "01",
    name: "Product build",
    badge: "Good for first versions & redesigns",
    featured: true,
    price: "From $8,000",
    cadence: "fixed project",
    timeline: "4–8 weeks",
    summary: "I design and build your mobile or web app, from the first sketch to launch day.",
    deliverables: [
      "A kickoff workshop to plan the product",
      "User flows and final screen designs",
      "Built in React Native or Next.js",
      "Help getting it live or into the app stores",
      "30 days of fixes after launch",
    ],
    cta: "Talk about your app",
  },
  {
    index: "02",
    name: "Marketing website",
    badge: undefined,
    featured: false,
    price: "From $4,500",
    cadence: "fixed project",
    timeline: "3–5 weeks",
    summary: "A fast website that explains what you do and gets people to book a call.",
    deliverables: [
      "Page structure and copy",
      "Custom visual design",
      "Built in Next.js, with a CMS you can edit",
      "SEO, analytics and fast load times",
    ],
    cta: "Talk about your site",
  },
  {
    index: "03",
    name: "Ongoing design & dev",
    badge: undefined,
    featured: false,
    price: "$6,000",
    cadence: "per month",
    timeline: "Month-to-month",
    summary: "I join your team part-time and work on your product week to week.",
    deliverables: [
      "About 20 hours a week of design and code",
      "I look after your design system",
      "Written updates and a weekly call",
      "Pause or cancel anytime",
    ],
    cta: "Ask about availability",
  },
];

/* ────────────────────────────── 06 Toolkit ────────────────────────────── */

export const toolkitSection = {
  eyebrow: "Tools",
  headline: "What I use every day.",
};

export const toolkit = [
  {
    index: "01",
    title: "Design & craft",
    note: "For working ideas out.",
    tools: ["Figma", "Figma Variables", "Prototyping", "Design systems", "Framer", "User research"],
  },
  {
    index: "02",
    title: "Mobile & front-end",
    note: "For building the thing.",
    tools: ["React Native", "Expo", "Next.js", "TypeScript", "Tailwind CSS", "Supabase"],
  },
  {
    index: "03",
    title: "Motion & polish",
    note: "For the finishing touches.",
    tools: ["Framer Motion", "Reanimated", "Rive", "Micro-interactions", "Lottie"],
  },
];

/* ────────────────────────────── 07 Principles ────────────────────────────── */

export const principlesSection = {
  eyebrow: "How I work",
  headline: "Five things I try to stick to.",
  annotation: "taped above my desk",
};

export const principles = [
  {
    title: "Start with the person using it.",
    body: "Before I design anything, I want to know who will use it and what they're trying to get done.",
  },
  {
    title: "Sweat the small stuff.",
    body: "Spacing, timing and wording are a big part of whether people trust a product, even if they never notice them.",
  },
  {
    title: "Working isn't the same as done.",
    body: "Done means fast, accessible, tested on a cheap phone and nice to use.",
  },
  {
    title: "Leave things tidy.",
    body: "Clean files, named layers and documented components, so the team isn't stuck after I leave.",
  },
  {
    title: "Ship small and often.",
    body: "Small, regular releases are easier to get right than one big launch.",
  },
];

/* ────────────────────────────── 08 Testimonials ────────────────────────────── */

export const testimonialsSection = {
  eyebrow: "Kind words",
  headline: "What people I've worked with say.",
};

export const testimonials = [
  {
    quote:
      "We gave Jordan a messy brief and got back the best product we've shipped. Our customers noticed straight away.",
    name: "Ama Kusi",
    role: "Co-founder",
    company: "Tally",
  },
  {
    quote:
      "Jordan cares about the kerning and the database schema, which is rare. Demo requests went up the week we launched.",
    name: "Daniel Reyes",
    role: "CEO",
    company: "Halcyon",
  },
  {
    quote:
      "Four teams use Granite every day now. Jordan got everyone involved early, so nobody felt it was forced on them.",
    name: "Priya Natarajan",
    role: "VP Product",
    company: "Granite Labs",
  },
  {
    quote:
      "Easy to work with, quick, and calm when things got stressful. The handoff docs were good enough that our engineers actually read them.",
    name: "Tomás Okafor",
    role: "Engineering Manager",
    company: "Northwind",
  },
];

/* ────────────────────────────── 09 Closing ────────────────────────────── */

export const closing = {
  eyebrow: "Get in touch",
  lead: "Got a project",
  emphasis: "in mind?",
  tail: "Let's talk.",
  sub: "I only take on a few projects at a time, so each one gets proper attention.",
  primaryCta: "Tell me about it",
};

/* ────────────────────────────── About page ────────────────────────────── */

export const about = {
  headline: "Trained as a designer, taught myself to code.",
  intro:
    "I'm Jordan. I design products and write the code for them too, so what you see in Figma is what ends up on your phone.",
  story: [
    "It started with posters for my university's tech club. Whenever someone else built my designs, they came out looking different, so in the end I learned to build them myself.",
    "That was six years ago. Since then I've worked with first-time founders, growing startups and bigger product teams, usually as the person between design and engineering.",
    "These days I split my time between client work, a small open-source UI kit, and mentoring designers who want to learn to code.",
  ],
  timeline: [
    { year: "2026", title: "Independent designer-engineer", place: "Self-employed", detail: "Products for founders in fintech, climate and health." },
    { year: "2024", title: "Senior Product Designer", place: "Granite Labs", detail: "Led the Granite design system across four squads." },
    { year: "2022", title: "Product Designer & RN Engineer", place: "Tally", detail: "Second hire. Designed and built the first app." },
    { year: "2020", title: "UI Engineer", place: "Northwind", detail: "Front-end for logistics dashboards." },
  ],
  education: [{ year: "2020", title: "B.Sc. Computer Science, First Class", place: "University of Lagos" }],
  /** handwritten quick facts on the first notebook spread */
  facts: [
    { label: "Based in", value: "Lagos, working worldwide" },
    { label: "Doing this for", value: "6 years" },
    { label: "Best at", value: "turning designs into working apps" },
    { label: "Off the clock", value: "film photos & long walks" },
  ],
  now: [
    "Designing a calmer banking app for freelancers",
    "Writing about motion design for mobile",
    "Learning to letter by hand (badly)",
  ],
};
