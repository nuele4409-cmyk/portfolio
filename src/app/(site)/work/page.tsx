import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { WorkGallery } from "@/components/work/WorkGallery";
import { ClosingCTA } from "@/components/sections/ClosingCTA";
import { getProjects } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { workMeta } from "./meta";

export const metadata: Metadata = pageMeta({ ...workMeta, path: "/work" });

export default async function WorkPage() {
  const projects = await getProjects();
  return (
    <>
      <section className="container pb-16 pt-16 sm:pt-24">
        <SectionHeader
          index="01"
          eyebrow="My work"
          headline={
            <>
              Everything I&apos;ve worked on.
            </>
          }
          sub="Filter by type, or open any project to read how it came together."
        />
        <div className="mt-12">
          <WorkGallery projects={projects} />
        </div>
      </section>
      <ClosingCTA />
    </>
  );
}
