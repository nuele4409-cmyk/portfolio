import { Hero } from "@/components/sections/Hero";
import { LogoMarquee } from "@/components/sections/LogoMarquee";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { Proof } from "@/components/sections/Proof";
import { Services } from "@/components/sections/Services";
import { Toolkit } from "@/components/sections/Toolkit";
import { Principles } from "@/components/sections/Principles";
import { Testimonials } from "@/components/sections/Testimonials";
import { ClosingCTA } from "@/components/sections/ClosingCTA";
import { RuledDivider } from "@/components/ui/SectionHeader";
import { getMedia } from "@/lib/content";

export default async function HomePage() {
  const media = await getMedia();
  return (
    <>
      <Hero portrait={media.portrait} resumeUrl={media.resumeUrl} />
      <LogoMarquee />
      <FeaturedProjects />
      <RuledDivider index="02" label="Proof" />
      <Proof />
      <RuledDivider index="03" label="Services" />
      <Services />
      <RuledDivider index="04" label="Toolkit" />
      <Toolkit />
      <Principles />
      <RuledDivider index="06" label="Testimonials" />
      <Testimonials />
      <ClosingCTA />
    </>
  );
}
