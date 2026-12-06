import { site } from "@/data/portfolio";
import { ogCard, ogSize, words } from "@/lib/og-card";
import { workMeta } from "./meta";

export const alt = `Work by ${site.nickname} (${site.name})`;
export const size = ogSize;
export const contentType = "image/jpeg";

/** Work page card. */
export default async function OG() {
  return ogCard({
    tag: "My work",
    headline: [...words("Everything I've"), ...words("worked on.", true)],
    sub: workMeta.description,
    path: "/work",
  });
}
