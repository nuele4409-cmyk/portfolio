"use client";

import { supabase } from "@/lib/supabase/browser";
import { MEDIA_BUCKET } from "@/lib/supabase/config";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
export { slugify };

/** Big photos are shrunk to ≤2400px and saved as WebP before upload (keeps the site fast). */
async function shrink(file: File): Promise<{ blob: Blob; ext: string; type: string }> {
  const passthrough = { blob: file as Blob, ext: (file.name.split(".").pop() || "bin").toLowerCase(), type: file.type };
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return passthrough; // svg, gif, avif, pdf: as they are
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.86));
    if (!blob || blob.size >= file.size) return passthrough;
    return { blob, ext: "webp", type: "image/webp" };
  } catch {
    return passthrough;
  }
}

export async function uploadMedia(file: File, folder: string): Promise<string> {
  const sb = supabase();
  if (!sb) throw new Error("Supabase isn't connected yet");
  if (file.size > 15 * 1024 * 1024) throw new Error("That file is over 15 MB");
  const { blob, ext, type } = await shrink(file);
  const name = slugify(file.name.replace(/\.[^.]+$/, "")) || "file";
  const path = `${folder}/${Date.now().toString(36)}-${name}.${ext}`;
  const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: type, cacheControl: "31536000", upsert: false });
  if (error) throw new Error(error.message);
  return sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Tell the live site to pick up the change (checked server-side against the admin list). */
export async function publishChanges(): Promise<boolean> {
  const sb = supabase();
  const token = (await sb?.auth.getSession())?.data.session?.access_token;
  if (!token) return false;
  const res = await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => null);
  return Boolean(res?.ok);
}
