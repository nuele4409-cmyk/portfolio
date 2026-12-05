"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "./Toast";

export function CopyEmailButton({ email, className, label = "Copy email" }: { email: string; className?: string; label?: string }) {
  const { show } = useToast();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Fallback for older browsers / insecure contexts
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.setAttribute("readonly", "");
      ta.style.position = "absolute";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    show("Email copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "group inline-flex h-14 items-center gap-3 rounded-full border border-ink/80 bg-paper-card pl-6 pr-5 font-display text-base font-semibold text-ink shadow-[0_2px_0_#141413] transition-[transform,box-shadow,background-color] duration-200 ease-editorial hover:bg-white active:translate-y-[1px] active:shadow-[0_1px_0_#141413]",
        className,
      )}
      aria-label={`${label}: ${email}`}
    >
      <span className="font-mono text-sm font-normal tracking-tight text-ink-graphite">{email}</span>
      <span className="grid size-7 place-items-center rounded-full bg-paper-deep transition-colors group-hover:bg-ink group-hover:text-paper">
        {copied ? <Check aria-hidden className="size-3.5" strokeWidth={2.25} /> : <Copy aria-hidden className="size-3.5" strokeWidth={1.75} />}
      </span>
    </button>
  );
}
