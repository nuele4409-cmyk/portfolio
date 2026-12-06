# Designer's Field Notebook — Portfolio

An editorial, notebook-inspired portfolio for a product designer & engineer.
Next.js 16 (App Router) · TypeScript · Tailwind CSS 3 · Framer Motion · Lenis · Lucide.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Edit content — one file

**Everything** (name, copy, projects, case studies, pricing, principles, testimonials, about page)
lives in [`src/data/portfolio.ts`](src/data/portfolio.ts). Layout code never needs to change.

All shipped content is **sample content** (fictional name, companies, metrics and quotes).
Replace it with your real details before publishing.

| What | Where |
| --- | --- |
| Name, email, domain, booking link, socials | `site` in `portfolio.ts` |
| Portrait | Add `public/images/portrait.jpg` (4:5), set `site.portrait.src` |
| Resume | Replace `public/resume.pdf` |
| Client logos | Add monochrome SVGs to `public/logos/`, set `src` on each entry in `logos` |
| Project screenshots | Optional. Add to `public/images/work/`, set `visual.image` on a project. Until then, coded device mockups are rendered (zero image weight). |
| Favicon | `src/app/icon.svg` (update the monogram) |
| Social preview | Generated automatically by `src/app/opengraph-image.tsx` from `site` + `hero` |

## Design tokens

- Colors, fonts, shadows and the type scale live in `tailwind.config.ts`.
- **Palette (notebook):** cream ruled paper `#FFFBE6` with `#EADFB8` rules, maroon ink accent
  `#5C1616` (buttons, logo, footer), gold `#F5C542` (highlighter, squiggles, tape, text on maroon),
  crimson `#A3172F` (eyebrows, index numbers, margin notes), brown ink `#3B1A12` for body text,
  and kraft `#EFE2BC` for project sheets. To change the accent, edit `colors.accent` in
  `tailwind.config.ts` and `--accent` in `src/app/globals.css`, and keep text at 4.5:1 contrast on the paper.
- Fonts (via `next/font`): Fraunces (headings, soft optical serif), Quicksand (body and UI),
  Caveat (handwritten margin notes and the polaroid caption).
- Paper details: `.tape` / `.tape-clear` strips, `CornerTape` on primary buttons, `.kraft` and
  `.grid-mat` textured sheets, and the hand-drawn `ScribbleUnderline` / `Squiggle` strokes.

## Motion

- **Intro (every full page load; a quicker, already-lettered version after the first in a session, and a still fade for reduced motion):** `src/components/layout/NotebookIntro.tsx` + the `#intro` block in
  `globals.css`. A maroon notebook cover presses in a gold border, writes the owner's name with a pen nib,
  then swings open on its spine onto the page. Tap, click or any key skips it; with
  `prefers-reduced-motion` the still cover fades instead of swinging. It stays shut at most ~5.6s. Entrances wait for it via `useIntroReady()` (`src/lib/intro.ts`).
  To disable it, remove `<NotebookIntro />` and the boot `<script>` from `src/app/layout.tsx`.
- **Sketch → shipped mockups:** `src/components/mockups/StageMotion.tsx`. The device lands, then its pencil
  wireframe on a ruled index card slides out from behind and gets taped down; scroll fans it, hover pulls it further.
- **Titles write themselves on:** `WriteOn` in `src/components/ui/Reveal.tsx`, followed by the gold scribble underline.

## Structure

```
src/
  app/
    page.tsx               Home: hero → logos → work → proof → services → toolkit → principles → testimonials → CTA
    work/page.tsx          Filterable gallery (All / Mobile / Websites / Design systems)
    work/[slug]/page.tsx   Case study template (spec table, problem, exploration + before/after slider, decisions, results, next project)
    about/page.tsx         Story, timeline, toolkit, principles, resume download
    opengraph-image.tsx, icon.svg, sitemap.ts, robots.ts, not-found.tsx
  components/
    layout/                Navbar (+ mobile drawer), Footer, Lenis smooth scroll, providers
    sections/              One file per home section
    work/                  Project spread, gallery, before/after slider
    mockups/               Phone/browser frames + coded product screens
    ui/                    Buttons, split-letter eyebrow, reveal, annotations, highlighter, toast
  data/portfolio.ts        ← all content
```

## Accessibility & motion

- Semantic landmarks, skip link, visible focus rings, keyboard-operable carousel, filters, slider and menu (Esc closes).
- `prefers-reduced-motion`: Lenis is disabled, Framer Motion drops transforms (`MotionConfig reducedMotion="user"`), CSS animations (marquee, pulses) stop.
- Coded mockups are exposed as single labelled images.

## Deploy (Vercel)

1. Push to GitHub and import the repo in Vercel (no config needed).
2. Set `site.url` in `portfolio.ts` to your production domain (used for canonical URLs, sitemap and OG).
