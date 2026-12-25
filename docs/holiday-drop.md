# Holiday Drop v12.25

A Christmas giveaway that sits on top of the site: the ribboned gift in the bottom-right corner opens a
modal with a free **Craft Pack** (no email) and **3 Golden Tickets** (an entry form that mints a
collectible ticket). Entries close **Tue 5 Jan 2027, 11:59 PM WAT**; the live draw is **Fri 8 Jan 2027**.

## Where the entries are saved

In the **oau-app** Supabase project (the "OAU" organization), in a separate `holiday` section that the
app never uses. It's already set up. Visitors can only add entries through the giveaway's own functions;
nobody can read them without your **giveaway key**.

## Turning it off / removing it

- **Off:** set `NEXT_PUBLIC_HOLIDAY_DROP_ENABLED=false` on Vercel and redeploy (or set `DEFAULT_ON = false`
  in `src/holiday/config.ts`). The gift, snowflakes, snow and API all disappear.
- **Remove:** delete `src/holiday/`, `src/app/api/holiday/`, `src/app/admin/holiday/`, `public/holiday/`,
  and every line marked `// Holiday Drop` (site layout, Hero, Footer, case study page, admin nav).
  The SQL file ends with the `drop` statements (run them in oau-app) once you've saved the CSV.

## The draw

`/admin/holiday` asks for your giveaway key once, then lists every entry and has **Download CSV** (serial, name, email, app, idea, track,
snowflakes, wildcard, time). Counts of opens, Craft Pack downloads and shares are on the same page.

- **Gold, The Builder's Pick:** shortlist for clarity and feasibility, then draw at random.
- **Silver, The Wildcard:** draw from rows where `has_wildcard_boost` is true (found all 3 snowflakes).
- **Emerald, The Community Pick:** pick from ticket posts that tag @_big_nifs_ on X / LinkedIn.

## Where things are

| What | Where |
| --- | --- |
| Dates, editions, fine print, Craft Pack list | `src/holiday/config.ts` |
| Gift button, Holiday Mode, twinkle | `src/holiday/HolidayDrop.tsx` |
| Modal, tabs, form, fine print | `src/holiday/HolidayModal.tsx` |
| Ticket card + PNG / share | `src/holiday/Ticket.tsx` |
| Hidden snowflakes | `src/holiday/HiddenFlake.tsx` (hero caption, case study status chip, footer "Built in Ile-Ife") |
| Copyable snippet | `src/holiday/snippet.ts` |
| API (validation, honeypot, rate limit) | `src/app/api/holiday/route.ts` |
| Craft Pack zip | `public/holiday/big-nifs-craft-pack.zip` |

Serial numbers are handed out inside the database under a lock, so two entries at the same moment
never share one. One ticket per email: entering again with the same email and name shows the same ticket.
