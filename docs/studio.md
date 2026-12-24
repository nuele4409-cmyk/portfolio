# Post studio

A private page on the portfolio for making social posts about my apps and sites. Every post is
built from the portfolio's own design system, so it reads as mine before anyone sees the name.

**Where:** `/studio` (for example https://bignifs.vercel.app/studio). It isn't linked anywhere, it's
`noindex`, it's blocked in `robots.txt`, and the server also sends an `X-Robots-Tag: noindex` header.
It asks for a password.

## Turning it on

The studio stays locked until a password is set.

1. **On Vercel:** Project → Settings → Environment Variables → add `STUDIO_PASSWORD` (any long
   phrase) → redeploy.
2. **On your computer:** add `STUDIO_PASSWORD=…` to `.env.local` (this file is git-ignored).

Once you enter the password, a cookie keeps you signed in on that browser for 30 days. The cookie
holds a hash of the password, never the password itself, so changing the password signs every
browser out. **Lock** (top left) signs out straight away.

A wrong password only ever says "That password isn't right." After 5 wrong tries in 15 minutes from
the same address, every try is refused for 15 minutes (the right password too), and each refusal
waits a moment before answering.

## Making a post (about 2 minutes)

1. **Project:** pick a preset (every project on the portfolio is one) or type a product name, URL
   and screen colour.
2. **Template** and **Size** (see below). Picking a template fills in sample words taken from that
   project's case study, so you start from real facts and edit from there.
3. **Colour:** Notebook, Navy cover or Kraft card.
4. **Words:** title, subtitle and the fields that template uses. Wrap words in `*stars*` to put the
   yellow highlighter behind them (on navy they turn gold). Counters show each field's limit.
5. **Screenshots:** drag several onto the drop zone, choose the frame (phone, browser or none), then
   use Zoom, Left/right and Top/bottom to choose what shows. Screenshots are cropped, never
   stretched. The first screenshot is the main one; ↑ ↓ reorder them.
6. **Download PNG** (or **JPG**, see Export). Carousels download as a ZIP or as numbered files.

**Carousels.** Every part of the story is one slide, filled in from the project's case study (problem,
how it works, decisions as features, role, team, tools, results). Each part has an **In the
carousel** tick: untick it to leave that slide out, and the pages renumber. A part left empty
simply has no slide. **Every screenshot with a caption gets its own big slide** (if none has a
caption, they all do), in the order of the Screenshots list; under each screenshot there's a
"what this screen does" line that goes under its caption. Instagram takes up to 20 slides, so
the whole story fits in one post.

- **Carousel length:** **Full story** (every slide) or **Short (6 slides)**: Cover, The problem,
  Sketch to final, the first two screens, and the call to action.
- **Slide order:** ↑ ↓ move a slide; **Back to story order** undoes it. The order is kept per post.
- The **cover** is the Sketch + final layout: Field Notes entry, name, subhead, status, the big
  screen with its taped sketch, and the handwritten note (its arrow is set with **Points at**).
- **Sketch to final** (after The problem) puts the pencil sketch beside the first screenshot.
  Change its two handwritten labels under "Sketch to final".
- **Results:** **Label on each ticket** replaces "RESULT" (Slipcard's presets say "BUILT IN", since
  27 currencies and 5 themes are features, not outcomes).

**Your work is kept.** Everything on the page (project, template, size, words, screenshots and their
crops) saves itself in this browser as you go, so it's still there when you come back, even after
closing the tab. **Start over** (top left, next to Lock) clears it. It's this browser only: another
phone or computer starts fresh, and a private window doesn't remember.

Tick **Show safe area** to see the margins that apps cover with their own buttons. The guide never
goes into the file.

## Templates

