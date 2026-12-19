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
        "group inline-flex h-14 items-center gap-3 rounded-[14px] border-[1.5px] border-accent bg-paper-card/70 pl-6 pr-4 text-accent shadow-[0_3px_0_rgba(31,58,138,0.85)] transition-[transform,box-shadow,background-color] duration-200 ease-editorial hover:bg-paper-card active:translate-y-[2px] active:shadow-[0_1px_0_rgba(31,58,138,0.85)]",
        className,
      )}
      aria-label={`${label}: ${email}`}
    >
      <span className="min-w-0 truncate text-[16px] font-bold">{email}</span>
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent/10 transition-colors group-hover:bg-accent group-hover:text-paper-card">
        {copied ? <Check aria-hidden className="size-3.5" strokeWidth={2.25} /> : <Copy aria-hidden className="size-3.5" strokeWidth={1.75} />}
      </span>
    </button>
  );
}
