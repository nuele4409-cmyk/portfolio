import { about, site } from "@/data/portfolio";
import { getMedia } from "@/lib/content";
import { ogCard, ogSize, portraitData, words } from "@/lib/og-card";

export const alt = `About ${site.nickname} (${site.name})`;
export const size = ogSize;
export const contentType = "image/jpeg";

/** About page card: the about headline and the pinned portrait. */
export default async function OG() {
  const media = await getMedia();
  const [lead, ...rest] = about.headline.split(",");
  return ogCard({
    tag: "About me",
    headline: [...words(`${lead},`), ...words(rest.join(",").trim(), true)],
    path: "/about",
    photo: await portraitData(media.portrait.src),
  });
}
