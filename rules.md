Read this file fully before starting any work in this project, and follow it throughout.

# Build standards

These are the standards for every web and mobile product we build. They come from one reference
build, a personal portfolio, which is described in full in Part 1 so this file makes sense without
access to it. Part 2 turns that build into rules.

The goal is simple. Everything we ship should feel as deliberate as the reference build, and no
one should be able to look at it and guess it was put together by an AI tool, even though AI tools
help us build it.

**Who "I" and "me" are in this file:** the product owner, Akangbe Oluwanifemi Emmanuel ("Big
NIFS!", "Nifemi"). He decides on direction. Whoever builds (a person or an AI assistant) proposes,
builds, checks, and reports back to him.

---

# PART 1 — THE REFERENCE BUILD

## 0. What the reference is

A personal portfolio and client-acquisition site for a full-stack web, mobile and AI engineer based
in Ile-Ife, Nigeria, who works with clients in Nigeria and remotely worldwide. He is also the
founder of a registered software company, Nexus Core Innovations Limited (RC 9980742).

- **Live:** https://bignifs.vercel.app (also served at portfolio-ur1n.vercel.app)
- **Pages:** Home, About, Work (all projects, filterable), one case-study page per project, a 404,
  and a private admin.
- **Stack:** Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 3.4, Framer
  Motion 12, Lenis (smooth scrolling on desktop), Supabase (admin content, photos, prices, contact
  details), Vercel hosting. lucide-react supplies a handful of utility icons. Everything decorative
  is hand-made SVG or CSS.
- **Content model:** every word, project, price and testimonial lives in one typed file
  (`src/data/portfolio.ts`). On/off switches and anything waiting on the owner live in a second file
  (`src/config/site.ts`), marked `TODO(Nifemi)`. The admin can override photos, contact details,
  prices and projects without a deploy. Components never hold copy.

## 1. The concept: a designer's field notebook

The whole site is a **notebook**: an engineer's working notebook full of notes, sketches,
keepsakes and receipts. The notebook isn't decoration on top of a normal site. It decides layout,
colour, type, motion, copy and even section names. Every element answers the question "what would
this be in a real notebook?"

That is how the concept shows up in each layer:

| Layer | How the notebook shows up |
|---|---|
| **First load** | The site opens as a **closed notebook**. A blue book-cloth cover with a stitched spine, an elastic closure band and gold corner guards fills the screen. A gold border presses itself into the cloth, then the owner's nickname is **written onto the cover by hand**: the outline traces, a glowing pen nib travels along the line, then ink floods in. A kicker reads "Field notes · Vol. 2026" and the role sits underneath. Then the cover **swings open on its spine** (a 3D rotation of about 176°, 2.1s) onto the first ruled page. A click, tap or any key skips it. Later loads in the same session open faster, reduced-motion visitors get a fade, and nobody is ever held longer than 5.6s. It is all CSS, so it runs before JavaScript loads and the page underneath is already painted. |
| **Background** | Every page is **ruled exercise-book paper**, edge to edge: pale blue lines (`#DCE4F0`) every 40px on off-white paper (`#F9F8F4`), with a fractal-noise paper grain on top at 3.5% opacity. |
| **Header** | At the top it is transparent, so the ruled lines run straight through behind the logo. Once you scroll past 140px it becomes **its own sheet of the same ruled paper**, and on desktop its lines are kept in register with the page's lines as you scroll. On phones it becomes a **torn-off strip** of plain paper with a ragged SVG bottom edge and a soft drop shadow. It tucks away while you read down and drops back when you scroll up. |
| **Logo** | The nickname "Big NIFS! 𓃵" in white serif on a rough **blue marker brush-stroke**, like a label stuck on the page. It tilts slightly on hover. |
| **Section breaks** | A hairline with a **handwritten page number** ("p. 02", "p. 03") instead of a generic divider. |
| **Section names** | Notebook words, never template words: **Selected work**, **Margin notes** (achievements), **Working together** (services), **Kind words** (testimonials), **House rules** (working principles), **Where I've been** (timeline), **Quick facts**, **Schooling**, **Currently**, **Tools**. |
| **Surfaces** | Each surface is a different paper or stationery object: **kraft card-stock sheets** for projects, **cloth-bound notebooks** for the pricing cards, a **dark cloth board with torn top and bottom edges** for achievements, **index cards** with a red header rule for principles, a **spiral-bound notebook spread** for the About page, a **ruled card on a paper stack** for testimonials, **sticker sheets** for the toolkit. |
| **Objects** | A **polaroid** of the owner held on with clear tape, captioned by hand ("Big NIFS! 𓃵, 2026"). On the achievements board: a **foil award seal** whose rim text slowly turns, an **"Admit one" ticket stub** with perforation notches and a serial number, an **index card with a rubber stamp** that slams down, and a **yellow note** with a curled corner. A **red rubber stamp** ("MOST ASKED FOR") on the featured price card. A **scissors tear-off line** in the footer. |
| **Annotations** | Short **handwritten margin notes** in red pen with arrows that draw themselves: "that's me, hi!" pointing at the photo, a note beside each project ("no more fake receipts", "campus life, one app"), "start here" pointing at the booking button, "I reply within 24 hours" beside the closing call to action, "Let's connect" pointing at the socials. The component's own comment caps them at 3–4 per page. |
| **Mockups** | **"Sketch → shipped."** Each project shows the real product screenshot in a to-scale device frame (an iPhone 17 Pro Max frame built from the real dimensions, or a browser window). Behind it sits a **ruled index card labelled "PayProof — sketch v0.1"** with a pencil wireframe of the same screen, which slides out from behind the device. On the case-study page a **drag slider** compares "wireframe → shipped". |
| **Buttons** | Raised like a key or a stamp: a hard 3px offset shadow that collapses when pressed (the button moves down 2px). The main buttons get a **hand-drawn pencil outline** just outside their edge. It wobbles a little, sometimes goes over an edge twice, tilts by up to 1° and nudges on hover. Each one is seeded from the button's label, so it draws the same way every time but no two buttons match. |
| **Page markers** | Numbers everywhere a notebook would have them: project sheets numbered **01, 02, 03** in red serif with a squiggle under them, case-study chapters numbered in the left gutter, the testimonial counter **01 / 05**, filter counts, About pages numbered **1–4**, years written in the margin of the timeline. |
| **Motion** | Every movement is something a hand does to paper. Titles **write themselves on** left to right like ink following a pen. Headings **drop onto the page** and settle with one small bounce, like a card set down. Underlines are **scribbled** in two strokes. A **highlighter swipe** paints itself behind the key phrase of the headline. Keepsakes are **pinned** with a slight spring. Stamps **slam**. Stickers **slap on**. The About page's right-hand page **turns open**. Testimonial cards are **flicked** off the stack. |
| **Empty and error states** | The 404 reads "[ 404 // page torn out ]" and "This page is *missing* from the notebook." Store badges, the résumé button, socials and the booking button only appear once real links exist, so the site never shows a dead button. |
| **Social previews** | Every page generates its own 1200×630 share card in the same notebook style: a taped label, the name and role, a big headline with a highlighter swipe, and the pinned photo. |

The concept has a second job: it makes the work feel **personal and handled**. A notebook belongs to
someone. That suits a solo engineer selling his own attention ("I take on two client projects at a
time").

## 2. The visual system

### 2.1 Colour: every colour has one job

All colours are tokens in `tailwind.config.ts` (and mirrored as CSS variables in `globals.css`).
Components use the token names, never raw hex. The few exceptions are the cloth colours and the
on-dark text tints, which are fixed constants in the components that own them.

| Token | Value | Role |
|---|---|---|
| `paper` | `#F9F8F4` | Off-white exercise-book paper. The page itself. Also `theme-color`. |
| `paper-card` | `#FFFEFC` | White index card or polaroid: anything lifted off the page. |
| `paper-tint` | `#FFF4C2` | Pale highlighter row tint on hover. |
| `paper-deep` | `#EEF0F4` | Inset areas, image placeholders. |
| `paper-kraft` | `#E7EBF2` | Cool card-stock project sheets (`.kraft` uses `#E9EDF3` plus grain). |
| `ink` | `#1B2333` | Blue-black ink. Headlines and the most important text. |
| `ink-graphite` | `#3A4356` | Body copy. Softer than headlines, still strong contrast. |
| `ink-muted` | `#5B6475` | Small labels. Chosen to pass WCAG AA on paper. |
| `ink-pencil` | `#8C93A1` | Decorative only (page numbers, dot separators, tear line). Never for text people need. |
| `rule` | `#DCE4F0` | Pale-blue ruled lines and hairlines. |
| `rule-strong` | `#C3CFE2` | Card borders, dashed dividers. |
| `accent` | `#1F3A8A` | **Fountain-pen blue.** Primary buttons, links, logo, the cover, focus rings. The one brand colour. |
| `accent-soft` | `#DCE5F7` | Pale blue wash. |
| `accent-ink` | `#14275E` | Pressed blue: hover state and the button's offset shadow. |
| `crimson` | `#B8322A` | **Red margin pen.** Handwritten annotations, small labels ("MY ROLE"), numbers, the rubber stamp, the margin line. Never for buttons. |
| `gold` | `#FFD233` | **Highlighter yellow.** Highlights, scribbled underlines, status-chip dots, text and buttons on dark cloth. Also the text-selection colour. |
| `gold-tape` | `rgba(255,214,64,0.72)` | Washi tape. |
| `highlighter` | `rgba(255,210,51,0.55)` | Highlighter marks behind words. |
| `margin` | `rgba(184,50,42,0.30)` | The red vertical margin line on ruled pages. |
| Cloth (fixed) | `#1F3A8A` blue · `#39414F` ink-slate · `#434A34` moss · `#1A2132` board | The three pricing notebooks and the achievements board. |

That is a three-colour story taken straight from a real pencil case: **blue pen, red pen, yellow
highlighter**, on paper. Nothing else competes. There are no gradients except the subtle lighting on
cloth and the foil seal, both of which copy real materials.

### 2.2 Type: three faces, three jobs

Loaded with `next/font/google` (self-hosted, `display: swap`), with `font-synthesis: none` so the
browser never fakes bold or italic.

| Face | Variable | Job | How it's used |
|---|---|---|---|
| **Fraunces** (variable serif, axes `SOFT`, `WONK`, `opsz`) | `--font-display` | **Voice.** Headlines, project titles, prices, numbers, buttons. | Weights 500–700 (mostly 600). Every heading sets `font-variation-settings: "SOFT" 100, "WONK" 0`: fully rounded terminals, no quirky letterforms. That gives a warm, ink-on-paper serif without the novelty. |
| **Quicksand** (rounded sans) | `--font-body` | **Reading.** Body copy, UI labels, chips, small caps labels. | Weights 500–700. Body text is set at weight 500 (not 400) so it holds up on paper-coloured backgrounds. |
| **Caveat** (handwriting) | `--font-hand` | **The hand.** Margin notes, captions, page numbers, the signature, quick facts. | Weights 500 and 600. Never for anything longer than a sentence or two. Never for buttons or important information that has no other source. |
| **Glyph** (one character cut from Noto Sans Egyptian Hieroglyphs) | `Glyph` | Renders the nickname's 𓃵 on every device. | Loaded with `unicode-range: U+130F5`, so the 4KB file only downloads on pages that use it. |

A deliberate detail: the Tailwind `mono` family is **mapped to the serif**. There is no monospace
anywhere on the site. Index numbers and labels stay human.

**Type scale** (custom tokens):

- `display-xl`: `clamp(2.6rem, 5vw, 4.6rem)` / line-height 1.06 / tracking −0.015em (hero, closing)
- `display-lg`: `clamp(2.25rem, 4.4vw, 3.6rem)` / 1.08 / −0.015em (section titles)
- `display-md`: `clamp(1.75rem, 3vw, 2.5rem)` / 1.12 / −0.01em
- `label` / `.label-mono`: 12px, bold, uppercase, tracking 0.12em, `ink-muted` ("MY ROLE", "AVAILABLE ON")
- Project titles: `clamp(3rem, 6vw, 4.75rem)`, line-height 0.95
- Body: 17–19px, weight 500, line-height 1.75 (hero) or `relaxed`
- Headings use `text-wrap: balance` and paragraphs use `text-wrap: pretty`.

On ruled cards **the text sits on the lines**: the House rules card is ruled every 32px and every
line of text is 32px tall. The About notebook pages do the same. It's a small thing that makes the
paper feel real.

### 2.3 Texture

Texture is what keeps the site from looking like flat vector output. All of it is inline SVG noise,
so it costs no image requests:

- **Paper grain:** fractal noise, fixed over the whole page, 3.5% opacity.
- **Kraft fleck:** light and warm-brown specks layered at three sizes and offsets, 62% opacity, so
  the card stock never shows a visible repeat.
- **Cloth weave:** light speckle plus grain at 42%, a soft highlight from the top-left and shadow at
  the bottom. The pricing notebooks add a **dashed gold stitched edge** 9px in.
- **Worn ink:** the rubber stamps use a noise mask so the red ink is patchy, like a real stamp.
- **Torn edges:** the achievements board's top and bottom are a seeded random polygon (the same
  every render). The mobile header's bottom is a hand-made SVG path.
- **Washi tape:** translucent yellow with a torn-end `clip-path`, or clear tape with a 1px blur.

### 2.4 Shadows, radius, spacing

**Shadows** (tokens):

- `paper`: `0 1px 0 rgba(27,35,51,.05), 0 1px 2px rgba(27,35,51,.05), 0 10px 26px -14px rgba(27,35,51,.18)`. Resting cards.
- `lift`: `0 1px 0 rgba(27,35,51,.05), 0 2px 4px rgba(27,35,51,.05), 0 26px 50px -22px rgba(27,35,51,.28)`. Raised objects such as the polaroid, the active testimonial and hover states.
- `stack`: two offset paper edges, for a pile of sheets.
- `press`: `inset 0 -2px 0 rgba(0,0,0,.25)`.
- **Button shadow:** a hard offset, not a blur. `0 3px 0 #14275E`, which becomes `0 1px 0` when pressed.

All shadows are tinted with the ink colour (`27,35,51`), never pure black, so they read as shadows on
paper.

**Radius follows the object, not one global value:**

| Radius | Used for |
|---|---|
| 3px | Photo inside the polaroid |
| 6px | Index cards (real index cards have nearly square corners) |
| 10px | Polaroid frame, ticket |
| 12px | Chips and filter buttons |
| 14px | Buttons |
| 16px (`rounded-2xl`) | `.index-card` and spec tables |
| 22px | Cloth notebooks, testimonial card, helper strip |
| 26–28px | Kraft project sheets, the About notebook, the closing card |
| Full pill | Only the nav "Let's talk" button, stickers and round icon buttons |

**Spacing and layout:**

- Container: centred, max 1240px, side padding 1.25rem → 2rem (md) → 2.5rem (lg).
- Sections: `py-24` → `sm:py-32` (96 → 128px).
- Header: 84px tall.
- Vertical rhythm: page lines every 40px, card lines every 32px.
- Touch targets: icon buttons are 44×44px (`size-11`), buttons 48–56px tall.
- Layouts are **not** centred stacks. The hero is a two-column photo + copy split. Project sheets
  alternate sides, and phone projects sit lower so the phone breaks out above the sheet's top edge.
  Cards are rotated by fractions of a degree (−0.6° to +0.8°) on desktop.

### 2.5 Motion

**Values** (`src/lib/motion.ts`):

- `EASE` (Tailwind `ease-editorial`): `cubic-bezier(0.22, 1, 0.36, 1)`, a quick start with a soft
  landing. Used almost everywhere.
- `SPRING`: stiffness 320, damping 30, for interactive surfaces (filter pill, testimonial cards).
- `fadeUp`: 16px, 0.55s. `Reveal`: 16px fade-up over 0.9s.
- `VIEWPORT`: reveal once, when the top of a block is 15% up from the bottom of the screen. A
  percentage-visible threshold never fires for blocks taller than the screen, which left them
  invisible on phones.
- **Hero entrance is pure CSS** (1.1s), so it runs before hydration. It starts at opacity 0.12, not
  0, so the headline counts as painted for LCP.

**Rules the code follows:**

- **Every motion is a real-world action on paper:** write, drop, pin, slam, stick, turn, flick,
  scribble, highlight. There are no generic bounces or spins.
- **Reduced motion:** with `prefers-reduced-motion` everything is already in place and already
  drawn. Highlighter strokes are painted, ticks are ticked, the intro cover fades instead of
  swinging, and the logo marquee slows right down.
- **The "calm version" on phones:** on touch devices and screens under 768px, nothing slides,
  tilts, lifts or spins. Things fade in where they belong, the header stops tucking away, and the
  seal stops turning. The handwriting, drawn strokes and the cover intro stay. This came from
  testing on real phones: native touch scrolling runs ahead of JavaScript, so scroll-linked motion
  jitters.
- **Performance-aware motion:** the seal's rim only turns while it is on screen. The marquee runs
  frame by frame, stops off-screen and pauses on mouse hover (never on a tap). The write-on effect
  is driven per frame, because a browser-run `clip-path` animation twitches on phones at the moment
  it ends.
- **Hover is mouse-only** where a tap would leave things stuck in a hover state.

**Focus:** a 2px `accent` outline, offset 3px, 6px radius, on everything.

## 3. Signature moments

A few memorable details per section. Each works because it is the concept doing a job, not
decoration added on top.

**Intro (every full page load)**
- *The notebook cover opens.* It establishes the concept in four seconds, before any copy. It is
  skippable, shortened on repeat visits and capped, so it never feels like a hostage loader.

**Hero**
- *The highlighter swipe* paints itself behind "then I add the AI" in the headline "I build web and
  mobile apps, then I add the AI too." It points the eye at the differentiator, and the words stay
  real, selectable text.
- *The taped polaroid* with a handwritten caption and the crimson note "that's me, hi!". A face
  makes a solo engineer trustworthy, and the note makes it warm.
- *The proof row* under the buttons: "9,000+ students on my CBT platform · 13.4k+ community ·
  Registered company RC 9980742". Real numbers right where people decide whether to keep reading.

**Brands**
- *A slow marquee of real client and partner names* ("Brands and teams I've worked with") set as
  typographic wordmarks with simple geometric marks, because real logos weren't available. Outside
  brands only, never the owner's own companies.

**Selected work (home)**
- *Sketch → shipped.* The real device lands first, then its "sketch v0.1" index card slides out from
  behind it. It tells the whole story of the job (idea → product) in one image.
- *The phone breaks out of the sheet.* Phone projects overflow the top edge of their kraft sheet, so
  the page has depth instead of a grid of equal boxes.
- *Problem-first summaries* with **highlighted metrics** and a **status chip** ("Public beta",
  "Store release coming", "Live prototype", "Code on GitHub").

**Margin notes (achievements)**
- *Four different keepsakes on a torn cloth board:* a foil seal for the company, a ticket stub for
  "4 student leadership roles", a stamped index card for the two degrees, and a yellow note for the
  brand-campaign background. Each fact gets an object that suits it, so a list of achievements reads
  like a scrapbook, not a CV.
- *The rubber stamp slams down* ("TWO DEGREES IN PROGRESS"): fast, slightly rotated, worn ink.

**Working together (pricing)**
- *Three cloth-bound notebooks* in blue, slate and moss, each with a stitched gold edge.
- *The "MOST ASKED FOR" rubber stamp* on the featured card, cut from the same stock as the ticket
  and ringed like the seal, so the pricing section belongs to the same set of objects.
- *Dollars as the headline, naira underneath* ("From $1,500 · From ₦1,000,000 for clients in
  Nigeria").
- *Pen ticks* (hand-drawn SVG) instead of icon-font checkmarks.
- *The "start here" note* pointing at "Book a free 30-min call".

**Kind words (testimonials)**
- *A ruled card on a paper stack*, held with tape, which you flick away by swipe, tap or arrow key.
  Each card shows a **Client** or **My team** tag, a counter (01 / 05) and the handwritten hint "tap
  the card for the next one".

**House rules (About page)**
- *Three principles on an index card*, each ticked in pencil as it scrolls in. The three hand-drawn
  boxes are each slightly different, so the list doesn't look stamped out.

**About**
- *An open spiral-bound notebook.* Rings run down the gutter on desktop and move to the top edge on
  phones, like a top-bound notepad. The right-hand page **turns open** on load. Years are written in
  the margin. The checklist has one box ticked.

**Tools**
- *Sticker sheets.* Each tool is a sticker that slaps onto a taped kraft sheet with a dashed die-cut
  guide line.

**Footer, 404 and share cards**
- *The last page of the notebook:* a signature, page links with squiggle underlines, "Let's connect"
  pointing at the socials, and a scissors tear-off line above the small print.
- *"Page torn out"* 404.
- *Notebook-style share cards* for every route.

## 4. Content principles

### 4.1 How the copy is written

- **Problem first, then what was built, in two or three sentences.** "Sellers who take orders on
  WhatsApp get cheated with fake payment screenshots. I built PayProof, which checks every transfer
  with Monnify and holds the money until the buyer confirms delivery." The reader understands why it
  matters before hearing what it is.
- **Plain words, first person, short sentences.** "Help in two taps." "Made for bad network."
  "Ask the bank, not the buyer." Even technical decisions are written for a client: "One app for
  iPhone and Android, built once so it costs less." "I handle getting it approved on the App Store
  and Google Play." One case study lists "No crypto jargon" as a design decision.
- **Sentence case everywhere.** "Things I've built.", "Three ways I can help.", "What people I've
  worked with say." There is no Title Case Marketing Voice.
- **Specific, not superlative.** No "cutting-edge", "seamless" or "world-class". The copy says what
  happened: "Thousands of students logged in at once and the CBT site never crashed once."
- **Honest about scale.** Small or early results are stated as they are: "0 screenshots needed to
  prove a payment", "Prototype · Live at oscess.vercel.app", "2 wks from idea to a working app",
  "Live on Monad Testnet, submitted on time".
- **The voice is a person.** "that's me, hi!", "Say hi, I read every email", "Off the clock: the
  gym, singing, styling & cooking".

### 4.2 How proof is shown honestly

- **Real numbers only**, each one traceable: 9,000+ students on the CBT portals, a 13.4k+ community,
  80+ beta testers, the company registration number.
- **Status chips** say exactly where each product stands: "Public beta", "Store release coming",
  "Live prototype", "Code on GitHub". Nothing is implied to be bigger or more finished than it is.
- **Store badges and links only appear once a real link exists.** Until then the project says what's
  true ("Store release coming").
- **Testimonials are tagged** **Client** (paid work) or **My team** (co-founders and partners), so a
  reader can weigh them. Quotes from colleagues are never passed off as client reviews. One case
  study quote is attributed to "Tutor, Post-UTME Prep Academy" rather than inventing a name.
- **Drawn avatars, not stock photos**, until a real photo is supplied. A photo or LinkedIn link per
  person can be switched on in config.
- **Brands are outside brands only.** The owner's own companies are never padded into a "trusted by"
  strip.

### 4.3 Built for the real audience

The audience is Nigerian founders, businesses, event organisers and student organisations, plus
remote clients abroad:

- **Dollar and naira pricing.** USD is the headline figure and the naira price sits under it "for
  clients in Nigeria". Prices are clearly starting points: "After a free 30-minute call about your
  idea and timeline, you get a fixed quote before any work starts."
- **WhatsApp** is a first-class contact route (prefilled: "Hi! I saw your portfolio. Here's a quick
  summary of what I'm building:"), alongside email.
- **A booking link** (Cal.com) for a free 30-minute call, wired into the services section, the
  helper strip and the closing card. The contact order everywhere is **Book (filled) → WhatsApp
  (outline) → Email (text link)**.
- **Scarcity and response time stated plainly:** "I take on two client projects at a time" and "I'll
  get back to you within 24 hours".
- **Real phones and real networks.** The services promise apps that "keep working on bad network",
  the case studies talk about offline-first storage, and the site itself ships a calm, light
  version to phones.
- **Local payment rails named:** Paystack, OPay, Monnify.

## 5. How we built it

This history isn't visible in the code, but it explains why the site looks the way it does.

1. **Concept first.** The first version was built around the field-notebook idea from day one:
   ruled paper, handwriting, paper objects. It wasn't a template with a theme added later.
2. **An honest comparison.** We put it side by side with a strong peer developer's portfolio and
   scored both on five things: **design, copy, proof, conversion and polish**. We didn't stop at
   "ours looks nicer". We looked for where it lost.
3. **Fixed the weakest areas first: proof and conversion.** Design wasn't the problem. Evidence and
   the path to contact were. So we added real starting prices in two currencies, the Cal.com booking
   link, honest Client / My team testimonial tags, status chips on every project, and a proof row in
   the hero.
4. **Reviewed the live site at phone and desktop sizes after every round.** We used real
   screenshots of the deployed site, not the code editor. That review produced the phone "calm
   version", the mobile header strip, the reflowed hero and many small layout fixes.
5. **Removed anything too close to the other developer's design.** Where our site echoed theirs
   (a sticky-note device, tape on buttons, their section names, their format for listing
   principles), we replaced it with elements that come from our own concept: the **rubber stamp**,
   the **pencil outline** on buttons, the section name **"Margin notes"**, and **"House rules"** on a
   ticked index card. Tape now only holds paper (polaroids, sheets, the testimonial card), never a
   button. The one yellow note left is a single keepsake among four on the Margin notes board.
6. **Cleaned up before launch:** per-page titles and descriptions, a canonical URL, generated share
   cards for every route, Person structured data, sitemap and robots, accessibility (labels, focus,
   keyboard carousel, skip link, contrast, reduced motion) and the mobile layout.

## 6. Why it doesn't look AI-generated

Default AI or template output has a recognisable look. This site avoids it on purpose.

| The default it avoids | What the site does instead |
|---|---|
| Inter, Poppins or Geist, one weight, everywhere | A three-face system with a job per face: a soft-axis variable serif (Fraunces), a rounded sans (Quicksand) and a handwriting face (Caveat). There is no monospace "dev" font. |
| Purple-to-blue gradients, gradient text, glowing blobs, glass cards | Flat paper colours from one pencil case (blue pen, red pen, yellow highlighter). The only gradients copy real materials (cloth lighting, foil). |
| Dark mode with neon accents "because it's a dev portfolio" | Light, warm paper with ink. |
| A centred hero, two buttons and a three-column "features" grid with icons in rounded squares | An asymmetric photo + copy hero, alternating project sheets with devices breaking out of them, a scrapbook board and cloth notebooks. Every section has a different object. |
| Uniform cards with `rounded-xl shadow-lg` | Radius and shadow chosen per object, small rotations, ink-tinted shadows, texture. |
| An icon library for everything | Hand-drawn SVG for ticks, checkboxes, arrows, underlines, stamps and seals. Lucide only for small utility icons (arrows, calendar, message, download, menu, scissors). |
| Everything fading up at the same time | Motion that copies a hand (write, drop, pin, slam, turn), timed per element, with a calm phone version and full reduced-motion support. |
| "Trusted by" logo walls, "10k+ users", "99.9% uptime", invented testimonials | Real numbers with sources, status chips, tagged testimonials, real names, outside brands only. |
| "Seamless, scalable, cutting-edge solutions" | Problem-first stories in plain words, in the first person. |
| Placeholder screenshots and generic mockups | The real product screens, in accurate device frames, next to the pencil sketch they came from. |
| Generic empty states and a "404 Not Found" page | "Page torn out." Buttons hide until a real link exists. |
| One-size-fits-all pricing in dollars | Dollar and naira prices, WhatsApp, a booking link, response time and capacity stated. |

The deeper reason: **every decision traces back to one concept and one real audience.** AI output
looks AI-made because nothing in it was chosen for a reason. Here, almost nothing wasn't.

---

# PART 2 — THE RULES

Each rule points back to the example in Part 1 that shows it. When a rule and a request conflict,
ask me before breaking the rule.

## R1. Start with a brief and a concept, before any UI code

1. **Write a brief first** (half a page, in the project's docs or in the chat):
   - who it's for (the specific person, where they are, what device and network they're on);
   - the problem in their words;
   - the one action we want them to take;
   - what real content and proof we have;
   - constraints (stack, deadline, payment rails, languages, currencies).
2. **Then propose 2–3 concepts.** A concept is a central idea or metaphor that can drive layout,
   colour, type, motion and copy, the way "field notebook" drives the portfolio. For each, give:
   - a one-line idea;
   - what the main surfaces and objects would be;
   - a palette with a role per colour;
   - the type pairing and why;
   - one signature moment;
   - how motion behaves;
   - what it would make the empty or error state look like.

   Keep each to a short paragraph plus a list. Mark one as your recommendation, with a reason.
3. **I pick one. Then build.** No screens before a direction is chosen.
4. **Every later decision is tested against the concept:** "what would this be in [concept]?" If an
   element has no answer, it probably doesn't belong.

→ *Portfolio: the notebook decides section names, surfaces, buttons, motion, the 404 and the share
cards (Part 1 §1).*

## R2. Set up the design system before building screens

1. **Tokens by role, not by appearance.** Name colours for what they do (`paper`, `ink`,
   `ink-muted`, `accent`, `crimson` for annotations, `gold` for highlights), not `blue-500`. Do the
   same for type (`display`, `body`, `hand`), shadows (`paper`, `lift`), easing (`editorial`) and
   radius.
2. **One place for each token:** the Tailwind config, CSS variables, a Flutter `ThemeData` with
   `ThemeExtension`s, or a React Native `theme.ts`. Write a comment beside each token saying its
   job.
3. **No raw values in components.** No hex codes, no magic pixel values for spacing, no one-off font
   sizes. If a component needs a new value, add a token, or a named constant at the top of the file
   with a comment (as the portfolio does for its cloth colours).
4. **Write the motion values down** (easing, spring, durations, reveal threshold) in one module, plus
   the reduced-motion and calm-mobile behaviour.
5. **Build the primitives next:** button (with pressed and focus states), link, chip, card, section
   header, annotation or signature element. Screens are assembled from them.
6. **Check contrast while choosing colours.** Body and label text must pass WCAG AA on the
   background it sits on. Mark decorative-only colours as decorative.

→ *Portfolio: `tailwind.config.ts` holds the commented tokens, `src/lib/motion.ts` holds the motion,
and `ink-muted` was chosen to pass AA while `ink-pencil` is marked "decorative only" (Part 1 §2).*

## R3. Banned defaults

These are what make work look AI-generated or "vibecoded". Don't use them unless the chosen concept
specifically calls for one, and say so in the brief if it does.

**Typography**
- Inter, Roboto, Poppins, Montserrat, Open Sans, Lato, Geist, Space Grotesk, Plus Jakarta Sans or DM
  Sans as the brand face by default. Pick faces for the concept and give each a job. The system UI
  font is fine for admin and dashboards that are tools, not brand surfaces.
- A monospace font used to look "technical".
- One font weight everywhere, faked bold or italic, or Title Case Headings.
- Gradient text, or text with a glow.

**Colour and surfaces**
- Purple, violet or indigo-to-blue gradients. Mesh, aurora or "glowing blob" backgrounds.
- Glassmorphism (blurred translucent cards) as the main surface.
- Dark mode with neon accents as the default look.
- Tailwind's default palette used as-is (`indigo-600`, `slate-*`, `gray-50` backgrounds).
- Pure black shadows, and the same `rounded-xl shadow-lg` on every card.
- Flat colours with no texture or material anywhere, when the concept allows texture.

**Layout**
- A centred hero with a headline, subtitle and two buttons, then a three-column grid of "feature
  cards" with an icon in a rounded square.
- Bento grids, or rows of identical cards, used only because they're easy.
- Everything centred. Every section the same height and the same structure.
- A sticky glass navbar with a gradient "Get started" button.
- An unmodified component-library look (shadcn/ui, MUI, Chakra or the Flutter Material defaults left
  as-is). Restyle components to the design system.

**Icons and imagery**
- An icon in front of every heading and bullet point. Emoji used as icons. ✨ or a sparkles icon to
  mean "AI".
- unDraw-style illustrations, 3D blob characters, or AI-generated images of people or products.
- Stock photos of laptops, handshakes and people pointing at screens.
- Fake device mockups with placeholder screens.

**Placeholder content**
- Lorem ipsum, "John Doe", "Jane Smith", "Acme Inc.", or avatars from placeholder services.
- Fake logos in a "Trusted by" strip.
- Invented numbers ("10k+ users", "99.9% uptime", "4.9★ rating", "500+ happy clients").
- "© 2024 Company Name", "Built with ❤️", or a dead `href="#"` link or button.

**Copy**
- "Seamless", "leverage", "cutting-edge", "state-of-the-art", "revolutionise", "empower", "unlock",
  "elevate", "supercharge", "next-level", "game-changer", "robust", "scalable solutions",
  "world-class", "innovative", "effortless", "delightful".
- "In today's fast-paced world…", "Welcome to [Product]", "Your all-in-one platform for…", "Take your
  X to the next level".
- Triplets of adjectives ("fast, secure and reliable"), stacked em dashes, exclamation marks in UI
  copy.
- Generic CTAs ("Get started", "Learn more", "Submit") where a specific one fits ("Book a free 30-min
  call", "View case study", "Email me about it").

**Motion**
- `hover:scale-105` on everything. Fade-up on every element with the same delay. Parallax for its
  own sake. Infinite bouncing arrows. Spinners where a skeleton fits.

→ *Portfolio: Part 1 §6 lists what it does instead of each of these.*

## R4. Real content only

1. **Never invent** stats, testimonials, names, client logos, quotes, prices, features, store
   ratings, download counts, dates or links. If it isn't given to you or provable, it doesn't go on
   the page.
2. **Ask for missing facts** and leave a clearly marked gap in the meantime: a `TODO(owner)` in the
   content file, and a UI that hides the element until the value exists.
3. **When sample data is necessary** (a demo, a dashboard before launch, test fixtures), make it:
   - **realistic** for the audience: Nigerian names, naira amounts, local banks and rails, real-length
     text;
   - **clearly marked** as sample, in the UI ("Sample data" label or banner) and in the code;
   - **kept separate** from real content, in a file or seed that can't ship to production by
     accident.
4. **Label proof honestly:** status chips for product state, Client or My team tags on
   testimonials, "starting price" not "price", "beta testers" not "users".
5. **Content lives in one typed source** (a content file, CMS or database), not inside components.

→ *Portfolio: one content file, `TODO(Nifemi)` markers, store badges and the booking button that
only appear with real links, status chips, Client / My team tags (Part 1 §0, §4.2).*

## R5. Craft details

1. **Texture and material.** Give surfaces a material from the concept (paper grain, cloth, card
   stock, metal, glass, fabric), done cheaply with CSS or SVG noise, at low opacity. *(Portfolio:
   grain 3.5%, kraft 62%, cloth 42%.)*
2. **Custom visuals over icon grids.** Show the real thing (product screens, photos, data) or a
   drawn object that suits the fact. Use an icon only when it labels an action. *(Portfolio: the
   seal, ticket, stamped card and note on the Margin notes board, and sketch → shipped mockups.)*
3. **One signature moment per screen.** Each screen gets one memorable, on-concept detail, and only
   one. Everything else stays calm so it lands. *(Portfolio: the highlighter swipe in the hero, the
   stamp slam on pricing, the page turn on About.)*
4. **Clear hierarchy.** One primary action per view, styled as primary. Secondary actions are
   outlined or plain text links. Readers should be able to tell what's most important in a
   one-second glance. *(Portfolio: Book (filled) → WhatsApp (outline) → Email (text link).)*
5. **Purposeful motion.**
   - Every animation copies a real action from the concept, or explains a change of state.
   - Use one easing family. Hover only for mouse users.
   - **Always support `prefers-reduced-motion`:** content is present and finished, not hidden.
   - **Ship a calmer version to phones**: fade instead of slide or tilt, and no scroll-linked effects
     on touch.
   - Pause off-screen and infinite animations.

   *(Portfolio: Part 1 §2.5.)*
6. **Small, real details.** Use proper typographic characters (’ “ ” – … ₦), `text-wrap: balance`
   on headings and `pretty` on paragraphs, tabular numbers where figures line up, and a custom
   selection colour and focus ring from the palette.
7. **Small rotations, deterministic randomness.** Hand-made feel comes from small, *seeded*
   irregularity (tilts under 1°, wobbly outlines, a torn edge), the same on every render. Never
   `Math.random()` in render. *(Portfolio: SketchOutline seeded from the button label, a seeded torn
   edge.)*
8. **Annotations are rationed.** Handwritten or "aside" elements are capped at 3–4 per page.

## R6. Design every state

No screen is done until each of these is designed (in the concept's style) and checked:

| State | Requirement |
|---|---|
| **Loading** | Skeletons shaped like the real content. Never shift the layout when content arrives. Show progress for anything over about 1s. |
| **Empty** | Say why it's empty and offer the one next action, in the product's voice. |
| **Error** | Say what happened in plain words, what the user can do, and keep their input. Never show raw error codes or stack traces. Give a retry. |
| **Success** | Confirm clearly, then show what happens next (a receipt, the next step). |
| **Offline / slow network** | Cached content stays readable. Actions queue or explain they'll send later. A visible but calm offline indicator. Timeouts with a retry. |
| **Long content** | Test with the longest real names, titles, prices (₦1,500,000), translations and user text. Truncate deliberately with access to the full text. Nothing overflows on a 320px screen. |
| **Partial or missing data** | Hide what isn't there rather than showing blanks, "undefined", "N/A" or dead buttons. |
| **Permissions / auth** | Signed out, expired session, no permission: each has a designed screen. |
| **Not found** | An on-concept 404. |

→ *Portfolio: a "page torn out" 404. Badges, résumé, socials and booking buttons hide until real.
Case-study chapters only render when there's content for them. Long-stamp text gets extra room on
the index card. Hover states are mouse-only so taps don't stick.*

## R7. Mobile apps (React Native / Expo and Flutter)

The concept and design system rules apply in full. The concept must survive native: it shows up in
surfaces, type, the icon, splash, empty states and haptics, not just in colours.

**Platform conventions**
- Respect each platform: navigation (stack, tab bar, back gesture on iOS, system back on Android),
  safe areas and notches, system font scaling, dark mode if we support it, and the system share
  sheet, date pickers and permissions prompts.
- Expo: use Expo Router and `react-native-safe-area-context`. Flutter: use `SafeArea`, and Cupertino
  behaviour on iOS where it matters (back swipe, scroll physics).

**Touch**
- Targets of at least 44×44pt on iOS and 48×48dp on Android, with spacing between them.
- Primary actions in the thumb zone.
- Visible pressed states on everything tappable.

**Keyboard**
- Inputs are never hidden by the keyboard (`KeyboardAvoidingView` / `keyboardShouldPersistTaps`,
  or Flutter `Scaffold` resize + scroll).
- Use the correct keyboard type (phone, email, number), autofill hints, return-key actions, and
  dismiss on scroll or tap outside.

**Haptics**
- Light feedback on meaningful moments only: success, a toggle, a destructive confirm, a long-press.
  Never on every tap. Respect system settings (`expo-haptics`; Flutter `HapticFeedback`).

**Offline-first**
- Cache what users need to read, and store critical data locally (SQLite / Drift, MMKV, Hive).
- Queue writes and sync with clear conflict rules.
- Show what's pending. The app opens and works without a network.

**Performance on mid-range Android and slow networks** (test on a real mid-range Android phone, such as a
Tecno, Infinix or Samsung A-series, throttled to slow 3G)
- Cold start under 2.5s. Scrolling at a steady 60fps.
- Long lists virtualised (`FlashList` / `ListView.builder`).
- Images sized and cached (`expo-image` / `cached_network_image`).
- No heavy work on the JS or UI thread.
- Keep bundle and APK size in check (Hermes on, tree-shaking, deferred loading).
- Small payloads, pagination, retry with backoff, and timeouts.

**Accessibility**
- Screen-reader labels on every control (`accessibilityLabel` / `Semantics`).
- Dynamic type supported up to at least 200% without clipping.
- Contrast to WCAG AA. Reduced motion respected.

**Store presence, designed with the same concept**
- **App icon:** a simple, recognisable mark from the concept, readable at 29pt, with no tiny text.
  Provide adaptive and monochrome Android variants.
- **Splash:** the concept's surface and mark, with no spinner, matching the first screen so the
  hand-off is seamless.
- **Store screenshots:** real screens framed in the concept's style, with one short plain-words
  caption each (like the portfolio's handwritten captions: "timer, calculator, read aloud").
- **Store copy:** problem-first, plain words, honest, following R4 and the copy bans in R3.

→ *Portfolio: INSIDE! (Expo + Supabase, built for bad campus networks, monochrome for readable
feeds) and UTME PrepGrid (Flutter, questions stored on the phone with SQLite (Drift), under 1s
between questions). The services promise "keeps working on bad network". The site's calm phone
version shows the same respect for real devices.*

## R8. Review after every screen

After building or changing a screen:

1. **Screenshot it at real sizes:** 375×812 (phone), 768 (tablet) and 1440×900 (desktop) for the
   web, and a small Android plus a large iPhone for apps. Use the deployed or production build where
   possible, not just the dev server. Also check a 320px width and 200% text.
2. **Critique it against this file:** the concept, tokens, R3 bans, R4 real content, R5 craft and R6
   states.
3. **Ask: "Would a designer guess this was AI-made? Why?"** Name the specific tells (a font, a
   layout, an icon grid, a phrase, a gradient). Answering "no" without reasons doesn't count.
4. **Fix** what you found.
5. **Remove one unnecessary thing:** an element, a line of copy, an effect or a colour. Simpler
   almost always wins.
6. **Report** what changed, what you removed, the screenshots, and anything you need from me.

→ *Portfolio: Part 1 §5, steps 2–5. The site was compared honestly, scored, checked at phone and
desktop size after every round, and pruned of anything that wasn't ours.*

## R9. Quality bar

**Accessibility (WCAG 2.2 AA)**
- Text contrast of at least 4.5:1 (3:1 for large text and UI parts).
- Full keyboard use, a visible focus ring, a skip link.
- Semantic HTML with one `h1` per page, landmarks and labelled sections.
- Meaningful alt text. Decorative art marked `aria-hidden`.
- ARIA only where native elements can't do the job. Carousels and dialogs keyboard-operable with
  live regions.
- Reduced motion respected. Touch targets ≥ 44px.
- *(Portfolio: skip link, `aria-labelledby` sections, a keyboard-operable carousel with `aria-live`
  counter, decorative SVG hidden, `ink-muted` chosen for AA.)*

**Performance (measured on a mid-range phone, slow 4G)**
- LCP < 2.5s, CLS < 0.1, INP < 200ms. Lighthouse mobile performance ≥ 90.
- Fonts self-hosted, subset and `display: swap`. Images responsive (`sizes`), modern formats,
  placeholders, and priority only for the LCP image.
- Above-the-fold content never waits for JavaScript to show.
- No layout shift from fonts, images or late UI.
- Ship only the JS a page needs. Animations pause off-screen.
- *(Portfolio: CSS-only hero entrance starting at 0.12 opacity for LCP, the intro drawn in CSS
  before hydration, tuned `sizes` for the portrait, a 4KB glyph subset via `unicode-range`, and the
  seal and marquee pausing off-screen.)*

**SEO and sharing (web)**
- A unique title and description per page, a canonical URL, and `metadataBase` set to the production
  domain.
- Open Graph and Twitter cards at 1200×630, **designed in the product's concept**, one per route
  where it helps.
- Structured data where relevant (Person, Organization, Product, Article). Sitemap and robots.
- Clean, readable URLs. A real 404.
- *(Portfolio: `pageMeta` per page, generated notebook share cards per route, Person JSON-LD,
  sitemap.ts, robots.ts.)*

## R10. Clean code

1. **Strict TypeScript** (`strict: true`) or sound null-safe Dart. No `any` (or `dynamic` in Dart)
   without a written reason. Types for all content and API data.
2. **Small, focused components.** One job each, usually under about 200 lines. Extract when a file
   does two things. Name things for what they are (`StatusChip`, `BookCallButton`, `SketchOutline`).
3. **Consistent structure:** `app/` (routes), `components/{ui,layout,sections,…}`, `lib/` (logic,
   helpers), `config/` (switches), `data/` or a CMS (content). Flutter: feature folders with `ui`,
   `data` and `domain`. Follow whatever structure the project already uses.
4. **No dead code, no commented-out blocks, no `console.log` / `print` left behind, no unused
   dependencies or files.**
5. **Comments explain *why*, not what.** Especially non-obvious fixes. *(Portfolio: "A
   fraction-visible threshold never fires for blocks several screens tall…", "a hardware-run
   clip-path… shows as a twitch on phones".)*
6. **Secrets never in code or commits.** Use environment variables, with server-only keys on the
   server.
7. **Tests where mistakes cost money or trust:** payments and amounts (including kobo/naira
   conversion and rounding), auth and permissions, data writes and sync, and anything that sends
   messages. Unit-test the logic and add at least one end-to-end test of the critical path.
8. **Before calling anything done:** lint, type-check, run the tests and do a production build,
   all with zero errors and no new warnings. *(Portfolio: `npm run lint` runs `eslint . && tsc
   --noEmit`, then `next build`.)*
9. **Small commits** with clear messages, one change per commit.

## R11. Working with me

1. **Build what was asked.** Don't add unrequested features, pages, settings or libraries. If you
   think something is missing, suggest it in one line in your report and let me decide.
2. **Ask before big decisions:** the concept, the palette and fonts, navigation structure, new
   dependencies, data model changes, anything that changes cost or pricing, anything that publishes
   or deletes. Give 2–3 options with a recommendation. Decide small things yourself and mention them.
3. **Never invent facts about me, my clients or my products.** Ask (see R4).
4. **Respect privacy:** don't put personal emails, phone numbers or private data into code, commits,
   screenshots or third-party tools unless I've asked.
5. **Report after each piece of work, briefly:**
   - **What changed** (by screen or feature, in plain words);
   - **Screenshots** at phone and desktop size for visual work;
   - **What you checked** (lint, types, tests, build, accessibility, the AI-made question);
   - **What you removed or simplified**;
   - **What you need from me** (content, links, decisions, access), as a short list;
   - anything you couldn't do and why.
6. **Plain language** in reports and in the product. No jargon unless I use it first.

## Definition of done

A screen, feature or product is done when **every** box is ticked:

**Concept and design**
- [ ] It traces back to the chosen concept. Each element answers "what would this be in [concept]?"
- [ ] Only design tokens are used. No raw hex, sizes or one-off fonts in components.
- [ ] Nothing from the R3 banned list (or it's justified in the brief).
- [ ] One signature moment on the screen, and only one.
- [ ] Clear hierarchy: one primary action, styled as primary.
- [ ] Texture or material is present where the concept allows it.

**Content**
- [ ] All content is real and comes from the content source. No invented stats, names, quotes,
      logos or links.
- [ ] Missing facts are marked `TODO(owner)`, and their UI hides until filled.
- [ ] Any sample data is realistic and labelled as sample.
- [ ] Copy is problem-first, in plain words and sentence case, with none of the banned phrases.
- [ ] Prices, currency and contact routes suit the real audience (e.g. ₦ + $, WhatsApp, booking).

**States**
- [ ] Loading, empty, error, success, offline/slow, long-content, missing-data and 404 states are
      designed and checked.

**Motion**
- [ ] Every animation has a reason. Reduced motion is supported. A calm version runs on phones and
      touch. Off-screen animations pause.

**Review**
- [ ] Screenshotted at 320, 375, 768 and 1440 (or small Android and large iPhone), and at 200% text.
- [ ] "Would a designer guess this was AI-made, and why?" has been answered and fixed.
- [ ] One unnecessary thing removed.

**Quality**
- [ ] WCAG 2.2 AA: contrast, keyboard, focus, labels, alt text, touch targets.
- [ ] Performance on a mid-range phone and slow network: LCP < 2.5s, CLS < 0.1, INP < 200ms (web);
      cold start < 2.5s and 60fps scroll (apps).
- [ ] SEO (web): title, description, canonical, share card in the concept's style, structured data,
      sitemap.
- [ ] Store assets (apps): icon, splash and screenshots in the concept's style.

**Code**
- [ ] Strict types. Small components. No dead code, console logs or unused dependencies.
- [ ] Tests cover money, auth and data paths.
- [ ] Lint, type-check, tests and production build all pass.
- [ ] No secrets or private data in code or commits.

**Handover**
- [ ] Report sent: what changed, screenshots, checks run, what was removed, what's needed from me.
