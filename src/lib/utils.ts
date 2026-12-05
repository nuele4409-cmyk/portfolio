import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "3" -> "03" */
export const pad = (n: number) => String(n).padStart(2, "0");

export const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href);
