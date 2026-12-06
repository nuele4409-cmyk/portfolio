# Portfolio tour video

A motion walkthrough of <https://bignifs.vercel.app> for posting on X, built with
[Remotion](https://www.remotion.dev) from real captures of the live site. It lives in its own
folder with its own `package.json`: the site's build, lint and type-check ignore it (`tsconfig.json`
and `eslint.config.mjs` exclude `video/`, and `.vercelignore` keeps it out of deploys).

## Output

| File | What |
| --- | --- |
| `out/portfolio-tour-16x9.mp4` | main cut: 1920×1080, 30 fps, H.264 yuv420p, AAC 48 kHz stereo, about 108 s |
| `out/portfolio-tour-9x16.mp4` | vertical cut: 1080×1920, built from the mobile site (optional) |
| `out/cover.png` | cover image for the X post (the hook frame) |
| `out/stills/` | check frames: hook, work flip, margin-notes board, stamp slam, end card |

## Commands

```bash
cd video
npm install
npm run capture          # Playwright → public/captures/ (+ manifest.json)
npm run sfx              # regenerate the sound effects
npm run preview          # Remotion Studio
npm run stills           # the five check frames → out/stills/
npm run render           # 16:9 MP4 + cover.png
npm run render:vertical  # 9:16 MP4
npm run music            # regenerate the original background track → public/audio/music.mp3
npm run remix            # swap a new soundtrack into the rendered MP4s (about a minute, no video re-render)
```

`npm run capture` options: `SITE=https://…` to capture another deploy, `ONLY=desktop|mobile` to redo one
viewport, `CLIPS=only` to re-record just the two scroll clips.

## How it fits together

- **`capture/capture.mjs`** opens the live site at 1440×900 and 375×812 (deviceScaleFactor 2), waits for
  fonts, images and the reveal animations, then saves:
  - flat JPEG (q92) "plates" and full pages;
  - transparent PNG cut-outs of the pieces that move on their own: the polaroid, the headline, the flip
    mockups (real screen and "sketch v0.1"), the margin-notes keepsakes, the pricing cards with the stamp
    and price lifted off, the five testimonial cards, and the House rules card with its ticks removed;
  - their positions and the live wording in `public/captures/manifest.json`.

  The scenes animate those pieces back into place, so everything on screen is the site's own artwork
  and text. Email addresses are hidden before every shot, and the capture runs don't count as visits in
  the site's analytics (`/api/t` is blocked).
- **`src/`** holds the Remotion composition. `Tour.tsx` lists the 13 scenes, `timeline.json` their
  lengths, and `scenes/*.tsx` builds each one. Both cuts use the same scene components with a `format`
  prop: 16:9 shows the desktop site in a browser window, 9:16 shows the mobile site in a phone.
- **Audio:** sound effects are cued per scene. `public/audio/music.mp3` is an original lo-fi track
  (90 BPM, C major) synthesised by `scripts/make-music.mjs`: no samples, so no copyright claims on X.
  Drop your own `music.mp3` over it (and optionally `public/audio/voiceover.mp3`), then `npm run remix`. If music is there it fades in over 1 s, dips under busy
  sound-effect moments and fades out over the end card. If a voiceover is there it plays from the start
  and the music sits lower under it. `scripts/render.mjs` then normalises the mix to −14 LUFS with true
  peaks under −1 dBTP (two-pass loudnorm).
- **Fonts:** Fraunces, Quicksand and Caveat are copied from the site's build, and `glyph.woff2` (𓃵) from
  `public/fonts`.

## Sound effects

All synthesised by `scripts/make-sfx.mjs`, with no recordings or third-party samples. The source of each
is listed in `public/audio/sfx/SOURCES.md`.
