/**
 * Captures the live portfolio for the video: section "plates" (JPEG), cut-out "layers" (transparent PNG)
 * with their positions, full pages, the flip mockups (front + "sketch v0.1" back), the five testimonial
 * cards, and two real-scroll clips. Everything lands in video/public/captures/ plus a manifest.json that
 * the Remotion scenes read (positions, live text).
 *
 *   npm run capture            (SITE=https://... to point it somewhere else)
 *
 * Cut-outs that sit on top of other artwork (devices, cards, stamps, polaroid, board pieces) are PNG with
 * transparency so they can move independently; every flat screenshot (plates, full pages) is JPEG q92.
 */
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readdirSync, rmSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const SITE = (process.env.SITE || "https://bignifs.vercel.app").replace(/\/$/, "");
const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT = join(ROOT, "public", "captures");
const TMP = join(ROOT, ".capture-tmp");
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
  mobile: { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const ONLY = process.env.ONLY; // e.g. ONLY=desktop

const manifest = { site: SITE, capturedAt: new Date().toISOString(), desktop: {}, mobile: {}, missing: [] };
// ONLY=desktop|mobile re-captures one viewport and keeps the other's entries; CLIPS=only re-records just the scroll clips
if ((process.env.ONLY || process.env.CLIPS === "only") && existsSync(join(OUT, "manifest.json"))) {
  const prev = JSON.parse(readFileSync(join(OUT, "manifest.json"), "utf8"));
  for (const k of ["desktop", "mobile"]) if (k !== process.env.ONLY || process.env.CLIPS === "only") manifest[k] = prev[k] || {};
}
const log = (...a) => console.log("·", ...a);
const miss = (what) => {
  manifest.missing.push(what);
  console.warn("! missing:", what);
};

/* ───────────────────────── page helpers ───────────────────────── */

async function newContext(browser, kind, extra = {}) {
  const ctx = await browser.newContext({ ...VIEWPORTS[kind], reducedMotion: "reduce", ...extra });
  // don't count the capture runs as visitors in the site's own analytics
  await ctx.route("**/api/t**", (r) => r.fulfill({ status: 204, body: "" }));
  await ctx.addInitScript(() => {
    try {
      sessionStorage.setItem("je-intro-seen", "1");
    } catch {}
  });
  return ctx;
}

async function open(page, path) {
  await page.goto(SITE + path, { waitUntil: "networkidle", timeout: 90000 });
  // the notebook cover intro: wait until it has opened
  await page.waitForFunction(() => document.documentElement.classList.contains("intro-done") || document.documentElement.classList.contains("intro-skip"), null, { timeout: 15000 }).catch(() => {});
  await settle(page);
}

/** scroll the whole page once so every lazy image, reveal and in-view animation has fired, then wait for fonts + images */
async function settle(page) {
  await page.evaluate(async () => {
    const step = Math.max(300, innerHeight * 0.6);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((img) => (img.complete ? null : new Promise((r) => ((img.onload = r), (img.onerror = r), setTimeout(r, 8000))))),
    );
  });
  await page.waitForTimeout(800);
}

/** scroll an element into view and let its reveal animations finish (~1.5s) */
async function into(page, handle) {
  await handle.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(1500);
}

const CAP_STYLE = `
  html.cap-iso, html.cap-iso body { background: transparent !important; }
  html.cap-iso body::before, html.cap-iso body::after { display: none !important; }
  html.cap-iso * { visibility: hidden !important; }
  html.cap-iso [data-cap], html.cap-iso [data-cap] * { visibility: visible !important; }
  html.cap-iso [data-cap] [data-hide], html.cap-iso [data-cap] [data-hide] *, html [data-hide], html [data-hide] * { visibility: hidden !important; }
  html.cap-nofixed [data-fixed] { visibility: hidden !important; }
`;

/** keep personal email addresses out of every capture: hide the element that shows one */
const maskEmail = (page) =>
  page.evaluate(() => {
    const re = /[\w.+-]+@[\w-]+\.[\w.]+/;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const hits = [];
    while (walker.nextNode()) if (re.test(walker.currentNode.nodeValue || "")) hits.push(walker.currentNode);
    for (const t of hits) {
      const el = t.parentElement?.closest("button, a") || t.parentElement;
      el?.style.setProperty("visibility", "hidden", "important");
    }
    return hits.length;
  });

