import { designSection, type DesignPiece } from "@/data/portfolio";
import { homeDesign } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ButtonLink } from "@/components/ui/Button";
import { DesignBoard } from "@/components/design/DesignBoard";

/** Home page: a scrapbook page of prints taped onto a kraft sheet. Not shown until there's work in it. */
export function DesignWork({ pieces }: { pieces: DesignPiece[] }) {
  const shown = homeDesign(pieces);
  if (!shown.length) return null;
  return (
    <section id="design" aria-labelledby="design-title" className="relative py-12 sm:py-16">
      <div className="container">
        <SectionHeader id="design-title" eyebrow={designSection.eyebrow} headline={designSection.headline} sub={designSection.sub} />
        <div className="kraft mt-10 rounded-[28px] px-4 pb-4 pt-8 shadow-paper sm:mt-12 sm:px-10 sm:pb-6 sm:pt-12 lg:-rotate-[0.3deg]">
          <DesignBoard pieces={shown} grid />
        </div>
        <div className="mt-10 flex justify-center">
          <ButtonLink href="/design" variant="secondary" size="lg">
            See all design work
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
