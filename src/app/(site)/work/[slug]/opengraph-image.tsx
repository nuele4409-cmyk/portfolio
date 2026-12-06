import { site } from "@/data/portfolio";
import { getProjects } from "@/lib/content";
import { ogCard, ogSize, words } from "@/lib/og-card";

export const alt = `A case study by ${site.nickname} (${site.name})`;
export const size = ogSize;
export const contentType = "image/jpeg";

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

/** One card per case study: its type, title and one-line tagline. */
export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) return ogCard({ tag: "Case study", headline: words("Case study", true), path: "/work" });
  return ogCard({
    tag: p.categoryLabel,
    headline: words(p.title, true),
    sub: p.caseStudy.tagline || p.summary,
    path: `/work/${p.slug}`,
    right: p.status ?? "Case study",
  });
}