async function prepare(page) {
  await page.addStyleTag({ content: CAP_STYLE });
  await maskEmail(page);
  // fixed / sticky bars (navbar, toasts) are hidden on plates so they don't cover the section
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("body *")) {
      const p = getComputedStyle(el).position;
      if (p === "fixed" || p === "sticky") el.setAttribute("data-fixed", "");
    }
  });
}

/** document-space rect of an element (CSS px) */
const rectOf = (handle) =>
  handle.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
  });

const rel = (r, o) => ({ x: +(r.x - o.x).toFixed(1), y: +(r.y - o.y).toFixed(1), w: +r.w.toFixed(1), h: +r.h.toFixed(1) });

/**
 * Screenshot a document-space clip. `iso`: only [data-cap] elements are painted, on a transparent
 * background (PNG). Otherwise a flat JPEG of the page.
 */
async function shoot(page, file, clip, { iso = false } = {}) {
  const docW = await page.evaluate(() => document.documentElement.scrollWidth);
  const c = {
    x: Math.max(0, Math.floor(clip.x)),
    y: Math.max(0, Math.floor(clip.y)),
  };
  c.width = Math.min(docW - c.x, Math.ceil(clip.w + (clip.x - c.x)));
  c.height = Math.ceil(clip.h + (clip.y - c.y));
  await page.evaluate((on) => document.documentElement.classList.toggle("cap-iso", on), iso);
  await page.evaluate(() => document.documentElement.classList.add("cap-nofixed"));
  await page.screenshot({
    path: join(OUT, file),
    clip: c,
    fullPage: true,
    omitBackground: iso,
    ...(iso ? { type: "png" } : { type: "jpeg", quality: 92 }),
    animations: "disabled",
    caret: "hide",
  });
  await page.evaluate(() => document.documentElement.classList.remove("cap-iso", "cap-nofixed"));
  log(file);
  return { file: `captures/${file}`, x: c.x, y: c.y, w: c.width, h: c.height };
}

/** cut-out of one element (plus padding for shadows/tape), with other bits optionally hidden inside it */
async function cutout(page, handle, file, { pad = 24, hide = [] } = {}) {
  await handle.evaluate((el) => el.setAttribute("data-cap", ""));
  const hidden = [];
  for (const h of hide) if (h) (await h.evaluate((el) => el.setAttribute("data-hide", ""))), hidden.push(h);
  const r = await rectOf(handle);
  const shot = await shoot(page, file, { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 }, { iso: true });
  await handle.evaluate((el) => el.removeAttribute("data-cap"));
  for (const h of hidden) await h.evaluate((el) => el.removeAttribute("data-hide"));
  return { ...shot, box: r };
}

/** flat JPEG of a region with some elements hidden (the "plate" the layers are animated back onto) */
async function plate(page, handle, file, { hide = [], pad = 0 } = {}) {
  for (const h of hide) if (h) await h.evaluate((el) => el.setAttribute("data-hide", ""));
  const r = await rectOf(handle);
  const shot = await shoot(page, file, { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 });
  for (const h of hide) if (h) await h.evaluate((el) => el.removeAttribute("data-hide"));
  return shot;
}

const text = (h) => h?.evaluate((el) => el.innerText.replace(/\s+/g, " ").trim());

/** neutralise the entrance / scroll / hover transforms on a flip-mockup layer so it captures flat */
async function flatten(handle) {
  await handle.evaluate((el) => {
    const chain = [el.parentElement, el, el.firstElementChild];
    for (const n of chain) if (n) n.style.setProperty("transform", "none", "important"), n.style.setProperty("opacity", "1", "important");
  });
}

/* ───────────────────────── home page ───────────────────────── */

