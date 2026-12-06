import type { Metadata } from "next";
import { site } from "@/data/portfolio";

/**
 * Title, description, canonical, Open Graph and X card for one page, so no page inherits
 * another's preview text. The image comes from the route's opengraph-image file.
 */
export function pageMeta({ title, description, path, absolute = false }: { title: string; description: string; path: string; absolute?: boolean }): Metadata {
  const full = absolute ? title : `${title} — ${site.name}`;
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: site.name, locale: "en_US", title: full, description },
    twitter: { card: "summary_large_image", title: full, description },
  };
}
