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
    "Product designer and engineer who designs and ships mobile apps, marketing sites and design systems for founders and product teams.",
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
  lead: "I design and build digital products that",
  highlight: "look sharp",
  tail: "and work effortlessly.",
  sub: [
    "Product designer and engineer with 6 years of experience taking ideas from first sketch to shipped code.",
    "I help founders and product teams ship mobile apps, websites and design systems that people actually enjoy using.",
  ],
  primaryCta: { label: "View my work", href: "/#work" },
  secondaryCta: { label: "Download resume", href: "/resume.pdf" },
  // Handwritten margin note pointing at the portrait — keep it under 5 words
  annotation: "that's me, hi!",
  stats: [
    { value: "6 yrs", label: "Designing & shipping" },
    { value: "30+", label: "Products launched" },
    { value: "1.2M", label: "Users reached" },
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
  eyebrow: "Featured projects",
  headline: "A few things I've designed, built and shipped.",
  sub: "Each one started with a messy problem and ended in someone's pocket or browser.",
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
      "Small-business owners were losing hours to paper invoices. I designed and built an app that sends one in under 30 seconds.",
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
      tagline: "Invoicing that fits between two customers.",
      timeline: "14 weeks · 2025–2026",
      team: "1 designer (me), 2 engineers, 1 PM",
      tools: ["Figma", "React Native", "Expo", "TypeScript", "Reanimated", "Supabase"],
      problem: [
        "Tally's users run salons, repair shops and catering businesses. They invoiced on paper or in WhatsApp, then forgot to follow up.",
        "Existing tools were built for accountants, not for someone holding a phone in one hand and a customer's card in the other.",
      ],
      exploration: {
        intro:
          "I spent the first two weeks shadowing six owners. Every flow was then sketched on paper and tested as a clickable prototype before a line of code.",
        notes: [
          { title: "One-thumb flows", body: "Every primary action sits in the bottom 40% of the screen, reachable without shifting grip." },
          { title: "Smart defaults", body: "Line items, tax and due dates prefill from the last invoice to the same customer." },
          { title: "Offline first", body: "Invoices queue locally and sync when signal returns, which matters in markets with patchy data." },
        ],
      },
      decisions: [
        { title: "Kill the form", body: "I replaced a 14-field form with a conversational builder. Completion went from 61% to 94%." },
        { title: "Show money, not data", body: "The home screen leads with “what you're owed this week” instead of charts nobody asked for." },
        { title: "Motion as feedback", body: "A tactile send animation confirms success, which cut duplicate sends by 80%." },
      ],
      results: [
        { value: "3×", label: "Faster to send an invoice" },
        { value: "48k", label: "Downloads in 6 months" },
        { value: "4.8★", label: "Average store rating" },
        { value: "−32%", label: "Late payments" },
      ],
      quote: {
        text: "Jordan didn't just design screens. They rebuilt how our users think about getting paid.",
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
      "A climate-fintech startup with a strong product and a weak first impression. I rebuilt the story and the site in five weeks.",
    metrics: ["+62% demo requests", "98 Lighthouse"],
    role: "Brand, web design & Next.js build",
    platforms: [{ kind: "web", label: "Live site", href: "https://example.com" }],
    visual: {
      kind: "browser",
      screen: "landing",
      palette: { bg: "#0F1B17", surface: "#16261F", brand: "#C7F284", ink: "#EEF3EC", soft: "#2A3D34" },
    },
    caseStudy: {
      tagline: "Making carbon accounting feel calm.",
      timeline: "5 weeks · 2026",
      team: "1 designer-engineer (me), founder, copywriter",
      tools: ["Figma", "Next.js", "Tailwind CSS", "Framer Motion", "Sanity"],
      problem: [
        "Halcyon's old site explained features. Buyers wanted to know whether they could trust the numbers.",
        "Sales calls were spent re-explaining the product the website should already have explained.",
      ],
      exploration: {
        intro: "I mapped the five objections sales heard most, then built the page as a sequence of answers.",
        notes: [
          { title: "Narrative wireframes", body: "Copy-first wireframes made sure the story worked before any styling." },
          { title: "Three visual routes", body: "Calm-editorial won over “climate-green” and “fintech-dark” in five buyer interviews." },
          { title: "Proof in the hero", body: "A live audit-trail animation replaced the stock globe illustration." },
        ],
      },
      decisions: [
        { title: "One page, one job", body: "Every section ends in the same demo CTA. Nav was cut from 9 items to 4." },
        { title: "Motion with a purpose", body: "Animations explain the data flow. Nothing moves just to look busy." },
        { title: "Editable by marketing", body: "Every section is a Sanity block, so the team ships pages without me." },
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
      "Four product squads, four versions of every button. I built a shared system in Figma and React that every team now ships with.",
    metrics: ["120+ components", "−40% UI build time"],
    role: "Design systems lead",
    platforms: [{ kind: "figma", label: "Figma library", href: "https://figma.com" }],
    visual: {
      kind: "system",
      screen: "tokens",
      palette: { bg: "#FFFFFF", surface: "#F6F5F1", brand: "#2563EB", ink: "#141413", soft: "#DBE6FD" },
    },
    caseStudy: {
      tagline: "One source of truth from Figma to production.",
      timeline: "6 months · 2025",
      team: "2 designers, 3 engineers, squad champions",
      tools: ["Figma Variables", "Storybook", "React", "TypeScript", "Style Dictionary", "Radix UI"],
      problem: [
        "An audit found 47 button styles, 23 grays and no shared spacing scale across four products.",
        "Every new feature started from scratch, and accessibility bugs kept coming back.",
      ],
      exploration: {
        intro: "I ran the audit as a workshop so every squad saw the mess for themselves. That made adoption a shared goal.",
        notes: [
          { title: "Tokens first", body: "Color, type, space and motion tokens were defined before a single component." },
          { title: "Pilot squad", body: "Rebuilt checkout with the alpha system to pressure-test it in real conditions." },
          { title: "Docs as product", body: "Every component ships with do/don't examples and copy-paste code." },
        ],
      },
      decisions: [
        { title: "Composable over configurable", body: "Small primitives that compose beat mega-components with 30 props." },
        { title: "Accessibility baked in", body: "Focus, contrast and keyboard behavior live in the primitives, not in reviews." },
        { title: "Versioned like code", body: "Figma and npm releases share a changelog, so nothing drifts." },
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
    summary: "A strength-training companion that plans sessions around your week, not the other way round.",
    metrics: ["71% week-4 retention"],
    role: "Product designer",
    platforms: [{ kind: "appstore", label: "App Store", href: "https://apps.apple.com" }],
    visual: {
      kind: "phone",
      screen: "fitness",
      palette: { bg: "#111111", surface: "#1C1C1C", brand: "#FF6A3D", ink: "#F5F5F2", soft: "#2B2B2B" },
    },
    caseStudy: {
      tagline: "Training plans that bend instead of break.",
      timeline: "10 weeks · 2025",
      team: "2 designers, 3 engineers",
      tools: ["Figma", "Protopie", "SwiftUI handoff"],
      problem: [
        "Users quit fitness apps the first week life gets busy, because the plan makes them feel behind.",
      ],
      exploration: {
        intro: "We prototyped three adaptive scheduling models and tested them over a real two-week period.",
        notes: [
          { title: "Diary study", body: "Twelve participants logged every skipped session and why." },
          { title: "Adaptive calendar", body: "Missed sessions reflow instead of turning red." },
        ],
      },
      decisions: [
        { title: "No guilt states", body: "We removed streak-breaking language entirely." },
        { title: "Glanceable sets", body: "Large-type set counter readable from a bench, mid-rep." },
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
    summary: "A reading-first publication for an architecture studio, built to make long essays a pleasure.",
    metrics: ["4m 40s avg. read time"],
    role: "Design & front-end",
    platforms: [{ kind: "web", label: "Live site", href: "https://example.com" }],
    visual: {
      kind: "browser",
      screen: "editorial",
      palette: { bg: "#F4EFE6", surface: "#FFFFFF", brand: "#9A3412", ink: "#1C1917", soft: "#E7DFD1" },
    },
    caseStudy: {
      tagline: "Typography doing the heavy lifting.",
      timeline: "6 weeks · 2024",
      team: "Solo, with the studio's editor",
      tools: ["Figma", "Astro", "MDX"],
      problem: ["Essays lived as PDFs nobody finished. The studio wanted them read, shared and cited."],
      exploration: {
        intro: "Started from the reading experience: measure, rhythm and footnotes before any layout.",
        notes: [
          { title: "Sidenotes", body: "Footnotes moved into the margin so reading never breaks." },
          { title: "Image essays", body: "Full-bleed plates alternate with text at a steady rhythm." },
        ],
      },
      decisions: [
        { title: "68-character measure", body: "Set on every breakpoint for comfortable long-form reading." },
        { title: "No popups", body: "The newsletter ask lives at the end of the essay, where it's earned." },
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
    summary: "A dense-but-calm dashboard kit for a logistics platform, used by 300 dispatchers daily.",
    metrics: ["−22% task time"],
    role: "Product designer",
    platforms: [{ kind: "figma", label: "Figma library", href: "https://figma.com" }],
    visual: {
      kind: "browser",
      screen: "dashboard",
      palette: { bg: "#F7F7F5", surface: "#FFFFFF", brand: "#0D6B63", ink: "#111827", soft: "#D5EEEA" },
    },
    caseStudy: {
      tagline: "Calm interfaces for high-pressure work.",
      timeline: "4 months · 2024",
      team: "2 designers, 6 engineers",
      tools: ["Figma", "React", "AG Grid"],
      problem: ["Dispatchers juggled six tabs and missed late shipments hidden in dense tables."],
      exploration: {
        intro: "Sat with dispatchers during peak hours to see where attention actually went.",
        notes: [
          { title: "Exception-first", body: "Only rows that need action get visual weight." },
          { title: "Keyboard everything", body: "Every action has a shortcut; mouse is optional." },
        ],
      },
      decisions: [
        { title: "Quiet color", body: "Color is reserved for status, so problems stand out instantly." },
        { title: "Density modes", body: "Comfortable and compact modes share one token set." },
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
  eyebrow: "Proof beyond the pixels",
  headline: "The receipts, pinned to the board.",
  sub: "The work off-screen that shapes the work on it.",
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
    detail: "From pre-seed MVPs to apps with a million users.",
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
  eyebrow: "Choose how we work",
  headline: "Three ways to bring me into your product.",
  sub: "Clear scope, clear pricing, no surprises. Every engagement starts with a free 30-minute call.",
  helper: {
    text: "Not sure which fits your project? Tell me what you're building and I'll recommend the smartest path forward.",
    cta: "Book a call with me",
  },
};

export const services = [
  {
    index: "01",
    name: "Focused product build",
    badge: "Best for MVPs & redesigns",
    featured: true,
    price: "From $8,000",
    cadence: "fixed project",
    timeline: "4–8 weeks",
    summary: "A mobile or web product designed and built end-to-end, ready for real users.",
    deliverables: [
      "Discovery workshop & product map",
      "UX flows and high-fidelity UI",
      "Production React Native or Next.js build",
      "Store / deploy launch support",
      "30 days of post-launch fixes",
    ],
    cta: "Start a product build",
  },
  {
    index: "02",
    name: "High-converting website",
    badge: undefined,
    featured: false,
    price: "From $4,500",
    cadence: "fixed project",
    timeline: "3–5 weeks",
    summary: "A fast, editorial marketing site that tells your story and turns visitors into calls.",
    deliverables: [
      "Messaging & page structure",
      "Custom visual design",
      "Next.js build with CMS",
      "SEO, analytics & 95+ Lighthouse",
    ],
    cta: "Plan a website",
  },
  {
    index: "03",
    name: "Embedded product partner",
    badge: undefined,
    featured: false,
    price: "$6,000",
    cadence: "per month",
    timeline: "Month-to-month",
    summary: "A senior designer-engineer inside your team for ongoing product work.",
    deliverables: [
      "~20 hrs/week of design & code",
      "Design system ownership",
      "Async updates + weekly sync",
      "Pause or cancel anytime",
    ],
    cta: "Discuss a retainer",
  },
];

/* ────────────────────────────── 06 Toolkit ────────────────────────────── */

export const toolkitSection = {
  eyebrow: "What I build with",
  headline: "The tools in my pencil case.",
};

export const toolkit = [
  {
    index: "01",
    title: "Design & craft",
    note: "Where ideas get their shape.",
    tools: ["Figma", "Figma Variables", "Prototyping", "Design systems", "Framer", "User research"],
  },
  {
    index: "02",
    title: "Mobile & front-end",
    note: "Where designs become real.",
    tools: ["React Native", "Expo", "Next.js", "TypeScript", "Tailwind CSS", "Supabase"],
  },
  {
    index: "03",
    title: "Motion & polish",
    note: "Where products start to feel good.",
    tools: ["Framer Motion", "Reanimated", "Rive", "Micro-interactions", "Lottie"],
  },
];

/* ────────────────────────────── 07 Principles ────────────────────────────── */

export const principlesSection = {
  eyebrow: "How I work",
  headline: "Five rules I don't break.",
  annotation: "taped above my desk",
};

export const principles = [
  {
    title: "The user comes first.",
    body: "Every decision starts with the person holding the phone, not the org chart.",
  },
  {
    title: "Craft lives in the details people feel before they notice.",
    body: "Spacing, timing and copy are where trust is quietly earned or lost.",
  },
  {
    title: "“It works” is not the finish line.",
    body: "Shipped means fast, accessible, tested on a cheap phone and pleasant to use.",
  },
  {
    title: "Design and build systems for the next person.",
    body: "Clean files, named layers and documented components, so the team moves faster after I leave.",
  },
  {
    title: "Fast doesn't mean careless.",
    body: "Small, frequent releases with a high bar beat big launches with crossed fingers.",
  },
];

/* ────────────────────────────── 08 Testimonials ────────────────────────────── */

export const testimonialsSection = {
  eyebrow: "What people say",
  headline: "Kind words from people I've shipped with.",
};

export const testimonials = [
  {
    quote:
      "Jordan took a messy brief and turned it into the cleanest product we've ever shipped. Our users noticed on day one.",
    name: "Ama Kusi",
    role: "Co-founder",
    company: "Tally",
  },
  {
    quote:
      "Rare to find someone who sweats the kerning and the database schema. Demo requests jumped the week we launched.",
    name: "Daniel Reyes",
    role: "CEO",
    company: "Halcyon",
  },
  {
    quote:
      "Granite changed how four teams work. Jordan made adoption feel like everyone's idea, which is the real magic.",
    name: "Priya Natarajan",
    role: "VP Product",
    company: "Granite Labs",
  },
  {
    quote:
      "Clear communicator, fast, and calm under pressure. Every handoff came with docs our engineers actually read.",
    name: "Tomás Okafor",
    role: "Engineering Manager",
    company: "Northwind",
  },
];

/* ────────────────────────────── 09 Closing ────────────────────────────── */

export const closing = {
  eyebrow: "Let's talk",
  lead: "Building something",
  emphasis: "worth talking about?",
  tail: "Let's talk.",
  sub: "I take on a small number of projects each quarter so every one gets my full attention.",
  primaryCta: "Discuss your project",
};

/* ────────────────────────────── About page ────────────────────────────── */

export const about = {
  headline: "Designer by training, engineer by obsession.",
  intro:
    "I'm Jordan, a product designer who writes production code. I care about the whole journey, from the first sketch to the last pixel on a real device.",
  story: [
    "I started designing posters for my university's tech club and quickly got frustrated that my designs looked different once someone else built them. So I learned to build them myself.",
    "Six years later, I've worked with early-stage founders, scaling startups and product teams, usually as the person who connects design and engineering.",
    "Today I split my time between client work, a small open-source UI kit, and mentoring designers who want to learn to ship.",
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
    { label: "Best at", value: "designs that ship as real code" },
    { label: "Off the clock", value: "film photos & long walks" },
  ],
  now: [
    "Designing a calmer banking app for freelancers",
    "Writing about motion design for mobile",
    "Learning to letter by hand (badly)",
  ],
};