async function captureHome(page, kind, M) {
  await open(page, "/");
  await prepare(page);
  const P = `${kind}-`;

  // full page + first screen
  const full = await page.evaluate(() => document.documentElement.scrollHeight);
  M.homeFull = await shoot(page, `${P}home-full.jpg`, { x: 0, y: 0, w: VIEWPORTS[kind].viewport.width, h: Math.min(full, 8000) });
  M.homeTop = await shoot(page, `${P}home-top.jpg`, { x: 0, y: 0, w: VIEWPORTS[kind].viewport.width, h: VIEWPORTS[kind].viewport.height });

  // logo
  const logo = page.locator("header a", { hasText: "Big NIFS" }).first();
  if (await logo.count()) M.logo = await cutout(page, await logo.elementHandle(), `${P}logo.png`, { pad: 10 });
  else miss(`${kind} logo`);

  // hero: plate without headline + polaroid, and those two as layers
  const hero = await page.$("section[aria-labelledby=hero-title]");
  if (hero) {
    await into(page, hero);
    const h1 = await hero.$("h1");
    const polaroid = await hero.$("figure");
    const polaroidWrap = polaroid && (await polaroid.evaluateHandle((f) => f.parentElement)).asElement();
    const proofRow = await hero.$("ul[aria-label='At a glance']");
    const primary = await hero.$("a:has-text('View my work')");
    const box = await rectOf(hero);
    M.hero = {
      plate: await plate(page, hero, `${P}hero-plate.jpg`, { hide: [h1, polaroidWrap] }),
      full: await plate(page, hero, `${P}hero.jpg`),
      headline: await cutout(page, h1, `${P}hero-headline.png`, { pad: 16 }),
      polaroid: polaroidWrap ? await cutout(page, polaroidWrap, `${P}hero-polaroid.png`, { pad: 40 }) : null,
      proof: proofRow ? rel(await rectOf(proofRow), box) : null,
      primary: primary ? rel(await rectOf(primary), box) : null,
      text: {
        headline: await text(h1),
        proof: proofRow ? await proofRow.$$eval("li", (lis) => lis.map((l) => l.innerText.replace(/^·\s*/, "").trim())) : [],
      },
    };
    for (const k of ["headline", "polaroid"]) if (M.hero[k]) M.hero[k].at = rel(M.hero[k], box);
  } else miss(`${kind} hero`);

  // brands marquee: one copy of the wordmark row as a strip
  const clients = await page.$("section[aria-label=Clients]");
  if (clients) {
    await into(page, clients);
    const rows = await clients.$$("ul");
    M.brands = {
      title: await text(await clients.$("p")),
      row: await cutout(page, rows[0], `${P}brands-row.png`, { pad: 8 }),
      names: await rows[0].$$eval("li", (lis) => lis.map((l) => l.innerText.trim())),
    };
  } else miss(`${kind} brands`);

  // selected work: info column, real screen (front) and pencil sketch (back), per project
  M.work = [];
  const articles = await page.$$("#work article");
  for (const art of articles) {
    await into(page, art);
    const slug = (await art.$eval("h3", (h) => h.id)).replace(/^p-/, "");
    const grid = await art.$(":scope > div > div");
    const cols = await grid.$$(":scope > div");
    const info = cols[0];
    const stageCol = cols[1];
    const front = await art.$(".stage-front");
    const back = await art.$(".stage-back");
    const annotation = await stageCol.$(":scope > div[aria-hidden], :scope > [aria-hidden='true']");
    if (front) await flatten(front);
    if (back) await flatten(back);
    await page.waitForTimeout(300);
    const sheet = await art.$(":scope > div");
    // the info column painted on its own piece of the kraft sheet
    await sheet.evaluate((el) => el.setAttribute("data-cap", ""));
    await stageCol.evaluate((el) => el.setAttribute("data-hide", ""));
    const ir = await rectOf(info);
    const infoShot = await shoot(page, `${P}work-${slug}-info.png`, { x: ir.x, y: ir.y, w: ir.w, h: ir.h }, { iso: true });
    await sheet.evaluate((el) => el.removeAttribute("data-cap"));
    await stageCol.evaluate((el) => el.removeAttribute("data-hide"));
    const btn = await info.$("a:has-text('View case study')");
    const chip = await info.$("h3 ~ p + *");
    const entry = {
      slug,
      title: await text(await art.$("h3")),
      category: await text(await info.$("h3 + p")),
      status: chip ? await text(chip) : "",
      summary: await text(await info.$("p.max-w-md")),
      metrics: await info.$$eval("ul[aria-label='Key results'] li", (l) => l.map((x) => x.innerText.trim())),
      annotation: annotation ? await text(annotation) : "",
      kind: (await art.$(".stage-phone")) ? "phone" : "browser",
      info: infoShot,
      button: btn ? rel(await rectOf(btn), ir) : null,
      chip: chip ? rel(await rectOf(chip), ir) : null,
      metricRects: await Promise.all((await info.$$("ul[aria-label='Key results'] li")).map(async (li) => rel(await rectOf(li), ir))),
      front: front ? await cutout(page, front, `${P}work-${slug}-front.png`, { pad: 30 }) : null,
      back: back ? await cutout(page, back, `${P}work-${slug}-back.png`, { pad: 30 }) : null,
    };
    if (!front) miss(`${kind} ${slug} front`);
    if (!back) miss(`${kind} ${slug} back`);
    M.work.push(entry);
  }
  if (!articles.length) miss(`${kind} work articles`);

  // a shorter strip of the home page around the first project, for the "View case study" click
  // (full pages taller than ~8000 CSS px are too tall to use as one image)
  const first = articles[0];
  if (first) {
    const fr = await rectOf(first);
    const y0 = Math.max(0, fr.y - (kind === "mobile" ? 200 : 260));
    const strip = await shoot(page, `${P}home-work-strip.jpg`, { x: 0, y: y0, w: VIEWPORTS[kind].viewport.width, h: Math.min(fr.h + 700, 4000) });
    const w0 = M.work[0];
    M.workStrip = { ...strip, button: w0.button ? { x: w0.info.x + w0.button.x, y: w0.info.y + w0.button.y - strip.y, w: w0.button.w, h: w0.button.h } : null };
  }

  // margin notes: the torn board, and each keepsake as its own piece
  const notes = await page.$("#margin-notes");
  if (notes) {
    await into(page, notes);
    const board = await notes.$(".container > div");
    const items = await notes.$$("ul > li");
    const bb = await rectOf(board);
    await board.evaluate((el) => el.setAttribute("data-cap", ""));
    for (const li of items) await li.evaluate((el) => el.setAttribute("data-hide", ""));
    const boardShot = await shoot(page, `${P}notes-board.png`, { x: bb.x - 40, y: bb.y - 20, w: bb.w + 80, h: bb.h + 80 }, { iso: true });
    for (const li of items) await li.evaluate((el) => el.removeAttribute("data-hide"));
    await board.evaluate((el) => el.removeAttribute("data-cap"));
    const pieces = [];
    const names = ["seal", "ticket", "card", "sticky"];
    for (let i = 0; i < items.length; i++) {
      const shot = await cutout(page, items[i], `${P}notes-${names[i] || i}.png`, { pad: 40 });
      pieces.push({ ...shot, at: rel(shot, boardShot), label: await text(items[i]) });
    }
    M.notes = { board: boardShot, pieces, headline: await text(await notes.$("h2")), sub: await text(await notes.$("header p:last-of-type")) };
  } else miss(`${kind} margin notes`);

  // services: header, the three cards (stamp + big price lifted off), "start here"
  const services = await page.$("#services");
  if (services) {
    await into(page, services);
    const header = await services.$("header");
    const cards = await services.$$("article");
    M.services = { header: header ? await cutout(page, header, `${P}services-header.png`, { pad: 12 }) : null, cards: [] };
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      await card.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await page.waitForTimeout(600);
      const stamp = await card.evaluateHandle((el) => el.querySelector(".sr-only")?.parentElement || null);
      const stampEl = stamp.asElement();
      const price = await card.$("span.text-gold");
      const cb = await rectOf(card);
      const style = price
        ? await price.evaluate((el) => {
            const s = getComputedStyle(el);
            return { fontSize: parseFloat(s.fontSize), color: s.color, fontWeight: s.fontWeight, text: el.innerText.trim() };
          })
        : null;
      const shot = await cutout(page, card, `${P}services-card-${i + 1}.png`, { pad: 36, hide: [price] });
      const entry = {
        ...shot,
        name: await text(await card.$("h3")),
        lines: await card.$$eval("p.mt-7 span", (s) => s.map((x) => x.innerText.trim())),
        price: price ? { ...rel(await rectOf(price), { x: shot.x, y: shot.y }), ...style } : null,
        // the "From ₦… for clients in Nigeria" line
        naira: await card.evaluate((el) => {
          const sp = el.querySelectorAll("p.mt-7 span")[2];
          const br = sp?.querySelector("br");
          if (!sp || !br) return null;
          const r = document.createRange();
          r.setStartBefore(sp.firstChild);
          r.setEndBefore(br);
          const b = r.getBoundingClientRect();
          return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, text: r.toString().trim() };
        }).then((n) => (n ? { ...rel(n, { x: shot.x, y: shot.y }), text: n.text } : null)),
      };
      if (stampEl) {
        const st = await cutout(page, stampEl, `${P}services-stamp.png`, { pad: 6 });
        entry.stamp = { ...st, at: rel(st, { x: shot.x, y: shot.y }), text: await text(await stampEl.$(".sr-only")) };
        // and the card without the stamp
        const bare = await cutout(page, card, `${P}services-card-${i + 1}-nostamp.png`, { pad: 36, hide: [price, stampEl] });
        entry.nostamp = bare;
      }
      M.services.cards.push(entry);
    }
  } else miss(`${kind} services`);

  // contact: plate without the "start here" note; its spot and the booking button
  const closing = await page.$("section[aria-labelledby=closing-title]");
  if (closing) {
    await into(page, closing);
    const note = await closing.evaluateHandle((s) => [...s.querySelectorAll("[aria-hidden]")].find((n) => n.innerText?.trim() === "start here" && n.getBoundingClientRect().width > 0) || null);
    const noteEl = note.asElement();
    const book = await closing.$("a:has-text('Book a free')");
    const box = await rectOf(closing);
    M.closing = {
      plate: await plate(page, closing, `${P}closing-plate.jpg`, { hide: [noteEl] }),
      full: await plate(page, closing, `${P}closing.jpg`),
      note: noteEl ? rel(await rectOf(noteEl), box) : null,
      noteImg: noteEl ? await cutout(page, noteEl, `${P}closing-note.png`, { pad: 10 }) : null,
      book: book ? rel(await rectOf(book), box) : null,
      headline: await text(await closing.$("h2")),
    };
    if (!book) miss(`${kind} booking button`);
  } else miss(`${kind} closing`);

  // testimonials: each card, clicking Next between shots
  const testimonials = await page.$("#testimonials");
  if (testimonials) {
    await into(page, testimonials);
    M.testimonials = [];
    const counter = await testimonials.$("[aria-live]");
    const total = counter ? +(await text(counter)).split("/")[1] : 5;
    for (let i = 0; i < total; i++) {
      await page.waitForTimeout(900);
      const fig = (await testimonials.$$("figure")).at(-1);
      const shot = await cutout(page, fig, `${P}testimonial-${i + 1}.png`, { pad: 30 });
      M.testimonials.push({
        ...shot,
        quote: await text(await fig.$("blockquote")),
        caption: await text(await fig.$("figcaption")),
      });
      const next = await testimonials.$("button:has-text('Next')");
      if (next) await next.click();
    }
  } else miss(`${kind} testimonials`);
}