| Template | What it's for | What it shows |
| --- | --- | --- |
| **Now building** | Work in progress | The screen half pencil sketch ("sketch v0.1"), half real, torn across. A handwritten note points at the seam. Slide **Sketch** sets how much is still sketch. Stamp: IN PROGRESS. |
| **Shipped** | A launch | Big device, product name, the problem it solves in one line, stamp, and the store badges once you add store links (otherwise the live address). The **Label** (kicker) and stamp follow the project's real status: Coming soon, Public beta, Live, Built or Shipped. |
| **Feature spotlight** | One feature, up close | One screen, cropped close (no frame by default), with up to 3 handwritten notes. Each note has **Points at ↔ / ↕** sliders: the spot on the screenshot its arrow circles. |
| **Before / after** | Progress | Two screens, labelled by hand, with an arrow between them. With one screenshot, "before" is the pencil sketch it started as. With two, the first is before. |
| **Behind the build** | How it works | A notebook page with numbered steps (one per line) or a code snippet, and the screenshot pinned beside it as a taped print with its caption. |
| **Client project** | Work for a client | What was built, proof lines and a result on the "Admit one" ticket stub. Stamp: CLIENT WORK. **The client is only named when the permission box is ticked.** Until then the post says "Client work" and the browser's address bar is left empty. |
| **Sketch + final** | A field-notes post | "Field Notes · Entry 03" (the **Entry number** under Project), the name in the highlighter, a one-line **Subhead**, one big screen with its taped "sketch v0.1" page rotated behind it, and one red handwritten note with an arrow (set where it points with **Points at ↔ / ↕**; **Note side** puts it left or right). A slim signature footer, about a tenth of the height. Works in every size and colour. |
| **Showcase** | The signature poster | What it is as a section eyebrow (**Category**, from the project), the product's name in big type marked with the site's yellow highlighter (wrap words in `*stars*` to mark only those), up to three real screens as big as the page allows (the first one in the middle and in front, the other two lower and tucked behind it, all of them ending above the cover), one handwritten note, and along the bottom the notebook's navy cover: gold stitching, **BIG NIFS** pressed into the cloth, the **Line on the cover** in gold capitals, then the signature and **Hire me →**. An optional **Subhead** sits under the name. The note stays on one line above the left screen when it fits. **BIG NIFS pressed into the cover** can be turned off. |
| **Showcase · 6 screens** | One app, many screens, clearly | A clean design board: up to six **whole** screens (nothing cropped, nothing laid over them) in an even grid on a plain ground, in the order you list them. It tries every column count and keeps the one where the screens come out biggest (six on a 4:5 post: 3 across, 2 down). Frameless by default: each screen gets a clean status bar and rounded corners. One row underneath carries the **Category**, the name in the highlighter, the badge, your handle and **Hire me →**. Web projects use browser frames. |
| **Carousel** | The whole project, told without opening the site | Cover (big screen, name, one-liner, status) → the problem (lead line and up to two pain points) → how it works (what it does and up to four steps) → **one slide per screen**, the phone as tall as the page with a big caption and one line on what that screen does → what it does (up to four features) → who built it (role, team, the stack as chips) → results on ticket stubs → call to action with the link. Usually 8–11 slides. |

Every post carries the same signature in the same place, bottom left: the brush-stroke **Big NIFS! 𓃵**
mark, then the handle and/or the address (choose under Signature):

- **Handle for:** Instagram shows **@_big_nifs_**, X shows **@big_nifs**.
- **Address:** the site (bignifs.vercel.app) or the **Project link**, e.g.
  bignifs.vercel.app/work/slipcard.
- **Hire me →** at the bottom right is off by default; tick it to show it.

## Sizes

Each size has its own layout (not one design scaled): landscape puts the words beside the picture,
the taller sizes put them above it. Type is scaled so every size reads the same at phone-feed width
(about 375 px). Titles shrink to fit their lines and never run off the canvas; longer text blocks
scale down rather than overflow.

