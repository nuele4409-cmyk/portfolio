import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { DesignBoard } from "@/components/design/DesignBoard";
import { ClosingCTA } from "@/components/sections/ClosingCTA";
import { getDesignWork } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { designMeta } from "./meta";

export const metadata: Metadata = pageMeta({ ...designMeta, path: "/design" });

export default async function DesignPage() {
  const pieces = await getDesignWork();
  // nothing published yet: the menu doesn't link here either
  if (!pieces.length) notFound();
  return (
    <>
      <section className="container pb-16 pt-16 sm:pt-24">
        <SectionHeader eyebrow="My design work" headline="Everything I've designed." sub="Filter by type, or tap any piece to see it up close." />
        <div className="mt-12">
          <DesignBoard pieces={pieces} filters />
        </div>
      </section>
      <ClosingCTA />
    </>
  );
}
