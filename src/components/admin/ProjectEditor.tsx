"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Platform, Project, ProjectCategory, ProjectVisual } from "@/data/portfolio";
import { normalizeProject } from "@/lib/content";
import { Device } from "@/components/mockups/ProjectVisual";
import { cn } from "@/lib/utils";
import { useAdmin } from "./AdminShell";
import { publishChanges, slugify } from "./data";
import { Btn, Card, ColorInput, Field, ListEditor, SelectInput, TextArea, TextInput, Toggle, UploadField, inputCls } from "./ui";

const CATEGORY_LABEL: Record<ProjectCategory, string> = { mobile: "Mobile app", web: "Website", system: "Design system" };
const SCREENS: { value: ProjectVisual["screen"]; label: string }[] = [
  { value: "finance", label: "Finance app" },
  { value: "fitness", label: "Fitness app" },
  { value: "landing", label: "Landing page" },
  { value: "editorial", label: "Editorial site" },
  { value: "dashboard", label: "Dashboard" },
  { value: "tokens", label: "Design tokens" },
  { value: "campus", label: "Social feed app (phone)" },
  { value: "exam", label: "Exam / quiz app (phone)" },
  { value: "ledger", label: "Wallet / ledger (browser)" },
  { value: "voting", label: "Voting & tickets (browser)" },
  { value: "support", label: "Help & support site (browser)" },
  { value: "sketch", label: "Pencil sketch (until there's a screenshot)" },
];
const PLATFORM_KINDS: { value: Platform["kind"]; label: string }[] = [
  { value: "appstore", label: "App Store" },
  { value: "playstore", label: "Google Play" },
  { value: "web", label: "Website" },
  { value: "figma", label: "Figma" },
];

const blank = (): Project => normalizeProject({ slug: "", title: "", category: "mobile", categoryLabel: "Mobile app", featured: false, visual: { kind: "phone", screen: "finance", palette: { bg: "#FFFFFF", surface: "#F6F1E6", brand: "#1F3A8A", ink: "#1E1E1E", soft: "#DCE5F7" } } as ProjectVisual });