| Size | For | Kept clear (top / right / bottom / left) |
| --- | --- | --- |
| 1600 × 900 | X, LinkedIn | 70 / 88 / 60 / 104 |
| 1080 × 1080 | Square feed posts | 72 / 72 / 56 / 92 |
| 1080 × 1350 | Instagram portrait | 84 / 80 / 64 / 96 (Instagram's grid crops the sides to 3:4) |
| 1080 × 1920 | Stories, WhatsApp Status | 250 / 80 / 300 / 96 (the progress bar, name and reply box cover these) |

## Export

- **PNG** at 2× (a 1080 × 1080 post saves as 2160 × 2160). This is the sharpest option. The paper
  grain and cloth texture make PNGs 5–14 MB.
- **JPG** at the same 2× size, usually under 2.5 MB. Use it for X and LinkedIn, which take images up
  to 5 MB.
- Files are named `{product}-{template}-{size}`, e.g. `payproof-shipped-1600x900.png`. Carousel
  slides are numbered: `utme-prepgrid-carousel-01-1080x1350.png`, in
  `utme-prepgrid-carousel-1080x1350.zip`.
- Before drawing, the export waits for every font (Fraunces, Quicksand, Caveat and the 𓃵 glyph)
  and every image, then draws a full-size copy of the canvas. The file matches the preview.
- **On a phone or tablet** the button says **Save to phone**. A plain download would land in Files
  (iPhone) or Downloads (Android), not the gallery, so the finished images open in a sheet instead:
  **Save to Photos** opens the share menu (choose "Save Image" / "Save 6 Images" on iPhone, or
  Photos / Gallery on Android; a carousel goes in one go, in order). Pressing and holding a picture
  there also saves it. "Download as a file instead" is still at the bottom. PNG slides are large
  (up to about 11 MB each); pick **JPG** if your phone is slow to save them.
- **Warnings:** a red box above the preview lists any field over its limit and any text that
  won't show whole (cut off, or too long to fit even at its smallest size). Exporting with a
  warning asks first; Cancel stops the export.

## Presets

- **From the portfolio:** every published project, the same list the live site shows: the ones
  in the admin (including any you add there), or `src/data/portfolio.ts` if the database can't be
  reached. Each has its name, live address (or its case study page when there's no live site),
  screen colour, device, screenshots, and the sample words per template from its case study. Add
  or edit a project in the admin and the studio follows on the next load.
  `STUDIO_EXTRAS` in `src/components/studio/presets.ts` only chooses which facts lead (e.g. the
  UTME PrepGrid spotlight points at the timer, calculator and read-aloud buttons, as its gallery
  caption says; Slipcard's "how it works" steps come from its portfolio brief). `SHOT_TEXT` in
  the same file holds extra captions and the "what this screen does" lines for a project's
  screenshots (Slipcard's, from its brief). `ENTRY` holds the Field Notes entry numbers
  (PrepGrid 01, INSIDE! 02, Slipcard 03, PayProof 04) and `SUBHEAD` the one-line subheads.
- **Saved in this browser:** **Save as preset** stores the product name, URL, entry number, screen
  colour, store links and frame in this browser's localStorage. There's no database. Screenshots aren't saved;
  drop them in again.

## Where everything comes from

Nothing is redrawn for the studio. It reuses the site's parts:

| Piece | Source |
| --- | --- |
| Colours | `tailwind.config.ts` (the CSS variables in `globals.css` now read from it too) |
| Fonts | Fraunces, Quicksand and Caveat from `src/app/layout.tsx`; the 𓃵 glyph from `public/fonts/glyph.woff2` |
| Ruled paper, margin line, highlighter, washi tape | `globals.css` (`.ruled-page`, `.highlight-mark`, `.tape`, `--rule`, `--margin`) |
| Navy cover | The notebook-cover intro's cloth and gold stitching (`.intro-front`) |
| Kraft card and mat | `paper.kraft` and the graph grid |
| Torn edge | `src/lib/torn.ts` (shared with the "margin notes" board) |
| Rubber stamp | `src/components/ui/RubberStamp.tsx` (shared with Services) |
| Handwritten arrows | `ARROWS` in `src/components/ui/Annotation.tsx` |
| Pencil ticks | `src/components/ui/HandCheck.tsx` |
| Phone and browser frames | `src/components/mockups/Frames.tsx` |
| Sketch v0.1 wireframes | `PhoneWireframe` / `BrowserWireframe` and `SketchCard` (shared with the project spreads) |
| Ticket stub | The "Admit one" ticket from the margin-notes board |
| Page markers "p. 01" | The section dividers' page numbers |
| Logo | `src/components/ui/Logo.tsx` (gold version on navy) |

Colour roles: navy is the main colour, yellow is the highlighter and accents, and crimson is only for
handwritten notes and the stamp. On the navy cover, notes turn gold so they stay readable.

## Code map

```
src/app/studio/            page (gate or studio), layout (noindex), auth + server actions
src/components/studio/
  Studio.tsx               the controls, preview and export buttons
  model.ts                 sizes, safe areas, templates, the Post type, limits
  presets.ts               built-in presets from portfolio.ts, saved presets, empty post
  kit.tsx                  the brand pieces, sized for a fixed canvas
  geometry.ts              frame and screen maths, so arrows land on the right pixel
  export.ts, zip.ts        PNG/JPG drawing (modern-screenshot), fonts/images ready, ZIP writer
  draft.ts                 keeps the post you're working on (screenshots too) in IndexedDB
  templates/               one component per template, plus the shared Shell and Head
```

**Adding a template:** add its id to `TEMPLATES` in `model.ts`, write a component in `templates/`
using `Shell` + `Head` + kit pieces, add it to `templates/index.tsx`, and give it sample words in
`contentFor` (`presets.ts`).

## Samples

One of every template at every size, made with real projects (in `docs/studio/`):

![Now building](studio/now-building.jpg)
![Shipped](studio/shipped.jpg)
![Feature spotlight](studio/spotlight.jpg)
![Before / after](studio/before-after.jpg)
![Behind the build](studio/behind.jpg)
![Client project](studio/client.jpg)
![Showcase](studio/showcase.jpg)
![Showcase · 6 screens](studio/showcase-6.jpg)
![Carousel 1080×1350](studio/carousel-1080x1350.jpg)
![Carousel 1080×1920](studio/carousel-1080x1920.jpg)
![Carousel 1080×1080](studio/carousel-1080x1080.jpg)
![Carousel 1600×900](studio/carousel-1600x900.jpg)