/* ───────────────────────── other pages ───────────────────────── */

async function captureFull(page, kind, path, name, M) {
  await open(page, path);
  await prepare(page);
  const full = await page.evaluate(() => document.documentElement.scrollHeight);
  M[`${name}Full`] = await shoot(page, `${kind}-${name}-full.jpg`, { x: 0, y: 0, w: VIEWPORTS[kind].viewport.width, h: Math.min(full, 8000) });
  return M[`${name}Full`];
}

async function captureAbout(page, kind, M) {
  await captureFull(page, kind, "/about", "about", M);
  const sec = await page.$("section[aria-labelledby=principles-title]");
  if (!sec) return miss(`${kind} house rules`);
  await into(page, sec);
  const card = await sec.$(".shadow-lift");
  const header = await sec.$("header");
  const checks = await card.$$("ul li svg");
  const ticks = [];
  for (const svg of checks) ticks.push(await svg.evaluateHandle((s) => s.querySelectorAll("path")[1]));
  const shot = await cutout(page, card, `${kind}-rules-card.png`, { pad: 40, hide: ticks.map((t) => t.asElement()) });
  M.rules = {
    card: shot,
    header: await cutout(page, header, `${kind}-rules-header.png`, { pad: 12 }),
    checks: [],
    title: await text(await card.$("h3")),
    items: await card.$$eval("ul li", (lis) => lis.map((l) => l.innerText.split("\n")[0].trim())),
  };
  for (let i = 0; i < checks.length; i++) {
    M.rules.checks.push({ ...rel(await rectOf(checks[i]), { x: shot.x, y: shot.y }), d: await ticks[i].evaluate((p) => p.getAttribute("d")) });
  }
}

