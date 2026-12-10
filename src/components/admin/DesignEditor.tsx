"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { designKinds, type DesignKind, type DesignPiece } from "@/data/portfolio";
import { normalizeDesign, type DesignSetting } from "@/lib/content";
import { useAdmin } from "./AdminShell";
import { publishChanges, uploadMedia } from "./data";
import { Btn, Card, IconBtn, SelectInput, TextArea, TextInput, Toggle } from "./ui";

/** Reads an uploaded image's real size, so its print keeps its shape on the site. */
function measure(src: string): Promise<{ w: number; h: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ w: img.naturalWidth || 4, h: img.naturalHeight || 5 });
    img.onerror = () => resolve({ w: 4, h: 5 });
    img.src = src;
  });
}

let n = 0;
const newId = () => `d-${Date.now().toString(36)}-${n++}`;

/** Admin: the design work in the Scrapbook section and on /design. Saved as settings.design. */
export function DesignEditor() {
  const { sb } = useAdmin();
  const [pieces, setPieces] = useState<DesignPiece[] | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    sb.from("settings")
      .select("value")
      .eq("key", "design")
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setStatus(`Couldn't load your design work: ${error.message}`);
        setPieces(normalizeDesign((data?.value as DesignSetting | undefined)?.pieces ?? []));
      });
  }, [sb]);

  // a nudge before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = (next: DesignPiece[]) => {
    setPieces(next);
    setDirty(true);
    setStatus("");
  };
  const set = (id: string, patch: Partial<DesignPiece>) => pieces && change(pieces.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  const move = (i: number, by: number) => {
    if (!pieces) return;
    const next = [...pieces];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    change(next);
  };

  const add = async (files: FileList | null) => {
    if (!files?.length || !pieces) return;
    const list = [...files].filter((f) => f.type.startsWith("image/"));
    const added: DesignPiece[] = [];
    const failed: string[] = [];
    for (const [i, file] of list.entries()) {
      setUploading(`Uploading ${i + 1} of ${list.length}…`);
      try {
        const src = await uploadMedia(file, "design");
        const { w, h } = await measure(src);
        added.push({ id: newId(), title: "", kind: "print", client: "", year: "", caption: "", src, w, h, href: "", featured: false });
      } catch (e) {
        failed.push(`${file.name} (${e instanceof Error ? e.message : "upload failed"})`);
      }
    }
    setUploading("");
    if (input.current) input.current.value = "";
    // new pieces go at the top, where you'll fill them in
    if (added.length) change([...added, ...pieces]);
    if (failed.length) setStatus(`Couldn't upload: ${failed.join(", ")}`);
  };

  const save = async () => {
    if (!pieces) return;
    setBusy(true);
    setStatus("");
    const value: DesignSetting = { pieces };
    const { error } = await sb.from("settings").upsert({ key: "design", value });
    if (error) {
      setBusy(false);
      return setStatus(`Not saved: ${error.message}. Your changes are still here, so try again.`);
    }
    const live = await publishChanges();
    setBusy(false);
    setDirty(false);
    setStatus(live ? "Saved. It's live on the site." : "Saved. The site will catch up within the hour.");
  };

  const kinds = designKinds.map((k) => ({ value: k.id, label: k.label }));
  const homeCount = pieces?.filter((d) => d.featured).length ?? 0;

  return (
    <div className="space-y-6 pb-24">
      <div>
        <p className="font-hand text-[24px] font-semibold text-crimson">Taped into the scrapbook</p>
        <h1 className="font-display text-[34px] font-semibold leading-tight">Design work</h1>
        <p className="mt-2 max-w-2xl text-[15px] font-medium text-ink-graphite">
          Flyers, posters, social media graphics and app screens. The Scrapbook section on the home page, the Design page and the Design link in the menu appear once
          there&apos;s at least one piece saved here.
        </p>
      </div>

      <Card title="Add designs" desc="Drop one or several images. Big files are shrunk to 2400px and saved as WebP, so the site stays fast.">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            add(e.dataTransfer.files);
          }}
          className="rounded-2xl border border-dashed border-rule-strong bg-white p-3"
        >
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={Boolean(uploading) || !pieces}
            className="flex w-full flex-col items-center gap-2 rounded-xl px-4 py-8 text-center text-ink-muted transition hover:bg-paper-tint"
          >
            {uploading ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <ImagePlus className="size-6" aria-hidden />}
            <span className="text-[14px] font-bold text-ink" aria-live="polite">
              {uploading || "Click or drop images here"}
            </span>
          </button>
          <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => add(e.target.files)} />
        </div>
      </Card>

      {pieces === null ? (
        <p className="font-hand text-2xl text-ink-muted">Opening the scrapbook…</p>
      ) : pieces.length === 0 ? (
        <p className="rounded-[20px] border border-dashed border-rule-strong p-8 text-center text-[15px] font-medium text-ink-muted">
          Nothing here yet. Add your first design above, give it a title and a type, then save.
        </p>
      ) : (
        <ol className="space-y-4">
          {pieces.map((d, i) => (
            <li key={d.id}>
              <Card
                title={d.title || "Untitled design"}
                aside={
                  <div className="flex gap-1">
                    <IconBtn label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                      <ArrowUp className="size-4" aria-hidden />
                    </IconBtn>
                    <IconBtn label="Move down" disabled={i === pieces.length - 1} onClick={() => move(i, 1)}>
                      <ArrowDown className="size-4" aria-hidden />
                    </IconBtn>
                    <IconBtn label="Remove" danger onClick={() => confirm(`Remove “${d.title || "this design"}”?`) && change(pieces.filter((x) => x.id !== d.id))}>
                      <Trash2 className="size-4" aria-hidden />
                    </IconBtn>
                  </div>
                }
              >
                <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.src} alt="" className="w-40 rounded-lg bg-paper-deep object-contain" style={{ aspectRatio: `${d.w} / ${d.h}` }} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextInput label="Title" value={d.title} onChange={(title) => set(d.id, { title })} placeholder="OTA FEST 2025 flyer" maxLength={80} />
                    <SelectInput<DesignKind> label="Type" value={d.kind} options={kinds} onChange={(kind) => set(d.id, { kind })} />
                    <TextInput label="Who it was for" hint="Leave empty for your own work." value={d.client} onChange={(client) => set(d.id, { client })} maxLength={60} />
                    <TextInput label="Year" value={d.year} onChange={(year) => set(d.id, { year: year.replace(/[^\d]/g, "").slice(0, 4) })} inputMode="numeric" placeholder="2025" />
                    <TextArea className="sm:col-span-2" label="One line about it (optional)" value={d.caption} onChange={(caption) => set(d.id, { caption })} rows={2} />
                    <TextInput className="sm:col-span-2" label="Link (optional)" hint="The live post, a Figma file or a Behance page." value={d.href} onChange={(href) => set(d.id, { href: href.trim() })} placeholder="https://" />
                    <div className="sm:col-span-2">
                      <Toggle label="Show on the home page" hint={homeCount ? "Up to 6. Marked pieces show first, in this order." : "When none are marked, the first 6 show."} checked={d.featured} onChange={(featured) => set(d.id, { featured })} />
                    </div>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ol>
      )}

      {/* the save bar stays in reach while you scroll through a long list */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-end gap-3 px-4 py-3 sm:px-6">
          <p role="status" className="mr-auto text-[14px] font-bold text-ink-graphite">
            {status || (dirty ? "You have unsaved changes." : "")}
          </p>
          <Btn busy={busy} disabled={!dirty} onClick={save}>
            Save design work
          </Btn>
        </div>
      </div>
    </div>
  );
}
