import { site, hero } from "@/data/portfolio";
import { getMedia } from "@/lib/content";
import { ogCard, ogSize, portraitData, words, type OgWord } from "@/lib/og-card";

export const alt = `${site.nickname} (${site.name}), ${site.role}`;
export const size = ogSize;
export const contentType = "image/jpeg";

/** Home page card: the hero line and the pinned portrait. */
export default async function OG() {
  const media = await getMedia();
  return ogCard({
    tag: site.nickname,
    headline: hero.headline.reduce<OgWord[]>((out, h) => {
      const next = words(h.t, h.hl);
      // punctuation right after a highlight ("," ".") sticks to it instead of floating on its own
      if (!h.hl && /^[,.]/.test(h.t) && out.length) out[out.length - 1] = { ...out[out.length - 1], t: out[out.length - 1].t + next.shift()!.t };
      if (h.br && next.length) next[next.length - 1] = { ...next[next.length - 1], br: true };
      return [...out, ...next];
    }, []),
    photo: await portraitData(media.portrait.src),
  });
}