/* ───────────────────────── real-scroll clips ───────────────────────── */

async function record(browser, kind, name, run) {
  const vp = VIEWPORTS[kind].viewport;
  rmSync(TMP, { recursive: true, force: true });
  mkdirSync(TMP, { recursive: true });
  const ctx = await browser.newContext({ ...VIEWPORTS[kind], recordVideo: { dir: TMP, size: { width: vp.width, height: vp.height } } });
  await ctx.route("**/api/t**", (r) => r.fulfill({ status: 204, body: "" }));
  await ctx.addInitScript(() => {
    try {
      sessionStorage.setItem("je-intro-seen", "1");
    } catch {}
  });
  const t0 = Date.now();
  const page = await ctx.newPage();
  const start = await run(page, t0);
  await ctx.close();
  const webm = readdirSync(TMP).find((f) => f.endsWith(".webm"));
  if (!webm) return miss(`${kind} ${name} clip`);
  const out = join(OUT, `${kind}-${name}.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", String(start), "-i", join(TMP, webm), "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-pix_fmt", "yuv420p", "-r", "30", "-an", out]);
  rmSync(TMP, { recursive: true, force: true });
  const dur = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).toString().trim();
  log(`${kind}-${name}.mp4 (${dur.toFixed(1)}s)`);
  return { file: `captures/${kind}-${name}.mp4`, duration: dur, w: vp.width, h: vp.height };
}

/** eased scroll from the current position to y, over ms */
const smoothScroll = (page, y, ms) =>
  page.evaluate(
    ([to, dur]) =>
      new Promise((res) => {
        const from = scrollY;
        const t0 = performance.now();
        const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
        const tick = (now) => {
          const t = Math.min(1, (now - t0) / dur);
          window.scrollTo(0, from + (to - from) * ease(t));
          // Lenis (desktop smooth scroll) keeps its own target: keep it in step
          window.lenis?.scrollTo?.(from + (to - from) * ease(t), { immediate: true });
          t < 1 ? requestAnimationFrame(tick) : res();
        };
        requestAnimationFrame(tick);
      }),
    [y, ms],
  );

/* ───────────────────────── run ───────────────────────── */

const browser = await chromium.launch();
for (const kind of Object.keys(VIEWPORTS)) {
  if ((ONLY && ONLY !== kind) || process.env.CLIPS === "only") continue;
  const M = manifest[kind];
  const ctx = await newContext(browser, kind);
  const page = await ctx.newPage();
  await captureHome(page, kind, M);
  await captureFull(page, kind, "/work", "work", M);
  await captureFull(page, kind, "/work/payproof", "payproof", M);
  await captureAbout(page, kind, M);
  await ctx.close();
}

// real scrolls (full motion, not reduced)
if (!ONLY || ONLY === "desktop")
  manifest.desktop.scrollClip = await record(browser, "desktop", "scroll-hero-to-work", async (page, t0) => {
    await page.goto(SITE + "/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.classList.contains("intro-done"), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(2200);
    await maskEmail(page);
    const start = (Date.now() - t0) / 1000;
    const workY = await page.evaluate(() => document.querySelector("#work").getBoundingClientRect().top + scrollY - 40);
    await page.waitForTimeout(600);
    await smoothScroll(page, workY, 4200);
    await page.waitForTimeout(2600);
    return start;
  });
if (!ONLY || ONLY === "mobile")
  manifest.mobile.scrollClip = await record(browser, "mobile", "scroll-home", async (page, t0) => {
    await page.goto(SITE + "/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.classList.contains("intro-done"), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(2200);
    await maskEmail(page);
    const start = (Date.now() - t0) / 1000;
    await page.waitForTimeout(500);
    for (const sel of ["section[aria-label=Clients]", "#work", "#margin-notes", "#services"]) {
      const y = await page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY - 60, sel);
      await smoothScroll(page, y, 1700);
      await page.waitForTimeout(700);
    }
    return start;
  });

await browser.close();
writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
log(`manifest written; missing: ${manifest.missing.length ? manifest.missing.join(", ") : "none"}`);
