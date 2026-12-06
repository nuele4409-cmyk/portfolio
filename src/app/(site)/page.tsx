import { Hero } from "@/components/sections/Hero";
import { LogoMarquee } from "@/components/sections/LogoMarquee";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { Proof } from "@/components/sections/Proof";
import { Services } from "@/components/sections/Services";
import { Testimonials } from "@/components/sections/Testimonials";
import { ClosingCTA } from "@/components/sections/ClosingCTA";
import { RuledDivider } from "@/components/ui/SectionHeader";
import type { Metadata } from "next";
import { site } from "@/data/portfolio";
import { getContact, getMedia } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: `${site.name} — ${site.role}`, description: site.description, path: "/", absolute: true });

export default async function HomePage() {
  const [media, contact] = await Promise.all([getMedia(), getContact()]);
  // Person schema for search engines; sameAs = the social links set in the admin (tracking params stripped)
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    alternateName: "Big NIFS",
    jobTitle: site.role,
    url: site.url,
    worksFor: { "@type": "Organization", name: site.company.name },
    address: { "@type": "PostalAddress", addressLocality: "Ile-Ife", addressCountry: "NG" },
    homeLocation: { "@type": "Place", name: "Ile-Ife, Nigeria" },
    sameAs: contact.socials.map((s) => s.href),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <Hero portrait={media.portrait} resumeUrl={media.resumeUrl} />
      <LogoMarquee />
      <FeaturedProjects />
      <RuledDivider index="02" label="Margin notes" />
      <Proof />
      <RuledDivider index="03" label="Services" />
      <Services />
      <RuledDivider index="04" label="Testimonials" />
      <Testimonials />
      <ClosingCTA />
    </>
  );
}