export function ProjectEditor({ id }: { id: string }) {
  const { sb } = useAdmin();
  const router = useRouter();
  const isNew = id === "new";
  const [p, setP] = useState<Project | null>(isNew ? blank() : null);
  const [published, setPublished] = useState(true);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const saved = useRef<string>("");

  useEffect(() => {
    if (isNew) return;
    sb.from("projects")
      .select("slug,published,data")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error) return setStatus({ tone: "error", text: error.message });
        setP(normalizeProject({ ...(data.data as Project), slug: data.slug }));
        setPublished(data.published);
      });
  }, [sb, id, isNew]);

  // warn before leaving with unsaved changes
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const update = useCallback((fn: (d: Project) => Project) => {
    setP((cur) => (cur ? fn(cur) : cur));
    setDirty(true);
    setStatus(null);
  }, []);
  const set = <K extends keyof Project>(k: K, v: Project[K]) => update((d) => ({ ...d, [k]: v }));
  const setCs = <K extends keyof Project["caseStudy"]>(k: K, v: Project["caseStudy"][K]) => update((d) => ({ ...d, caseStudy: { ...d.caseStudy, [k]: v } }));
  const setVisual = <K extends keyof ProjectVisual>(k: K, v: ProjectVisual[K]) => update((d) => ({ ...d, visual: { ...d.visual, [k]: v } }));

  const save = useCallback(async () => {
    if (!p) return;
    const slug = slugify(p.slug || p.title);
    if (!p.title.trim()) return setStatus({ tone: "error", text: "Give the project a title first." });
    if (!slug) return setStatus({ tone: "error", text: "The link name (slug) can't be empty." });
    setBusy(true);
    const data = { ...p, slug, title: p.title.trim() };
    let error;
    let newId = id;
    if (isNew) {
      const { data: last } = await sb.from("projects").select("position").order("position", { ascending: false }).limit(1).maybeSingle();
      const res = await sb.from("projects").insert({ slug, published, data, position: (last?.position ?? -1) + 1 }).select("id").single();
      error = res.error;
      newId = res.data?.id;
    } else {
      ({ error } = await sb.from("projects").update({ slug, published, data }).eq("id", id));
    }
    if (error) {
      setBusy(false);
      return setStatus({ tone: "error", text: error.code === "23505" ? `Another project already uses the link /work/${slug}.` : error.message });
    }
    const live = await publishChanges();
    setBusy(false);
    setDirty(false);
    setP(data);
    saved.current = slug;
    setStatus({ tone: "ok", text: live ? (published ? "Saved. It's live on the site." : "Saved (hidden from the site).") : "Saved. The site will catch up within the hour." });
    if (isNew && newId) router.replace(`/admin/projects/${newId}`);
  }, [p, id, isNew, published, sb, router]);

  // ⌘/Ctrl + S
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [save]);

  const remove = async () => {
    if (!confirm(`Delete "${p?.title}"? This can't be undone.`)) return;
    setBusy(true);
    const { error } = await sb.from("projects").delete().eq("id", id);
    if (error) {
      setBusy(false);
      return setStatus({ tone: "error", text: error.message });
    }
    await publishChanges();
    setDirty(false);
    router.push("/admin/projects");
  };

  const preview = useMemo(() => (p ? normalizeProject({ ...p, slug: p.slug || "preview" }) : null), [p]);

  if (!p || !preview) return <p className="font-hand text-2xl text-ink-muted">{status?.text ?? "Loading…"}</p>;
  const cs = p.caseStudy;
  const folder = `projects/${p.slug || "new"}`;

  return (
    <div className="pb-24">
      <Link href="/admin/projects" className="inline-flex items-center gap-1.5 text-[14px] font-bold text-ink-graphite hover:text-accent">
        <ArrowLeft className="size-4" aria-hidden /> All projects
      </Link>
      <h1 className="mt-3 font-display text-[34px] font-semibold leading-tight">{isNew ? "New project" : p.title || "Untitled"}</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          {/* ── Basics ── */}
          <Card title="The basics" desc="What shows on the project card on the home page and /work.">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                label="Title"
                value={p.title}
                onChange={(v) => update((d) => ({ ...d, title: v, slug: slugTouched ? d.slug : slugify(v) }))}
                placeholder="e.g. INSIDE!"
              />
              <TextInput
                label="Link name"
                hint={<>Page address: /work/{p.slug || "…"}</>}
                value={p.slug}
                onChange={(v) => {
                  setSlugTouched(true);
                  set("slug", slugify(v));
                }}
              />
              <SelectInput
                label="Type"
                value={p.category}
                options={[
                  { value: "mobile", label: "Mobile app" },
                  { value: "web", label: "Website" },
                  { value: "system", label: "Design system" },
                ]}
                onChange={(v) =>
                  update((d) => ({
                    ...d,
                    category: v,
                    categoryLabel: Object.values(CATEGORY_LABEL).includes(d.categoryLabel) ? CATEGORY_LABEL[v] : d.categoryLabel,
                    visual: { ...d.visual, kind: v === "mobile" ? "phone" : d.visual.kind === "phone" ? "browser" : d.visual.kind },
                  }))
                }
              />
              <TextInput label="Type label" hint="Shown above the title, e.g. “Mobile app” or “Fintech · Web app”." value={p.categoryLabel} onChange={(v) => set("categoryLabel", v)} />
              <TextInput label="Year" value={p.year} onChange={(v) => set("year", v)} inputMode="numeric" />
              <TextInput label="Your role" value={p.role} onChange={(v) => set("role", v)} placeholder="Lead product designer & engineer" />
              <TextArea className="sm:col-span-2" label="Summary" hint="About two lines: the problem and the outcome." value={p.summary} onChange={(v) => set("summary", v)} />
              <Field label="Key numbers" hint="One or two hard results, e.g. “3× faster invoicing”." className="sm:col-span-2">
                <ListEditor
                  items={p.metrics}
                  onChange={(v) => set("metrics", v)}
                  make={() => ""}
                  max={3}
                  addLabel="Add a number"
                  render={(m, setM) => <input className={inputCls} value={m} onChange={(e) => setM(e.target.value)} aria-label="Metric" />}
                />
              </Field>
              <TextInput className="sm:col-span-2" label="Margin note (optional)" hint="A tiny handwritten note beside the visual. Best on one project only." value={p.annotation ?? ""} onChange={(v) => set("annotation", v || undefined)} />
              <div className="flex flex-wrap gap-6 sm:col-span-2">
                <Toggle label="Show on the site" hint="Off = saved but hidden" checked={published} onChange={(v) => { setPublished(v); setDirty(true); }} />
                <Toggle label="Star for the home page" hint="Up to 3 starred projects show there" checked={p.featured} onChange={(v) => set("featured", v)} />
              </div>
            </div>
          </Card>

          {/* ── Cover visual ── */}
          <Card title="Cover visual" desc="The device on the project card and at the top of the case study.">
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectInput
                label="Frame"
                value={p.visual.kind}
                options={[
                  { value: "phone", label: "Phone" },
                  { value: "browser", label: "Browser window" },
                  { value: "system", label: "Browser (design system)" },
                ]}
                onChange={(v) => setVisual("kind", v)}
              />
              <SelectInput label="Drawn screen (if no screenshot)" value={p.visual.screen} options={SCREENS} onChange={(v) => setVisual("screen", v)} />
              <UploadField
                className="sm:col-span-2"
                label="Screenshot"
                hint={p.visual.kind === "phone" ? "A phone screenshot, tall (about 9:19.5). It replaces the drawn screen." : "A desktop screenshot, wide (about 16:10). It replaces the drawn screen."}
                value={p.visual.image}
                onChange={(v) => setVisual("image", v || undefined)}
                folder={folder}
                aspect={p.visual.kind === "phone" ? "aspect-[9/19.5] w-24" : "aspect-[16/10]"}
              />
              <div className="grid grid-cols-2 gap-3 sm:col-span-2 sm:grid-cols-5">
                {(["bg", "surface", "brand", "ink", "soft"] as const).map((k) => (
                  <ColorInput
                    key={k}
                    label={{ bg: "Background", surface: "Cards", brand: "Brand", ink: "Text", soft: "Soft tint" }[k]}
                    value={p.visual.palette[k]}
                    onChange={(v) => setVisual("palette", { ...p.visual.palette, [k]: v })}
                  />
                ))}
              </div>
            </div>
          </Card>

          {/* ── Links ── */}
          <Card title="Where to find it" desc="Store and website badges on the case study.">
            <div className="mb-5 grid gap-4 sm:grid-cols-3">
              <TextInput label="Status (optional)" hint="A small chip, e.g. Public beta, Live prototype." value={p.status ?? ""} onChange={(v) => set("status", v || undefined)} />
              <TextInput label="App Store link" hint="Leave empty until it's live." value={p.appStoreUrl ?? ""} onChange={(v) => set("appStoreUrl", v.trim())} />
              <TextInput label="Google Play link" hint="Leave empty until it's live." value={p.playStoreUrl ?? ""} onChange={(v) => set("playStoreUrl", v.trim())} />
            </div>
            <ListEditor
              items={p.platforms}
              onChange={(v) => set("platforms", v)}
              make={(): Platform => ({ kind: "web", label: "Visit website", href: "https://" })}
              addLabel="Add a link"
              empty="No links yet."
              render={(pl, setPl) => (
                <div className="grid gap-3 sm:grid-cols-[150px_1fr_1.4fr]">
                  <select className={inputCls} value={pl.kind} onChange={(e) => setPl({ ...pl, kind: e.target.value as Platform["kind"] })} aria-label="Kind">
                    {PLATFORM_KINDS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <input className={inputCls} value={pl.label} onChange={(e) => setPl({ ...pl, label: e.target.value })} placeholder="Label" aria-label="Label" />
                  <input className={inputCls} value={pl.href} onChange={(e) => setPl({ ...pl, href: e.target.value })} placeholder="https://…" aria-label="Link" type="url" />
                </div>
              )}
            />
          </Card>

          {/* ── Case study ── */}
          <Card title="Case study: overview" desc="The header and the spec table of the case study page.">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput className="sm:col-span-2" label="Tagline" hint="One big sentence under the title." value={cs.tagline} onChange={(v) => setCs("tagline", v)} />
              <TextInput label="Timeline" value={cs.timeline} onChange={(v) => setCs("timeline", v)} placeholder="12 weeks · 2025" />
              <TextInput label="Team" value={cs.team} onChange={(v) => setCs("team", v)} placeholder="Me + 1 engineer + founder" />
              <TextInput
                className="sm:col-span-2"
                label="Tools"
                hint="Separate with commas."
                value={cs.tools.join(", ")}
                onChange={(v) => setCs("tools", v.split(",").map((t) => t.trimStart()))}
              />
            </div>
          </Card>

          <Card title="01 · The problem" desc="The first paragraph is shown large; the rest as normal text.">
            <ListEditor
              items={cs.problem}
              onChange={(v) => setCs("problem", v)}
              make={() => ""}
              addLabel="Add a paragraph"
              empty="No paragraphs yet: this chapter is hidden until you add one."
              render={(t, setT, i) => <textarea className={cn(inputCls, "resize-y")} rows={i === 0 ? 2 : 3} value={t} onChange={(e) => setT(e.target.value)} aria-label={`Paragraph ${i + 1}`} />}
            />
          </Card>

          <Card title="02 · Working it out" desc="An intro, then lettered notes (A, B, C…). The wireframe ↔ shipped slider is added automatically.">
            <TextArea label="Intro" value={cs.exploration.intro} onChange={(v) => setCs("exploration", { ...cs.exploration, intro: v })} />
            <div className="mt-4">
              <ListEditor
                items={cs.exploration.notes}
                onChange={(v) => setCs("exploration", { ...cs.exploration, notes: v })}
                make={() => ({ title: "", body: "" })}
                addLabel="Add a note"
                render={(n, setN) => <TitleBody value={n} onChange={setN} />}
              />
            </div>
          </Card>

          <Card title="In pictures (optional)" desc="Extra screenshots or photos, shown as pinned prints in their own chapter. Drop several at once.">
            <GalleryEditor items={cs.gallery ?? []} onChange={(v) => setCs("gallery", v)} folder={folder} />
          </Card>

          <Card title="Decisions that mattered">
            <ListEditor items={cs.decisions} onChange={(v) => setCs("decisions", v)} make={() => ({ title: "", body: "" })} addLabel="Add a decision" empty="No decisions yet: this chapter is hidden until you add one." render={(n, setN) => <TitleBody value={n} onChange={setN} />} />
          </Card>

          <Card title="What changed">
            <ListEditor
              items={cs.results}
              onChange={(v) => setCs("results", v)}
              make={() => ({ value: "", label: "" })}
              addLabel="Add a result"
              render={(r, setR) => (
                <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
                  <input className={inputCls} value={r.value} onChange={(e) => setR({ ...r, value: e.target.value })} placeholder="e.g. 3×" aria-label="Value" />
                  <input className={inputCls} value={r.label} onChange={(e) => setR({ ...r, label: e.target.value })} placeholder="faster invoicing" aria-label="Label" />
                </div>
              )}
            />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <TextArea className="sm:col-span-2" label="Client quote (optional)" value={cs.quote?.text ?? ""} onChange={(v) => setCs("quote", { author: cs.quote?.author ?? "", role: cs.quote?.role ?? "", text: v })} />
              <TextInput label="Who said it" value={cs.quote?.author ?? ""} onChange={(v) => setCs("quote", { text: cs.quote?.text ?? "", role: cs.quote?.role ?? "", author: v })} />
              <TextInput label="Their role" value={cs.quote?.role ?? ""} onChange={(v) => setCs("quote", { text: cs.quote?.text ?? "", author: cs.quote?.author ?? "", role: v })} />
            </div>
          </Card>

          {!isNew && (
            <div className="flex justify-end">
              <Btn variant="danger" onClick={remove} disabled={busy}>
                Delete this project
              </Btn>
            </div>
          )}
        </div>

        {/* ── Preview ── */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="grid-mat flex min-h-[340px] items-center justify-center rounded-[20px] p-6">
            <Device project={preview} className={p.visual.kind === "phone" ? "w-[170px]" : "w-full"} />
          </div>
          <p className="mt-2 text-center text-[13px] font-semibold text-ink-muted">Cover preview</p>
        </aside>
      </div>

      {/* ── Save bar ── */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-end gap-3 px-4 py-3 sm:px-6">
          {status && <p className={cn("mr-auto text-[14px] font-bold", status.tone === "error" ? "text-crimson" : "text-[#2F6B3A]")}>{status.text}</p>}
          {!status && dirty && <p className="mr-auto text-[14px] font-semibold text-ink-muted">Unsaved changes</p>}
          {!isNew && published && !dirty && (
            <a href={`/work/${p.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[14px] font-bold text-ink-graphite hover:text-accent">
              View on site <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
          <Btn onClick={save} busy={busy} className="h-11 px-6 text-[15px]">
            {isNew ? "Create project" : "Save"}
          </Btn>
        </div>
      </div>
    </div>
  );
}

function TitleBody({ value, onChange }: { value: { title: string; body: string }; onChange: (v: { title: string; body: string }) => void }) {
  return (
    <div className="grid gap-2">
      <input className={cn(inputCls, "font-bold")} value={value.title} onChange={(e) => onChange({ ...value, title: e.target.value })} placeholder="Title" aria-label="Title" />
      <textarea className={cn(inputCls, "resize-y")} rows={2} value={value.body} onChange={(e) => onChange({ ...value, body: e.target.value })} placeholder="A sentence or two" aria-label="Text" />
    </div>
  );
}

function GalleryEditor({ items, onChange, folder }: { items: { src: string; caption?: string }[]; onChange: (v: { src: string; caption?: string }[]) => void; folder: string }) {
  return (
    <div className="space-y-4">
      <MultiUpload folder={folder} onUploaded={(urls) => onChange([...items, ...urls.map((src) => ({ src, caption: "" }))])} />
      <ListEditor
        items={items}
        onChange={onChange}
        make={() => ({ src: "", caption: "" })}
        addLabel="Add an empty slot"
        render={(g, setG) => (
          <div className="flex flex-wrap items-start gap-3">
            {g.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={g.src} alt="" className="h-24 w-32 rounded-lg bg-paper-deep object-cover" />
            ) : (
              <UploadField label="Image" value="" onChange={(src) => setG({ ...g, src })} folder={folder} className="w-full" />
            )}
            <input className={cn(inputCls, "min-w-[200px] flex-1")} value={g.caption ?? ""} onChange={(e) => setG({ ...g, caption: e.target.value })} placeholder="Handwritten caption (optional)" aria-label="Caption" />
          </div>
        )}
      />
    </div>
  );
}

function MultiUpload({ folder, onUploaded }: { folder: string; onUploaded: (urls: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    const { uploadMedia } = await import("./data");
    const urls: string[] = [];
    setError("");
    for (const [i, f] of [...files].entries()) {
      setBusy(`Uploading ${i + 1} of ${files.length}…`);
      try {
        urls.push(await uploadMedia(f, folder));
      } catch (e) {
        setError(`${f.name}: ${e instanceof Error ? e.message : "failed"}`);
      }
    }
    setBusy("");
    if (input.current) input.current.value = "";
    if (urls.length) onUploaded(urls);
  };
  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        pick(e.dataTransfer.files);
      }}
    >
      <Btn variant="gold" busy={Boolean(busy)} onClick={() => input.current?.click()}>
        {busy || "Upload pictures"}
      </Btn>
      <span className="ml-3 text-[13px] font-medium text-ink-muted">or drop them here</span>
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => pick(e.target.files)} />
      {error && <p className="mt-2 text-[13px] font-bold text-crimson">{error}</p>}
    </div>
  );
}
