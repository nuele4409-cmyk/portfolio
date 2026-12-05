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
- **Signature accent:** Blueprint Cobalt `#2563EB`. To switch to Vermilion or Forest Ink, change
  `colors.accent` in `tailwind.config.ts` and `--accent` in `src/app/globals.css`. Keep text
  uses at 4.5:1 contrast on `#FAF9F6` (e.g. use `#C2410C` rather than `#E14D2A` for vermilion).
- Fonts (via `next/font`): Plus Jakarta Sans (display), Instrument Serif (italic emphasis),
  Inter (body), JetBrains Mono (labels), Caveat (the 4 margin annotations only).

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
