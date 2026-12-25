# Christmas giveaway

A small gift button sits in the bottom-right corner of the site. Tapping it opens a window with a
wrapped present. One tap unwraps it, and inside are three gifts, in the same place:

1. **A Christmas card with a name on it**: type "To" and "From", see the card, then send or save it.
2. **A 2027 calendar and a Christmas wallpaper**: phone wallpapers (the calendar on a white notebook page with big dates; the Christmas one with a decorated tree; tap either to see it big), plus a printable A4 calendar (PDF).
3. **Win a free app or website for your business**: name, email and "What would you like me to build?".
   After entering, people get an "Admit one" ticket (#XMAS-001, #XMAS-002, …) to save or share.

**"Send all 3 gifts"** shares the card with a link like `/?giveaway=1&to=Mummy&from=Nifemi`. That link opens
the gift for them, still wrapped (the window says "Nifemi sent you a gift"), with their card already made inside.

The `/gift` page has the same three gifts after unwrapping. Passing it on says
"I left you a Christmas gift on Big NIFS’s portfolio 🎁".

Entries close **Saturday, December 26, 2026 at 11:59 PM** (Lagos time). After that the form is replaced
by a "closed" message; the gift link keeps working. **3 winners** are picked on **Sunday, December 27**.

## Seeing who entered

Go to `/admin/holiday`, type your giveaway key once (the device remembers it), and you'll see
everyone who entered and a **Download CSV** button for picking the winners.

## Where the entries are saved

In the **oau-app** Supabase project (the "OAU" organization), in a separate `holiday` section that the
app never uses. Visitors can only add entries through the giveaway's own functions; nobody can read
them without your giveaway key. One entry per email.

## Changing the words

All the giveaway text is in `src/holiday/config.ts` (dates, "How it works") and
`src/holiday/HolidayModal.tsx` (the window).

## Turning it off

Set `NEXT_PUBLIC_HOLIDAY_DROP_ENABLED=false` on Vercel and redeploy (or set `DEFAULT_ON = false` in
`src/holiday/config.ts`). The button disappears; nothing else changes.

## Removing it completely

Delete `src/holiday/`, `src/app/api/holiday/`, `src/app/admin/holiday/`, this file, and the lines marked
"Holiday Drop" in `src/app/(site)/layout.tsx` and `src/components/admin/AdminShell.tsx`. Once you've
saved the CSV, run the `drop` statements at the bottom of `supabase/updates/2026-12-holiday-drop.sql`
in oau-app.

## Files

| What | Where |
| --- | --- |
| Words, dates, on/off switch | `src/holiday/config.ts` |
| Corner button and snow | `src/holiday/HolidayDrop.tsx`, `src/holiday/Snowfall.tsx` |
| The window and the present | `src/holiday/HolidayModal.tsx` |
| The three gifts (window and /gift) | `src/holiday/Gifts.tsx` |
| The entry form | `src/holiday/Giveaway.tsx` |
| The personal card | `PersonalCard` in `src/components/christmas/XmasCard.tsx` |
| The 2027 calendar | `src/components/christmas/Calendar2027.tsx`, drawn into `public/gift/big-nifs-2027-calendar*.{jpg,pdf}` |
| The ticket, save and share | `src/holiday/Ticket.tsx` |
| Saving entries | `src/app/api/holiday/route.ts`, `supabase/updates/2026-12-holiday-drop.sql` |
| Entries list | `src/holiday/HolidayAdmin.tsx`, `src/app/admin/holiday/page.tsx` |

To redraw a wallpaper after changing `Calendar2027.tsx` or the `wallpaper` size in `XmasCard.tsx`: render it on a temporary page at 1170×2532, screenshot it with Playwright into `public/gift/`, then delete the page.

**Spam trap:** the entry form has a hidden field named `hd_extra` (off-screen, skipped by screen readers
and Tab, never autofilled). Bots fill it in; the server then answers as if it worked and saves nothing.

## Sound on /gift

- Tapping the gift plays `public/gift/christmas-sound.mp3` once (35 s): the lid pop and a sparkle, then the Jingle Bells chorus (tune from 1857, public domain; every sound was generated for this page, no samples). Browsers only allow sound after a tap, so nothing plays before it.
- The round button in the top-right corner stops it or plays it again (from the music, skipping the pop). Turning it off is remembered (`hd-sound` in localStorage), so the next visit stays quiet.
- The music pauses when the visitor leaves the page (for example to send the card on WhatsApp).

## Tracking people (anonymous)

- Each browser gets a random id (`hd-vid` in localStorage, no name or email) and the place it first came from (`hd-src`): a `?via=` tag on the link, a friend's gift (`?from=`/`?to=`), a shared gift or ticket link, or the site that sent it (X, Instagram, Google…). WhatsApp doesn't say it sent someone, so tag WhatsApp links: `/gift?via=wa-group`, `?via=wa-channel`, `?via=wa-status`.
- Steps recorded: came to the gift (`gift_page_viewed` or `holiday_modal_opened`), opened it (`gift_opened`), made a card (`card_made`; sent when `how` starts with `send`), saved a wallpaper or the PDF, entered the giveaway (`ticket_minted`, recorded by the server with the ticket number, so the entry's name shows next to that person).
- `/admin/holiday` shows the step counts, how far people got, where they came from, a by-day table, and a People list with filters and a CSV. It refreshes every minute.
- Events before this was added have no visitor id; they show as totals in "Before people were tracked".
