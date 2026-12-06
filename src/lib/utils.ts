import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** Teach tailwind-merge our custom type scale, so `text-display-lg` isn't mistaken for a colour. */
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["display-xl", "display-lg", "display-md"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "3" -> "03" */
export const pad = (n: number) => String(n).padStart(2, "0");

export const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href);
