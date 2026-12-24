"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, useSyncExternalStore } from "react";
import { lockStudio } from "@/app/studio/actions";
import { Logo } from "@/components/ui/Logo";
import { SketchOutline } from "@/components/ui/SketchOutline";
import { cn } from "@/lib/utils";
import type { Project } from "@/data/portfolio";
import { canShareFiles, dataUrlBytes, download, fileName, onPhone, readyImages, watchPhone, renderImage, sizeOf, type Format, type ReadyImage } from "./export";
import { HANDLES, MAX, overLimit, SIZE_ORDER, SIZES, STAMPS, TEMPLATES, THEMES, type Frame, type Post, type Shot, type SizeId, type Stamp, type TemplateId } from "./model";
import { deleteUserPreset, presetsFrom, emptyPost, loadUserPresets, makeShot, normalise, saveUserPreset, slugify, type Preset, type ProductFields } from "./presets";
import { allSlides, carouselSlides, orderedSlides, PostImage, slideCount } from "./templates";
import { clearDraft, loadDraft, saveDraft, type Draft } from "./draft";
import { zip } from "./zip";
import { findClipped } from "./kit";

/* ───────────────────────── small form pieces ───────────────────────── */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-rule px-5 py-5 first:border-t-0">
      <h2 className="label-mono mb-3 !text-accent">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

const inputCls = "block w-full rounded-[10px] border-[1.5px] border-rule-strong bg-white px-3 py-2 text-[15px] font-semibold text-ink outline-none placeholder:text-ink-pencil focus:border-accent";

function Text({ label, value, onChange, max, placeholder, area = false, rows = 3, mono = false }: { label: string; value: string; onChange: (v: string) => void; max?: number; placeholder?: string; area?: boolean; rows?: number; mono?: boolean }) {
  const over = max !== undefined && value.length > max;
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-[13px] font-bold text-ink-graphite">
        {label}
        {max !== undefined && <span className={cn("font-semibold tabular-nums", over ? "text-crimson" : "text-ink-muted")}>{value.length}/{max}</span>}
      </span>
      {area ? (
        <textarea value={value} maxLength={max} rows={rows} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "mt-1 resize-y leading-snug", mono && "font-ui text-[13px]")} />
      ) : (
        <input value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "mt-1")} />
      )}
    </label>
  );
}

function Range({ label, value, min, max, step = 1, onChange, unit = "" }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; unit?: string }) {
  return (
    <label className="flex items-center gap-3 text-[13px] font-bold text-ink-graphite">
      <span className="w-[68px] shrink-0">{label}</span>
      <input type="range" value={value} min={min} max={max} step={step} onChange={(e) => onChange(Number(e.target.value))} className="flex-1 accent-[#1F3A8A]" />
      <span className="w-12 text-right tabular-nums text-ink-muted">
        {Math.round(value * 100) / 100}
        {unit}
      </span>
    </label>
  );
}

