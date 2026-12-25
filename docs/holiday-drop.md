# Christmas giveaway

A small gift button sits in the bottom-right corner of the site. Tapping it opens one window:

1. **Your free gift**: "Open it" goes to `/gift`, where people unwrap a Christmas wallpaper.
2. **Win a free app for your business**: name, email and "What would you like me to build?".
   After entering, people get a gold ticket (#XMAS-001, #XMAS-002, …) they can save or share.

Entries close **Tuesday, January 5, 2027 at 11:59 PM** (Lagos time). After that the form is replaced
by a "closed" message; the gift link keeps working. **3 winners** are picked on **Friday, January 8**.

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
| The window and the form | `src/holiday/HolidayModal.tsx` |
| The ticket, save and share | `src/holiday/Ticket.tsx` |
| Saving entries | `src/app/api/holiday/route.ts`, `supabase/updates/2026-12-holiday-drop.sql` |
| Entries list | `src/holiday/HolidayAdmin.tsx`, `src/app/admin/holiday/page.tsx` |
