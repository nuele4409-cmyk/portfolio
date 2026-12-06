import { workSection } from "@/data/portfolio";
import { getProjects } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ButtonLink } from "@/components/ui/Button";
import { ProjectSpread } from "@/components/work/ProjectSpread";

export async function FeaturedProjects() {
  const projects = await getProjects();
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  return (
    <section id="work" aria-labelledby="work-title" className="relative py-24 sm:py-32">
      <div className="container">
        <SectionHeader id="work-title" index="01" eyebrow={workSection.eyebrow} headline={workSection.headline} sub={workSection.sub} />
        <div className="mt-14 flex flex-col gap-10 sm:mt-20 sm:gap-14">
          {featured.map((p, i) => (
            <ProjectSpread key={p.slug} project={p} index={i} />
          ))}
        </div>
        <div className="mt-16 flex justify-center">
          <ButtonLink href="/work" variant="secondary" size="lg">
            View all work
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