function Choice<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string; hint?: string }[]; onChange: (v: T) => void; label?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          title={o.hint}
          onClick={() => onChange(o.id)}
          className={cn(
            "rounded-[10px] border-[1.5px] px-3 py-1.5 text-[14px] font-bold transition-colors",
            value === o.id ? "border-accent bg-accent text-paper-card" : "border-rule-strong bg-white text-ink hover:border-accent",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Check({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-start gap-2.5 text-[14px] font-semibold text-ink">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 accent-[#1F3A8A]" />
      <span>{label}</span>
    </label>
  );
}

/* ───────────────────────── carousel words ───────────────────────── */

type SetField = <K extends keyof Post>(key: K, value: Post[K]) => void;

/** One slide's fields, with the switch that keeps it in (or out of) the carousel. */
function SlideGroup({ post, set, ids, title, children }: { post: Post; set: SetField; ids: string[]; title: string; children?: ReactNode }) {
  const hidden = post.hiddenSlides ?? [];
  const on = ids.length > 0 && ids.some((id) => !hidden.includes(id));
  const exists = ids.length > 0;
  return (
    <div className="rounded-[12px] border border-rule bg-paper px-3 py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-accent">{title}</span>
        {exists ? (
          <label className="flex items-center gap-1.5 text-[12px] font-bold text-ink-muted">
            <input
              type="checkbox"
              checked={on}
              onChange={(e) => set("hiddenSlides", e.target.checked ? hidden.filter((h) => !ids.includes(h)) : [...hidden, ...ids])}
              className="size-4 accent-[#1F3A8A]"
            />
            In the carousel
          </label>
        ) : (
          <span className="text-[12px] font-bold text-ink-pencil">fill in to add this slide</span>
        )}
      </div>
      {children && <div className={cn("mt-2 flex flex-col gap-2", !on && exists && "opacity-50")}>{children}</div>}
    </div>
  );
}

/** The slides in order, each with ↑ ↓ to move it; your order is kept as you edit. */
function SlideOrder({ post, set }: { post: Post; set: SetField }) {
  const slides = orderedSlides(post);
  const hidden = post.hiddenSlides ?? [];
  const move = (i: number, d: number) => {
    const ids = slides.map((s) => s.id);
    const j = i + d;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    set("slideOrder", ids);
  };
  return (
    <div className="rounded-[12px] border border-rule bg-paper px-3 py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-accent">Slide order</span>
        {post.slideOrder.length > 0 && (
          <button type="button" onClick={() => set("slideOrder", [])} className="text-[12px] font-bold text-accent underline">
            Back to story order
          </button>
        )}
      </div>
      <ol className="mt-2 flex flex-col gap-1">
        {slides.map((sl, i) => (
          <li key={sl.id} className={cn("flex items-center gap-2 rounded-[8px] bg-white px-2 py-1 text-[13px] font-bold", hidden.includes(sl.id) && "opacity-45")}>
            <span className="w-6 tabular-nums text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1 truncate">{sl.label}</span>
            <button type="button" aria-label={`Move ${sl.label} up`} disabled={i === 0} onClick={() => move(i, -1)} className="h-7 w-7 rounded-[6px] border border-rule-strong disabled:opacity-30">
              ↑
            </button>
            <button type="button" aria-label={`Move ${sl.label} down`} disabled={i === slides.length - 1} onClick={() => move(i, 1)} className="h-7 w-7 rounded-[6px] border border-rule-strong disabled:opacity-30">
              ↓
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function CarouselFields({ post, set }: { post: Post; set: SetField }) {
  const all = allSlides(post);
  const ids = (kind: string) => all.filter((x) => x.kind === kind).map((x) => x.id);
  const list = <T,>(arr: T[], i: number, v: T) => arr.map((x, j) => (j === i ? v : x));
  const count = slideCount(post);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Choice
          label="Carousel length"
          value={post.length}
          onChange={(v) => set("length", v)}
          options={[
            { id: "full", label: "Full story" },
            { id: "short", label: "Short (6 slides)", hint: "Cover, problem, sketch to final, two screens, call to action" },
          ]}
        />
      </div>
      <p className="text-[13px] font-semibold text-ink-muted">
        {count} slides. Each part below is one slide; untick one to leave it out. Every screenshot with a caption gets its own big slide (captions and “what it does” are under Screenshots).
        {post.length === "short" && " Short keeps the cover, the problem, sketch to final, the first two screens and the call to action."}
      </p>
      <SlideOrder post={post} set={set} />
      <SlideGroup post={post} set={set} ids={ids("cover")} title="Cover">
        <Text label="Status (optional)" value={post.status} max={MAX.status} onChange={(v) => set("status", v)} placeholder="Live · Coming soon to iPhone & Android" />
      </SlideGroup>
      <SlideGroup post={post} set={set} ids={ids("problem")} title="The problem">
        <Text label="The problem, in a sentence or two" value={post.problem} max={MAX.problem} onChange={(v) => set("problem", v)} area rows={3} />
        {post.pains.map((p, i) => (
          <Text key={i} label={`Pain point ${i + 1} (optional)`} value={p} max={MAX.pain} onChange={(v) => set("pains", list(post.pains, i, v))} area rows={2} />
        ))}
      </SlideGroup>
      <SlideGroup post={post} set={set} ids={ids("sketch")} title="Sketch to final">
        <div className="grid grid-cols-2 gap-2">
          <Text label="Sketch label" value={post.beforeLabel} max={MAX.note} onChange={(v) => set("beforeLabel", v)} />
          <Text label="Final label" value={post.afterLabel} max={MAX.note} onChange={(v) => set("afterLabel", v)} />
        </div>
      </SlideGroup>
      <SlideGroup post={post} set={set} ids={ids("how")} title="How it works">
        <Text label="What it does" value={post.solution} max={MAX.solution} onChange={(v) => set("solution", v)} area rows={3} />
        {post.steps.map((st, i) => (
          <Text key={i} label={`Step ${i + 1} (optional)`} value={st} max={MAX.step} onChange={(v) => set("steps", list(post.steps, i, v))} />
        ))}
      </SlideGroup>
      <SlideGroup post={post} set={set} ids={ids("screen")} title={`The screens (${ids("screen").length})`} />
      <SlideGroup post={post} set={set} ids={ids("features")} title="What it does: features">
        {post.features.map((f, i) => (
          <div key={i} className="flex flex-col gap-1.5 border-t border-rule pt-2 first:border-t-0 first:pt-0">
            <Text label={`Feature ${i + 1}`} value={f.title} max={MAX.featureTitle} onChange={(v) => set("features", list(post.features, i, { ...f, title: v }))} />
            <Text label="In one line" value={f.body} max={MAX.featureBody} onChange={(v) => set("features", list(post.features, i, { ...f, body: v }))} area rows={2} />
          </div>
        ))}
      </SlideGroup>
      <SlideGroup post={post} set={set} ids={ids("built")} title="Who built it">
        <Text label="My role" value={post.role} max={MAX.role} onChange={(v) => set("role", v)} />
        <Text label="Team" value={post.team} max={MAX.team} onChange={(v) => set("team", v)} placeholder="Solo project, end to end" />
        <Text label="Built with (separate with · or commas)" value={post.tools} max={MAX.tools} onChange={(v) => set("tools", v)} area rows={3} />
      </SlideGroup>
      <SlideGroup post={post} set={set} ids={ids("results")} title="Results">
        <Text label="Label on each ticket" value={post.resultsLabel} max={MAX.resultsLabel} onChange={(v) => set("resultsLabel", v)} placeholder="Result · or Built in, for features" />
        {post.results.map((r, i) => (
          <div key={i} className="grid grid-cols-[90px_1fr] gap-2">
            <input aria-label={`Result ${i + 1} figure`} value={r.value} maxLength={10} placeholder="7,000+" onChange={(e) => set("results", list(post.results, i, { ...r, value: e.target.value }))} className={inputCls} />
            <input aria-label={`Result ${i + 1} label`} value={r.label} maxLength={48} placeholder="what it measures" onChange={(e) => set("results", list(post.results, i, { ...r, label: e.target.value }))} className={inputCls} />
          </div>
        ))}
      </SlideGroup>
      <SlideGroup post={post} set={set} ids={ids("cta")} title="Call to action">
        <Text label="Call to action" value={post.cta} max={MAX.cta} onChange={(v) => set("cta", v)} />
      </SlideGroup>
    </div>
  );
}

/* ───────────────────────── preview ───────────────────────── */

/** The post at its real size, scaled down to fit the panel (the export draws the real-size node). */
function Preview({ post, slide, guide, onClipped }: { post: Post; slide: number; guide: boolean; onClipped: (list: string[]) => void }) {
  const size = SIZES[post.size];
  const ref = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  // after each change settles (headlines fitted, fonts in), look for text that won't show whole
  useEffect(() => {
    const t = setTimeout(() => canvas.current && onClipped(findClipped(canvas.current)), 500);
    return () => clearTimeout(t);
  }, [post, slide, onClipped]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setScale(Math.min(el.clientWidth / size.w, el.clientHeight / size.h));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [size.w, size.h]);
  return (
    <div ref={ref} className="relative grid min-h-0 flex-1 place-items-center">
      <div className="shadow-lift" style={{ width: size.w * scale, height: size.h * scale }}>
        <div ref={canvas} className="relative origin-top-left" style={{ width: size.w, height: size.h, transform: `scale(${scale})` }}>
          <PostImage post={post} slide={slide} guide={guide} />
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── the studio ───────────────────────── */

const FRAMES: { id: Frame; label: string }[] = [
  { id: "phone", label: "Phone" },
  { id: "browser", label: "Browser" },
  { id: "none", label: "No frame" },
];

const productOf = (p: Post): ProductFields => ({ name: p.name, slug: p.slug, url: p.url, screenBg: p.screenBg, appStoreUrl: p.appStoreUrl, playStoreUrl: p.playStoreUrl, frame: p.frame, entry: p.entry ?? "" });

async function postFromPreset(preset: Preset, template: TemplateId, size: SizeId, keep?: { product?: ProductFields; shots?: Shot[] }): Promise<Post> {
  const { shotOrder, ...content } = preset.content[template] ?? {};
  const product = keep?.product ?? { name: preset.name, slug: preset.slug, url: preset.url, screenBg: preset.screenBg, appStoreUrl: preset.appStoreUrl, playStoreUrl: preset.playStoreUrl, frame: preset.frame, entry: preset.entry ?? "" };
  let shots = keep?.shots;
  if (!shots) {
    const order = shotOrder ?? preset.shots.map((s) => s.src);
    const of = (src: string) => preset.shots.find((s) => s.src === src);
    shots = (await Promise.all(order.map((src) => makeShot(src, of(src)?.caption ?? "", of(src)?.detail ?? "").catch(() => null)))).filter((s): s is Shot => Boolean(s));
  }
  // the frame follows the template's sample (a spotlight close-up is unframed), else the project's device
  return normalise({ ...emptyPost(product, template, size), ...content, url: content.url ?? product.url, frame: content.frame ?? preset.frame, shots });
}

/** How you sign posts stays put when you switch project or template. */
const signatureOf = (p: Post): Pick<Post, "signature" | "network" | "link" | "hireMe"> => ({ signature: p.signature, network: p.network, link: p.link, hireMe: p.hireMe });

/** `projects`: the portfolio's projects as the live site has them, admin additions included. */
export function Studio({ projects }: { projects: Project[] }) {
  const builtIn = useMemo(() => presetsFrom(projects), [projects]);
  const [userPresets, setUserPresets] = useState<Preset[]>([]);
  const presets = useMemo(() => [...builtIn, ...userPresets], [builtIn, userPresets]);
  const [presetId, setPresetId] = useState(builtIn.find((p) => p.slug === "payproof")?.id ?? builtIn[0].id);
  const [post, setPost] = useState<Post | null>(null);
  const [slide, setSlide] = useState(0);
  const [guide, setGuide] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");
  const [shotsTouched, setShotsTouched] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [format, setFormat] = useState<Format>("png");
  const [clipped, setClipped] = useState<string[]>([]);
  // on a phone the finished images wait here, so a fresh tap can share them into Photos / Gallery
  const [ready, setReady] = useState<ReadyImage[] | null>(null);
  // follows the device (a touch screen without hover); false while server-rendering
  const phone = useSyncExternalStore(watchPhone, onPhone, () => false);
  const onClipped = useCallback((list: string[]) => setClipped((prev) => (prev.join("\n") === list.join("\n") ? prev : list)), []);
  const stage = useRef<HTMLDivElement>(null);
  const preset = presets.find((p) => p.id === presetId) ?? presets[0];

  // first load: your saved presets (this browser only), then the post you left last time, or a sample one
  useEffect(() => {
    const saved = loadUserPresets();
    loadDraft().then(async (draft) => {
      setUserPresets(saved);
      if (!draft) return setPost(await postFromPreset(preset, "shipped", "landscape"));
      // the preset may have gone since (a project unpublished): the words and screenshots are yours, so keep them
      if ([...builtIn, ...saved].some((p) => p.id === draft.presetId)) setPresetId(draft.presetId);
      setFormat(draft.format);
      setShotsTouched(draft.shotsTouched);
      // fields added to the studio since the draft was saved get their defaults
      setPost(normalise({ ...emptyPost(productOf(draft.post), draft.post.template, draft.post.size), ...draft.post }));
      setMessage("Picked up where you left off. “Start over” clears it.");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // everything you change is kept in this browser, half a second after you stop typing
  const latest = useRef<Draft | null>(null);
  useEffect(() => {
    if (!post) return;
    const draft: Draft = { post, presetId, format, shotsTouched };
    latest.current = draft;
    const timer = setTimeout(() => saveDraft(draft).catch(() => undefined), 500);
    return () => clearTimeout(timer);
  }, [post, presetId, format, shotsTouched]);
  // closing or switching away within that half second still saves
  useEffect(() => {
    const flush = () => document.visibilityState === "hidden" && latest.current && saveDraft(latest.current).catch(() => undefined);
    document.addEventListener("visibilitychange", flush);
    return () => document.removeEventListener("visibilitychange", flush);
  }, []);

  const set = useCallback(<K extends keyof Post>(key: K, value: Post[K]) => setPost((p) => (p ? { ...p, [key]: value } : p)), []);

  if (!post) return <p className="p-10 font-hand text-[28px] text-ink-muted">Opening the notebook…</p>;

  const choosePreset = async (id: string) => {
    const next = presets.find((p) => p.id === id);
    if (!next) return;
    setPresetId(id);
    setShotsTouched(false);
    setSlide(0);
    // your own presets carry the product, not words or screenshots: keep what's on the page
    const p = next.builtIn
      ? { ...(await postFromPreset(next, post.template, post.size)), ...signatureOf(post) }
      : { ...post, name: next.name, slug: next.slug, url: next.url, screenBg: next.screenBg, appStoreUrl: next.appStoreUrl, playStoreUrl: next.playStoreUrl, frame: next.frame, entry: next.entry ?? "" };
    setPost(p);
  };

  const chooseTemplate = async (t: TemplateId) => {
    setSlide(0);
    if (!preset.builtIn) return setPost({ ...post, template: t });
    // the sample words for this template; your product details and uploads stay
    const p = await postFromPreset(preset, t, post.size, { product: productOf(post), shots: shotsTouched ? post.shots : undefined });
    setPost({ ...p, ...signatureOf(post) });
  };

  const addFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    const shots = await Promise.all(list.map((f) => makeShot(URL.createObjectURL(f))));
    setShotsTouched(true);
    setPost((p) => (p ? { ...p, shots: shotsTouched ? [...p.shots, ...shots] : shots } : p));
  };

  const updateShot = (id: string, patch: Partial<Shot>) => {
    setShotsTouched(true);
    setPost((p) => (p ? { ...p, shots: p.shots.map((s) => (s.id === id ? { ...s, ...patch } : s)) } : p));
  };
  const moveShot = (i: number, d: number) => {
    setShotsTouched(true);
    setPost((p) => {
      if (!p) return p;
      const shots = [...p.shots];
      const j = i + d;
      if (j < 0 || j >= shots.length) return p;
      [shots[i], shots[j]] = [shots[j], shots[i]];
      return { ...p, shots };
    });
  };

  const exportPost = async (mode: "png" | "zip" | "pngs") => {
    setBusy(mode === "zip" ? "Packing the ZIP…" : "Drawing at 2×…");
    setMessage("");
    setExporting(true);
    try {
      // let the full-size copies mount and fit their headlines
      await new Promise((r) => setTimeout(r, 60));
      await document.fonts?.ready;
      const nodes = Array.from(stage.current?.querySelectorAll<HTMLElement>("[data-export]") ?? []);
      const count = slideCount(post);
      // too long or cut off: say so before anything is saved
      const issues = [...overLimit(post, post.template === "carousel" ? carouselSlides(post).map((x) => x.kind) : undefined), ...nodes.slice(0, count).flatMap((n, i) => findClipped(n).map((t) => (post.template === "carousel" ? `p. ${String(i + 1).padStart(2, "0")}: “${t}” is cut off` : `“${t}” is cut off`)))];
      if (issues.length && !confirm(`Some text won't show whole:\n\n• ${issues.join("\n• ")}\n\nExport anyway?`)) {
        setMessage("Export stopped: shorten the text marked in red, then try again.");
        return;
      }
      const urls: string[] = [];
      for (const node of nodes.slice(0, count)) urls.push(await renderImage(node, post, format));
      if (onPhone()) {
        // a download would land in Files / Downloads; the sheet saves to the gallery instead
        const names = post.template === "carousel" ? urls.map((_, i) => fileName(post, i, format)) : [fileName(post, undefined, format)];
        setReady(readyImages(urls, names, format));
        setMessage(`${urls.length === 1 ? "Your image is" : `${urls.length} slides are`} ready to save to your phone`);
      } else if (post.template !== "carousel") {
        download(urls[0], fileName(post, undefined, format));
        setMessage(`Saved ${fileName(post, undefined, format)} · ${sizeOf(urls[0])}`);
      } else if (mode === "zip") {
        const { w, h } = SIZES[post.size];
        const blob = zip(urls.map((u, i) => ({ name: fileName(post, i, format), data: dataUrlBytes(u) })));
        const href = URL.createObjectURL(blob);
        const name = `${post.slug || "post"}-carousel-${w}x${h}.zip`;
        download(href, name);
        setTimeout(() => URL.revokeObjectURL(href), 10_000);
        setMessage(`Saved ${name} (${urls.length} slides)`);
      } else {
        for (let i = 0; i < urls.length; i++) {
          download(urls[i], fileName(post, i, format));
          await new Promise((r) => setTimeout(r, 350));
        }
        setMessage(`Saved ${urls.length} numbered ${format.toUpperCase()}s`);
      }
    } catch (e) {
      setMessage(`Export failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setExporting(false);
      setBusy(null);
    }
  };

  const startOver = async () => {
    if (!confirm("Clear this post and start again from the sample?")) return;
    await clearDraft();
    setShotsTouched(false);
    setSlide(0);
    setPost(await postFromPreset(preset, post.template, post.size));
    setMessage("Started over.");
  };

  const savePreset = () => {
    const slug = post.slug || slugify(post.name);
    setUserPresets(saveUserPreset({ ...productOf(post), slug }));
    setPresetId(`user:${slug}`);
    setMessage(`Saved “${post.name}” as a preset in this browser`);
  };

  const t = post.template;
  const size = SIZES[post.size];
  // switching slides off can leave the open tab past the end
  const shown = Math.min(slide, slideCount(post) - 1);

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:flex-row">
      {/* ── controls ── */}
      <aside className="relative z-10 flex w-full flex-col border-rule bg-paper-card shadow-paper lg:h-screen lg:w-[400px] lg:shrink-0 lg:border-r">
        <header className="flex items-center justify-between border-b border-rule px-5 py-4">
          <div className="flex items-center gap-3">
            <Logo className="scale-[0.82] origin-left" />
            <span className="font-display text-[19px] font-semibold">Post studio</span>
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={startOver} className="text-[13px] font-bold text-ink-muted underline-offset-4 hover:text-crimson hover:underline">
              Start over
            </button>
            <form action={lockStudio}>
              <button type="submit" className="text-[13px] font-bold text-ink-muted underline-offset-4 hover:text-accent hover:underline">
                Lock
              </button>
            </form>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <Section title="Project">
            <label className="block">
              <span className="text-[13px] font-bold text-ink-graphite">Preset</span>
              <select aria-label="Preset" value={presetId} onChange={(e) => choosePreset(e.target.value)} className={cn(inputCls, "mt-1")}>
                <optgroup label="From the portfolio">
                  {builtIn.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </optgroup>
                {userPresets.length > 0 && (
                  <optgroup label="Saved in this browser">
                    {userPresets.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Text label="Product name" value={post.name} onChange={(v) => setPost({ ...post, name: v, slug: slugify(v) })} />
              <label className="block">
                <span className="text-[13px] font-bold text-ink-graphite">Screen colour</span>
                <span className="mt-1 flex items-center gap-2">
                  <input type="color" aria-label="Screen colour" value={post.screenBg} onChange={(e) => set("screenBg", e.target.value)} className="h-[40px] w-12 cursor-pointer rounded-[8px] border-[1.5px] border-rule-strong bg-white p-1" />
                  <code className="text-[13px] font-bold text-ink-muted">{post.screenBg}</code>
                </span>
              </label>
            </div>
            <div className="grid grid-cols-[1fr_120px] gap-3">
              <Text label="Product URL" value={post.url} onChange={(v) => set("url", v)} placeholder="https://…" />
              <Text label="Entry number" value={post.entry} onChange={(v) => set("entry", v)} max={MAX.entry} placeholder="05" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Text label="App Store link" value={post.appStoreUrl} onChange={(v) => set("appStoreUrl", v)} placeholder="optional" />
              <Text label="Google Play link" value={post.playStoreUrl} onChange={(v) => set("playStoreUrl", v)} placeholder="optional" />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={savePreset} className="rounded-[10px] border-[1.5px] border-ink bg-white px-3 py-1.5 text-[13px] font-bold shadow-[0_2px_0_#1B2333]">
                Save as preset
              </button>
              {!preset.builtIn && (
                <button
                  type="button"
                  onClick={() => {
                    setUserPresets(deleteUserPreset(preset.id));
                    setPresetId(builtIn[0].id);
                  }}
                  className="rounded-[10px] px-3 py-1.5 text-[13px] font-bold text-ink-muted hover:text-crimson"
                >
                  Delete preset
                </button>
              )}
            </div>
          </Section>

          <Section title="Template">
            <Choice label="Template" value={t} onChange={chooseTemplate} options={TEMPLATES} />
            <p className="text-[13px] font-semibold text-ink-muted">{TEMPLATES.find((x) => x.id === t)?.hint}</p>
          </Section>

          <Section title="Colour">
            <Choice label="Colour" value={post.theme} onChange={(v) => set("theme", v)} options={THEMES} />
            <p className="text-[13px] font-semibold text-ink-muted">
              {post.theme === "navy" ? "The notebook cover: navy cloth, gold stitching, gold notes." : post.theme === "kraft" ? "Cool kraft card with the graph grid." : "The cream exercise book, screens on a kraft mat."}
            </p>
          </Section>

          <Section title="Size">
            <Choice
              label="Size"
              value={post.size}
              onChange={(v) => set("size", v)}
              options={SIZE_ORDER.map((id) => ({ id, label: `${SIZES[id].w}×${SIZES[id].h}`, hint: SIZES[id].label }))}
            />
            <p className="text-[13px] font-semibold text-ink-muted">{size.label}</p>
          </Section>

          <Section title="Words">
            <Text label={t === "shipped" || t === "carousel" ? "Title (product name)" : "Title"} value={post.title} onChange={(v) => set("title", v)} max={MAX.title} placeholder="Wrap words in *stars* to highlight them" />
            {(t === "sketch-final" || t === "showcase" || t === "carousel") && (
              <Text label={t === "carousel" ? "Subhead on the cover (optional)" : t === "showcase" ? "Subhead under the name (optional)" : "Subhead (one line)"} value={post.subhead} onChange={(v) => set("subhead", v)} max={MAX.subhead} placeholder="Branded receipts, sent on WhatsApp in seconds." />
            )}
            {t !== "showcase" && t !== "board" && t !== "sketch-final" && t !== "carousel" && <Text label={t === "shipped" ? "The problem it solves, in one line" : "Subtitle"} value={post.subtitle} onChange={(v) => set("subtitle", v)} max={MAX.subtitle} area rows={2} />}
            {t === "shipped" && <Text label="Label (before the name, above the title)" value={post.label} onChange={(v) => set("label", v)} max={MAX.label} placeholder="Coming soon" />}
            {(t === "showcase" || t === "board") && <Text label="Category (above the name)" value={post.tag} onChange={(v) => set("tag", v)} max={MAX.tag} placeholder="Mobile app" />}
            {t === "showcase" && <Check label="BIG NIFS pressed into the cover" checked={post.watermark} onChange={(v) => set("watermark", v)} />}
            {t === "showcase" && <Text label="Line on the cover" value={post.credit} onChange={(v) => set("credit", v)} max={MAX.credit} placeholder="Designed & built by Big NIFS" />}
            {(t === "now-building" || t === "shipped" || t === "client") && (
              <div className="flex flex-col gap-2">
                {post.body.map((b, i) => (
                  <Text key={i} label={`Proof line ${i + 1}`} value={b} max={MAX.body} onChange={(v) => set("body", post.body.map((x, j) => (j === i ? v : x)))} />
                ))}
              </div>
            )}
            {(t === "now-building" || t === "spotlight" || t === "showcase" || t === "sketch-final" || t === "carousel") && (
              <div className="flex flex-col gap-3">
                {(t === "spotlight" ? post.notes : post.notes.slice(0, 1)).map((n, i) => (
                  <div key={i} className="rounded-[12px] border border-rule bg-paper px-3 py-3">
                    <Text label={t === "carousel" ? "Handwritten note on the cover" : `Handwritten note ${t === "spotlight" ? i + 1 : ""}`} value={n.text} max={MAX.note} onChange={(v) => set("notes", post.notes.map((x, j) => (j === i ? { ...x, text: v } : x)))} />
                    {(t === "spotlight" || t === "sketch-final" || t === "carousel") && (
                      <div className="mt-2 flex flex-col gap-1">
                        <Range label="Points at ↔" value={n.x} min={0} max={1} step={0.005} onChange={(v) => set("notes", post.notes.map((x, j) => (j === i ? { ...x, x: v } : x)))} />
                        <Range label="Points at ↕" value={n.y} min={0} max={1} step={0.005} onChange={(v) => set("notes", post.notes.map((x, j) => (j === i ? { ...x, y: v } : x)))} />
                        {(t === "sketch-final" || t === "carousel") && (
                          <div className="mt-1 flex items-center gap-3 text-[13px] font-bold text-ink-graphite">
                            <span className="w-[68px] shrink-0">Note side</span>
                            <Choice
                              label="Note side"
                              value={post.noteSide}
                              onChange={(v) => set("noteSide", v)}
                              options={[
                                { id: "left", label: "Left" },
                                { id: "right", label: "Right" },
                              ]}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            {t === "now-building" && <Range label="Sketch" value={post.split} min={15} max={85} onChange={(v) => set("split", v)} unit="%" />}
            {t === "before-after" && (
              <div className="grid grid-cols-2 gap-3">
                <Text label="Before label" value={post.beforeLabel} max={MAX.note} onChange={(v) => set("beforeLabel", v)} />
                <Text label="After label" value={post.afterLabel} max={MAX.note} onChange={(v) => set("afterLabel", v)} />
              </div>
            )}
            {t === "behind" && (
              <>
                <Choice
                  label="Notebook page"
                  value={post.codeKind}
                  onChange={(v) => set("codeKind", v)}
                  options={[
                    { id: "steps", label: "How it works (one step per line)" },
                    { id: "code", label: "Code snippet" },
                  ]}
                />
                <Text label={post.codeKind === "code" ? "Code" : "Steps"} value={post.code} max={MAX.code} onChange={(v) => set("code", v)} area rows={6} mono={post.codeKind === "code"} />
              </>
            )}
            {t === "client" && (
              <>
                <Text label="Client name" value={post.clientName} onChange={(v) => set("clientName", v)} />
                <Check
                  label={
                    <>
                      The client said I can name them <span className="text-ink-muted">(until ticked, the post says “Client work” and hides the address bar)</span>
                    </>
                  }
                  checked={post.clientPermission}
                  onChange={(v) => set("clientPermission", v)}
                />
                <Text label="Result line" value={post.result} max={MAX.result} onChange={(v) => set("result", v)} />
              </>
            )}
            {t === "carousel" && <CarouselFields post={post} set={set} />}
            {t !== "carousel" && (
              <label className="block">
                <span className="text-[13px] font-bold text-ink-graphite">Stamp</span>
                <select aria-label="Stamp" value={post.stamp} onChange={(e) => set("stamp", e.target.value as Stamp)} className={cn(inputCls, "mt-1")}>
                  <option value="">No stamp</option>
                  {STAMPS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {t === "shipped" && <Check label="Show store badges or the live address" checked={post.showLinks} onChange={(v) => set("showLinks", v)} />}
            <Check label="“Hire me” button at the bottom" checked={post.hireMe} onChange={(v) => set("hireMe", v)} />
            <div>
              <span className="text-[13px] font-bold text-ink-graphite">Signature</span>
              <div className="mt-1 grid gap-2">
                <Choice
                  label="Signature"
                  value={post.signature}
                  onChange={(v) => set("signature", v)}
                  options={[
                    { id: "both", label: "Handle + URL" },
                    { id: "handle", label: "Handle" },
                    { id: "url", label: "URL" },
                  ]}
                />
                {post.signature !== "url" && (
                  <Choice
                    label="Handle for"
                    value={post.network}
                    onChange={(v) => set("network", v)}
                    options={[
                      { id: "instagram", label: `Instagram ${HANDLES.instagram}` },
                      { id: "x", label: `X ${HANDLES.x}` },
                    ]}
                  />
                )}
                {post.signature !== "handle" && (
                  <Choice
                    label="Address"
                    value={post.link}
                    onChange={(v) => set("link", v)}
                    options={[
                      { id: "site", label: "Site" },
                      { id: "project", label: `Project link · /work/${post.slug || "…"}` },
                    ]}
                  />
                )}
              </div>
            </div>
          </Section>

          <Section title="Screenshots">
            <Choice label="Device frame" value={post.frame} onChange={(v) => set("frame", v)} options={FRAMES} />
            {t === "showcase" && <p className="text-[13px] font-semibold text-ink-muted">Up to three are used. The first one goes in the middle, bigger.</p>}
            {t === "board" && <p className="text-[13px] font-semibold text-ink-muted">Up to six are used, in this order, left to right and top to bottom.</p>}
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                addFiles(e.dataTransfer.files);
              }}
              className="flex cursor-pointer flex-col items-center rounded-[14px] border-2 border-dashed border-rule-strong bg-paper px-4 py-6 text-center hover:border-accent"
            >
              <span className="font-hand text-[24px] font-semibold text-accent">drop screenshots here</span>
              <span className="mt-1 text-[13px] font-semibold text-ink-muted">or click to choose (several at once is fine)</span>
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => e.target.files && addFiles(e.target.files)} />
            </label>
            <ol className="flex flex-col gap-3">
              {post.shots.map((s, i) => (
                <li key={s.id} className="rounded-[12px] border border-rule bg-paper p-3">
                  <div className="flex gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local uploads (blob: URLs) */}
                    <img src={s.src} alt="" className="h-16 w-12 shrink-0 rounded-[6px] object-cover object-top ring-1 ring-rule" />
                    <div className="min-w-0 flex-1">
                      <input aria-label={`Screenshot ${i + 1} caption`} value={s.caption} placeholder={t === "carousel" ? "caption: gives it its own slide" : "caption (optional)"} maxLength={40} onChange={(e) => updateShot(s.id, { caption: e.target.value })} className={cn(inputCls, "py-1.5 text-[14px]")} />
                      {t === "carousel" && (
                        <textarea aria-label={`Screenshot ${i + 1}: what it does`} value={s.detail ?? ""} placeholder="what this screen does (one line, optional)" maxLength={MAX.detail} rows={2} onChange={(e) => updateShot(s.id, { detail: e.target.value })} className={cn(inputCls, "mt-1.5 resize-y py-1.5 text-[13px] leading-snug")} />
                      )}
                      <div className="mt-1.5 flex items-center gap-3 text-[12px] font-bold text-ink-muted">
                        <span className="tabular-nums">
                          {i + 1}. {s.w}×{s.h}
                        </span>
                        <button type="button" onClick={() => moveShot(i, -1)} disabled={i === 0} className="hover:text-accent disabled:opacity-30" aria-label="Move up">
                          ↑
                        </button>
                        <button type="button" onClick={() => moveShot(i, 1)} disabled={i === post.shots.length - 1} className="hover:text-accent disabled:opacity-30" aria-label="Move down">
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShotsTouched(true);
                            set("shots", post.shots.filter((x) => x.id !== s.id));
                          }}
                          className="ml-auto hover:text-crimson"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-col gap-1">
                    <Range label="Zoom" value={s.zoom} min={1} max={3} step={0.05} onChange={(v) => updateShot(s.id, { zoom: v })} unit="×" />
                    <Range label="Left/right" value={s.x} min={0} max={100} onChange={(v) => updateShot(s.id, { x: v })} unit="%" />
                    <Range label="Top/bottom" value={s.y} min={0} max={100} onChange={(v) => updateShot(s.id, { y: v })} unit="%" />
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        </div>
      </aside>

      {/* ── preview & export ── */}
      <main className="flex min-h-[70vh] flex-1 flex-col gap-4 p-5 lg:h-screen lg:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <p className="mr-auto font-display text-[17px] font-semibold">
            {TEMPLATES.find((x) => x.id === t)?.label} · {size.w}×{size.h}
            <span className="ml-2 text-[14px] font-semibold text-ink-muted">exports at {size.w * 2}×{size.h * 2}</span>
          </p>
          <Check label="Show safe area" checked={guide} onChange={setGuide} />
          <span title="PNG is sharpest but often 5 MB or more; X and LinkedIn take up to 5 MB, so pick JPG there">
            <Choice
              label="File type"
              value={format}
              onChange={setFormat}
              options={[
                { id: "png", label: "PNG" },
                { id: "jpg", label: "JPG (smaller)" },
              ]}
            />
          </span>
          {phone ? (
            <ExportButton onClick={() => exportPost("png")} disabled={!!busy} seed="png">
              Save to phone
            </ExportButton>
          ) : t === "carousel" ? (
            <>
              <ExportButton onClick={() => exportPost("zip")} disabled={!!busy} seed="zip">
                Download ZIP
              </ExportButton>
              <button type="button" disabled={!!busy} onClick={() => exportPost("pngs")} className="rounded-[12px] border-[1.5px] border-ink bg-white px-4 py-2.5 text-[15px] font-bold shadow-[0_2px_0_#1B2333] disabled:opacity-50">
                Numbered {format === "png" ? "PNGs" : "JPGs"}
              </button>
            </>
          ) : (
            <ExportButton onClick={() => exportPost("png")} disabled={!!busy} seed="png">
              Download {format.toUpperCase()}
            </ExportButton>
          )}
        </div>
        {t === "carousel" && (
          <div role="tablist" aria-label="Slides" className="flex flex-wrap gap-2">
            {carouselSlides(post).map((def, i) => (
              <button key={def.id} type="button" role="tab" aria-selected={shown === i} onClick={() => setSlide(i)} className={cn("rounded-full px-3 py-1 text-[13px] font-bold", shown === i ? "bg-ink text-paper-card" : "bg-paper-deep text-ink-graphite hover:bg-paper-tint")}>
                p. {String(i + 1).padStart(2, "0")} {def.label}
              </button>
            ))}
          </div>
        )}
        {post.shots.length === 0 && (
          <p className="font-hand text-[22px] font-semibold text-crimson">no screenshots yet: drop one in on the left and the picture side fills in</p>
        )}
        {(() => {
          const issues = [...overLimit(post, post.template === "carousel" ? carouselSlides(post).map((x) => x.kind) : undefined), ...clipped.map((c) => `“${c}” is cut off`)];
          return issues.length ? (
            <div role="status" className="rounded-[12px] border-[1.5px] border-crimson/40 bg-[#FBEDEA] px-4 py-2.5 text-[14px] font-bold text-crimson">
              Some text won&rsquo;t show whole{t === "carousel" ? " on this slide" : ""}: {issues.join(" · ")}. Shorten it before you export.
            </div>
          ) : null;
        })()}
        <Preview post={post} slide={t === "carousel" ? shown : 0} guide={guide} onClipped={onClipped} />
        <p aria-live="polite" className="min-h-[24px] text-[14px] font-bold text-ink-muted">
          {busy ?? message}
        </p>
      </main>

      {ready && (
        <ReadySheet
          items={ready}
          onClose={() => {
            ready.forEach((r) => URL.revokeObjectURL(r.url));
            setReady(null);
          }}
        />
      )}

      {/* full-size copies, drawn only while exporting */}
      {exporting && (
        <div ref={stage} aria-hidden className="pointer-events-none fixed left-[-30000px] top-0">
          {Array.from({ length: slideCount(post) }, (_, i) => (
            <div key={i} data-export className="relative" style={{ width: size.w, height: size.h }}>
              <PostImage post={post} slide={i} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Phone export: the finished images, a Save to Photos button (the share sheet: "Save Image" on
 * iPhone, Photos / Gallery on Android; a carousel goes in one go, in order), and press-and-hold on
 * any picture as the fallback. Download stays as a last option for when a file is what's wanted.
 */
function ReadySheet({ items, onClose }: { items: ReadyImage[]; onClose: () => void }) {
  const files = items.map((i) => i.file);
  const share = canShareFiles(files);
  const [note, setNote] = useState("");
  const save = async () => {
    try {
      await navigator.share({ files });
      setNote("Done. If you don’t see them, check Photos / Gallery for the newest pictures.");
    } catch (e) {
      // closing the share menu isn't an error
      if (e instanceof Error && e.name === "AbortError") return;
      setNote("Your phone wouldn’t open the share menu. Press and hold a picture below and choose Save to Photos (or Download image).");
    }
  };
  const many = items.length > 1;
  return (
    <div role="dialog" aria-modal="true" aria-label="Save to your phone" className="fixed inset-0 z-50 flex items-end justify-center bg-ink/70 sm:items-center" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-t-[22px] bg-paper-card p-5 shadow-lift sm:rounded-[22px]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-[22px] font-semibold">{many ? `${items.length} slides ready` : "Ready to save"}</p>
            <p className="mt-1 text-[14px] font-semibold text-ink-muted">
              {share
                ? `Tap Save to Photos, then choose “Save ${many ? `${items.length} Images` : "Image"}” on iPhone, or Photos / Gallery on Android.`
                : "Press and hold a picture, then choose Save to Photos (or Download image)."}
            </p>
          </div>
          <button type="button" onClick={onClose} className="shrink-0 rounded-full bg-paper-deep px-3 py-1.5 text-[14px] font-bold">
            Close
          </button>
        </div>
        {share && (
          <button type="button" onClick={save} className="mt-4 h-12 w-full rounded-[12px] bg-accent font-display text-[17px] font-semibold text-paper-card shadow-[0_3px_0_theme(colors.accent.ink)] active:translate-y-[2px]">
            Save to Photos
          </button>
        )}
        {note && <p role="status" className="mt-3 text-[14px] font-bold text-ink-graphite">{note}</p>}
        <div className={cn("mt-4 grid gap-3", many ? "grid-cols-2" : "grid-cols-1")}>
          {items.map((it, i) => (
            <figure key={it.name}>
              {/* a real <img> so press-and-hold offers "Save to Photos" */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.url} alt={many ? `Slide ${i + 1}` : "Your post"} className="w-full rounded-[10px] border border-rule" />
              {many && <figcaption className="mt-1 text-[12px] font-bold text-ink-muted">p. {String(i + 1).padStart(2, "0")}</figcaption>}
            </figure>
          ))}
        </div>
        <button type="button" onClick={() => items.forEach((it) => download(it.url, it.name))} className="mt-4 text-[14px] font-bold text-ink-muted underline underline-offset-4">
          Download as {many ? "files" : "a file"} instead
        </button>
      </div>
    </div>
  );
}

function ExportButton({ children, onClick, disabled, seed }: { children: ReactNode; onClick: () => void; disabled?: boolean; seed: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group relative inline-flex h-11 items-center rounded-[12px] bg-accent px-5 font-display text-[16px] font-semibold text-paper-card shadow-[0_3px_0_theme(colors.accent.ink)] transition-[transform,box-shadow] hover:bg-accent-ink active:translate-y-[2px] active:shadow-[0_1px_0_theme(colors.accent.ink)] disabled:opacity-60"
    >
      <SketchOutline seed={`studio-${seed}`} />
      {children}
    </button>
  );
}
