"use client";

import { useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { uploadMedia } from "./data";

/* Small, plain form kit for /admin. Notebook colours, but built for filling in, not for show. */

export const inputCls =
  "w-full rounded-xl border border-rule-strong bg-white px-3.5 py-2.5 text-[15px] font-medium text-ink outline-none transition placeholder:text-ink-pencil focus:border-accent focus:ring-2 focus:ring-accent/15 disabled:opacity-60";

export function Field({ label, hint, children, className, htmlFor }: { label: string; hint?: React.ReactNode; children: React.ReactNode; className?: string; htmlFor?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-bold uppercase tracking-[0.08em] text-ink-muted">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-[13px] font-medium leading-snug text-ink-muted">{hint}</p>}
    </div>
  );
}

export function TextInput({ label, hint, value, onChange, className, ...rest }: { label: string; hint?: React.ReactNode; value: string; onChange: (v: string) => void; className?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const id = useId();
  return (
    <Field label={label} hint={hint} className={className} htmlFor={id}>
      <input id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={inputCls} {...rest} />
    </Field>
  );
}

export function TextArea({ label, hint, value, onChange, rows = 3, className, placeholder }: { label: string; hint?: React.ReactNode; value: string; onChange: (v: string) => void; rows?: number; className?: string; placeholder?: string }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} className={className} htmlFor={id}>
      <textarea id={id} value={value ?? ""} rows={rows} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "resize-y leading-relaxed")} />
    </Field>
  );
}

export function SelectInput<T extends string>({ label, hint, value, onChange, options, className }: { label: string; hint?: React.ReactNode; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; className?: string }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} className={className} htmlFor={id}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className={cn(inputCls, "cursor-pointer")}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-accent" : "bg-rule-strong")}
      >
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left]", checked ? "left-[22px]" : "left-0.5")} />
      </button>
      <span>
        <span className="block text-[15px] font-bold text-ink">{label}</span>
        {hint && <span className="block text-[13px] font-medium text-ink-muted">{hint}</span>}
      </span>
    </label>
  );
}

export function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <div className="flex items-center gap-2 rounded-xl border border-rule-strong bg-white p-1.5 pr-3">
        <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} className="size-8 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
        <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full min-w-0 bg-transparent text-[14px] font-semibold uppercase text-ink outline-none" aria-label={`${label} hex`} />
      </div>
    </Field>
  );
}

export function Btn({ variant = "primary", className, children, busy, ...rest }: { variant?: "primary" | "ghost" | "danger" | "gold"; busy?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || busy}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-bold transition disabled:cursor-not-allowed disabled:opacity-55",
        variant === "primary" && "bg-accent text-paper-card shadow-[0_2px_0_#14275E] hover:bg-accent-ink",
        variant === "gold" && "bg-gold text-accent-ink shadow-[0_2px_0_#D6A90F] hover:brightness-95",
        variant === "ghost" && "border border-rule-strong bg-white text-ink hover:border-accent/40 hover:bg-paper-tint",
        variant === "danger" && "border border-crimson/30 bg-white text-crimson hover:bg-crimson hover:text-white",
        className,
      )}
    >
      {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function Card({ title, desc, children, className, aside }: { title: string; desc?: React.ReactNode; children: React.ReactNode; className?: string; aside?: React.ReactNode }) {
  return (
    <section className={cn("rounded-[20px] border border-rule bg-paper-card p-5 shadow-paper sm:p-7", className)}>
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[22px] font-semibold leading-tight">{title}</h2>
          {desc && <p className="mt-1 max-w-2xl text-[14px] font-medium text-ink-muted">{desc}</p>}
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

/** Add / remove / reorder a list of anything. */
export function ListEditor<T>({ items, onChange, make, render, addLabel, max, empty }: { items: T[]; onChange: (next: T[]) => void; make: () => T; render: (item: T, set: (v: T) => void, i: number) => React.ReactNode; addLabel: string; max?: number; empty?: string }) {
  const list = items ?? [];
  const move = (i: number, d: number) => {
    const next = [...list];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {list.length === 0 && empty && <p className="rounded-xl border border-dashed border-rule-strong px-4 py-3 text-[14px] font-medium text-ink-muted">{empty}</p>}
      {list.map((item, i) => (
        <div key={i} className="flex gap-2 rounded-2xl border border-rule bg-white/70 p-3">
          <div className="min-w-0 flex-1">{render(item, (v) => onChange(list.map((x, k) => (k === i ? v : x))), i)}</div>
          <div className="flex shrink-0 flex-col gap-1">
            <IconBtn label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
              <ArrowUp className="size-4" />
            </IconBtn>
            <IconBtn label="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)}>
              <ArrowDown className="size-4" />
            </IconBtn>
            <IconBtn label="Remove" danger onClick={() => onChange(list.filter((_, k) => k !== i))}>
              <Trash2 className="size-4" />
            </IconBtn>
          </div>
        </div>
      ))}
      {(!max || list.length < max) && (
        <Btn variant="ghost" onClick={() => onChange([...list, make()])}>
          <Plus className="size-4" aria-hidden />
          {addLabel}
        </Btn>
      )}
    </div>
  );
}

export function IconBtn({ label, danger, className, children, ...rest }: { label: string; danger?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={cn(
        "grid size-8 place-items-center rounded-lg text-ink-muted transition hover:bg-paper-tint hover:text-ink disabled:pointer-events-none disabled:opacity-30",
        danger && "hover:bg-crimson/10 hover:text-crimson",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Upload an image (or PDF) to Supabase Storage; shows a preview and lets you remove/replace it. */
export function UploadField({ label, hint, value, onChange, folder, accept = "image/*", preview = "image", className, aspect = "aspect-[4/3]" }: { label: string; hint?: React.ReactNode; value?: string; onChange: (url: string) => void; folder: string; accept?: string; preview?: "image" | "file"; className?: string; aspect?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await uploadMedia(file, folder));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };
  return (
    <Field label={label} hint={hint} className={className}>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
        className="rounded-2xl border border-dashed border-rule-strong bg-white p-3"
      >
        {value ? (
          <div className="flex flex-wrap items-center gap-4">
            {preview === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt="" className={cn("w-40 rounded-lg bg-paper-deep object-cover", aspect)} />
            ) : (
              <a href={value} target="_blank" rel="noreferrer" className="max-w-full truncate text-[14px] font-bold text-accent underline">
                {value.split("/").pop()}
              </a>
            )}
            <div className="flex gap-2">
              <Btn variant="ghost" busy={busy} onClick={() => input.current?.click()}>
                Replace
              </Btn>
              <Btn variant="danger" onClick={() => onChange("")}>
                <X className="size-4" aria-hidden />
                Remove
              </Btn>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className="flex w-full flex-col items-center gap-2 rounded-xl px-4 py-6 text-center text-ink-muted transition hover:bg-paper-tint">
            {busy ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <ImagePlus className="size-6" aria-hidden />}
            <span className="text-[14px] font-bold text-ink">{busy ? "Uploading…" : "Click or drop a file here"}</span>
          </button>
        )}
        <input ref={input} type="file" accept={accept} className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
      </div>
      {error && <p className="mt-1.5 text-[13px] font-bold text-crimson">{error}</p>}
    </Field>
  );
}
