/**
 * Turning a post into PNGs: wait for the fonts and every image, then draw the canvas at 2×.
 */
import { domToJpeg, domToPng } from "modern-screenshot";
import type { Post } from "./model";
import { SIZES } from "./model";

/** Every face and weight the templates use, plus the 𓃵 glyph in the signature. */
async function fontsReady() {
  const css = getComputedStyle(document.documentElement);
  const fam = (v: string) => css.getPropertyValue(v).trim();
  const display = fam("--font-display");
  const body = fam("--font-body");
  const hand = fam("--font-hand");
  const loads = [
    display && `600 64px ${display}`,
    display && `700 32px ${display}`,
    body && `600 32px ${body}`,
    body && `700 32px ${body}`,
    hand && `600 40px ${hand}`,
  ].filter(Boolean) as string[];
  await Promise.all([...loads.map((f) => document.fonts.load(f).catch(() => [])), document.fonts.load("16px Glyph", "𓃵").catch(() => [])]);
  await document.fonts.ready;
}

async function imagesReady(node: HTMLElement) {
  const imgs = Array.from(node.querySelectorAll("img"));
  await Promise.all(imgs.map((img) => (img.complete && img.naturalWidth ? img.decode().catch(() => {}) : new Promise((r) => ((img.onload = r), (img.onerror = r))))));
}

const frames = (n = 2) => new Promise<void>((r) => {
  const step = (i: number) => (i <= 0 ? r() : requestAnimationFrame(() => step(i - 1)));
  step(n);
});

/** Waits until the canvas has settled: fonts in, images decoded, headlines fitted. */
export async function settle(node: HTMLElement) {
  await fontsReady();
  await imagesReady(node);
  await frames(3);
}

/**
 * PNG is the default (sharpest). The paper grain and cloth make PNGs 5–14 MB at 2×, over the
 * 5 MB X and LinkedIn take, so JPG (same 2× size, quality 0.92, usually under 2 MB) is offered too.
 */
export type Format = "png" | "jpg";

export async function renderImage(node: HTMLElement, post: Post, format: Format = "png"): Promise<string> {
  const size = SIZES[post.size];
  await settle(node);
  const opts = {
    width: size.w,
    height: size.h,
    scale: 2,
    // the preview's safe-area guide never goes into the file
    filter: (n: Node) => !(n instanceof HTMLElement && n.dataset.guide !== undefined),
  };
  return format === "jpg" ? domToJpeg(node, { ...opts, quality: 0.92, backgroundColor: "#F9F8F4" }) : domToPng(node, opts);
}

export const fileName = (post: Post, slide?: number, format: Format = "png") => {
  const { w, h } = SIZES[post.size];
  const n = slide === undefined ? "" : `-${String(slide + 1).padStart(2, "0")}`;
  return `${post.slug || "post"}-${post.template}${n}-${w}x${h}.${format}`;
};

/** "4.2 MB" from a data URL's length. */
export const sizeOf = (url: string) => `${((url.length - url.indexOf(",") - 1) * 0.75 / 1048576).toFixed(1)} MB`;

export function dataUrlBytes(url: string) {
  const bin = atob(url.slice(url.indexOf(",") + 1));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** A finished image, kept as a file so a phone can share it straight into Photos / Gallery. */
export type ReadyImage = { name: string; url: string; file: File };

export function readyImages(urls: string[], names: string[], format: Format): ReadyImage[] {
  const type = format === "jpg" ? "image/jpeg" : "image/png";
  return urls.map((u, i) => {
    const file = new File([dataUrlBytes(u)], names[i], { type });
    return { name: names[i], url: URL.createObjectURL(file), file };
  });
}

/**
 * Phones and tablets: a download there lands in Files (iPhone) or Downloads (Android), not the
 * gallery. Only the share sheet, or pressing and holding an image, puts it in Photos / Gallery.
 */
const PHONE = "(hover: none) and (pointer: coarse)";
export const onPhone = () => typeof window !== "undefined" && window.matchMedia(PHONE).matches;
export const watchPhone = (change: () => void) => {
  const m = window.matchMedia(PHONE);
  m.addEventListener("change", change);
  return () => m.removeEventListener("change", change);
};

export const canShareFiles = (files: File[]) => typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files });

export function download(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
