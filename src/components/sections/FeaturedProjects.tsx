import { workSection } from "@/data/portfolio";
import { getProjects } from "@/lib/content";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ButtonLink } from "@/components/ui/Button";
import { ProjectSpread } from "@/components/work/ProjectSpread";

export async function FeaturedProjects() {
  const projects = await getProjects();
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  return (
    <section id="work" aria-labelledby="work-title" className="relative py-12 sm:py-16">
      <div className="container">
        <SectionHeader underline id="work-title" index="01" eyebrow={workSection.eyebrow} headline={workSection.headline} sub={workSection.sub} />
        <div className="mt-14 flex flex-col gap-14 sm:mt-16">
          {featured.map((p, i) => (
            <ProjectSpread key={p.slug} project={p} index={i} note={i === 0} />
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <ButtonLink href="/work" variant="secondary" size="lg">
            View all work
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
