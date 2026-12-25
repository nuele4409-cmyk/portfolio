# My 2026, wrapped (/wrapped)

A story people tap through (like a status), then the people: cards for the ones who carried you, and a wall for everyone else.

- **Fill it in:** `src/wrapped/content.ts`. Empty spots show a faded "goes here" note, so nothing is made up.
  - `people`: the ones who carried you. Each gets their own screen in the story (after "And none of this happened alone…") with `helped` (how they helped you), `did` (what they did) and `note` (your note to them), plus a "Save your card" button. They are also on the people page so anyone who skipped the story can find them. `aka` = other names they might search (nicknames, full names).
  - Long words are fine: the screen scrolls, and the note fits on the saved card.
  - `wall`: everyone else. Each name can be tapped for a small card.
  - `preview: true` keeps it out of search engines and shows the red "Preview" strip. Set it to `false` when it goes live.
- **Search** forgives part of a name, small spelling slips, any order, capitals and accents (`src/wrapped/search.ts`).
- **Save my card** makes a 1080 × 1920 picture for status (share sheet on phones, download on computers).
- **Sound:** `public/wrapped/music.mp3` (an original piece made for this page, about 2 minutes, loops) starts on "Tap to start"; short sounds for taps, opening a card and saving. The sound button turns it off, and that is remembered.
- Visits count in the portfolio's visitors (/admin) like other pages.
