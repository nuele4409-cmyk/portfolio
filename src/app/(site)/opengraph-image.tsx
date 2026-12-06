import { site, hero } from "@/data/portfolio";
import { getMedia } from "@/lib/content";
import { ogCard, ogSize, portraitData, words } from "@/lib/og-card";

export const alt = `${site.nickname} (${site.name}), ${site.role}`;
export const size = ogSize;
export const contentType = "image/jpeg";

/** Home page card: the hero line and the pinned portrait. */
export default async function OG() {
  const media = await getMedia();
  return ogCard({
    tag: site.nickname,
    headline: [...words(hero.lead), { t: hero.highlight, hl: true }, ...words(hero.tail)],
    photo: await portraitData(media.portrait.src),
  });
}
