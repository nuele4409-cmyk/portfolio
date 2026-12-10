import { site } from "@/data/portfolio";
import { ogCard, ogSize, words } from "@/lib/og-card";
import { designMeta } from "./meta";

export const alt = `Design work by ${site.nickname} (${site.name})`;
export const size = ogSize;
export const contentType = "image/jpeg";

/** Design page card. */
export default async function OG() {
  return ogCard({
    tag: "My design work",
    headline: [...words("Everything I've"), ...words("designed.", true)],
    sub: designMeta.description,
    path: "/design",
  });
}
