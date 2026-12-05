import { Award, GraduationCap, Rocket, Users } from "lucide-react";
import { proof, proofSection } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";
import { Tape } from "@/components/ui/Tape";

const icons = { award: Award, rocket: Rocket, graduation: GraduationCap, users: Users } as const;
const tilts = ["hover:-rotate-1", "hover:rotate-1", "hover:rotate-[0.8deg]", "hover:-rotate-[0.8deg]"];

export function Proof() {
  return (
    <section aria-labelledby="proof-title" className="relative py-24 sm:py-28">
      <div className="container">
        <SectionHeader id="proof-title" index="02" eyebrow={proofSection.eyebrow} headline={proofSection.headline} sub={proofSection.sub} />
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {proof.map((item, i) => {
            const Icon = icons[item.icon as keyof typeof icons] ?? Award;
            return (
              <Reveal as="li" key={item.title} delay={i * 0.06} className={cn(i === 0 && "lg:col-span-2", i === 3 && "lg:col-span-2", "h-full")}>
                <div
                  className={cn(
                    "index-card relative flex h-full flex-col justify-between gap-10 overflow-visible p-6 transition-transform duration-300 ease-editorial hover:-translate-y-1 sm:p-7",
                    tilts[i % tilts.length],
                  )}
                >
                  {/* pin hole / punch detail */}
                  <Tape className="-top-2 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-4deg]" />
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-full bg-accent text-gold">
                      <Icon aria-hidden className="size-5" strokeWidth={1.5} />
                    </span>
                    <span className="font-display text-[15px] font-semibold uppercase tracking-[0.06em] text-crimson">
                      {item.stamp}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold sm:text-[28px]">{item.title}</h3>
                    <p className="mt-2 text-[16px] font-medium leading-relaxed text-ink-graphite">{item.detail}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
