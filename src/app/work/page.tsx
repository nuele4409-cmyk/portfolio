import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { WorkGallery } from "@/components/work/WorkGallery";
import { ClosingCTA } from "@/components/sections/ClosingCTA";

export const metadata: Metadata = {
  title: "Work",
  description: "Selected mobile apps, websites and design systems — designed, built and shipped.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <section className="container pb-16 pt-16 sm:pt-24">
        <SectionHeader
          index="01"
          eyebrow="The work"
          headline={
            <>
              Every project, <span className="font-serif font-normal italic">filed and indexed.</span>
            </>
          }
          sub="Mobile apps, marketing sites and design systems. Pick a tab, open a case study."
        />
        <div className="mt-12">
          <WorkGallery />
        </div>
      </section>
      <ClosingCTA />
    </>
  );
}
