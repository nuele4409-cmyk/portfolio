# My 2026, wrapped (/wrapped)

A story people tap through (like a status), then the people: cards for the ones who carried you, and a wall for everyone else.

- **Fill it in:** `src/wrapped/content.ts`. Empty spots show a faded "goes here" note, so nothing is made up.
  - `people`: the ones who carried you. Each gets their own screen in the story (after "I didn't get through this year alone…") with `showedUp` (how they showed up for you, in your words) and `note` (what you want them to know, shown as a taped note and on their card), plus a "Save your card" button. They also come first in the list of names, with a gold star.
  - `wall`: everyone else who showed up. They come after the starred names, in the same list. Every name can be tapped for a card.
  - Long words are fine: the screen scrolls, and the note fits on the saved card.
  - `preview: true` keeps it out of search engines and shows the red "Preview" strip. Set it to `false` when it goes live.
- **Look:** each story screen has its own paper colour and Christmas / New Year touches (fairy lights, snow, holly, confetti, fireworks on the 2027 screen) in `src/wrapped/Decor.tsx`. Each screen ends with a small "Up next: …" to keep people tapping. Motion stops for anyone who has reduced motion turned on.
- **Search** forgives part of a name, small spelling slips, any order, capitals and accents (`src/wrapped/search.ts`).
- **Save my card** makes a 1080 × 1920 picture for status (share sheet on phones, download on computers).
- **Sound:** `public/wrapped/music.mp3` ("Still": an original, solemn ambient piece made for this page: slow held chords, single soft piano notes, a long dark reverb, kept quiet. About 2 minutes, loops, fades in slowly) starts on "Tap to start"; short sounds for taps, opening a card and saving. The sound button turns it off, and that is remembered.
- Visits count in the portfolio's visitors (/admin) like other pages.
