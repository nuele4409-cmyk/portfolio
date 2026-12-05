import { toolkit, toolkitSection } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";

export function Toolkit() {
  return (
    <section aria-labelledby="toolkit-title" className="relative py-24 sm:py-28">
      <div className="container">
        <SectionHeader id="toolkit-title" index="04" eyebrow={toolkitSection.eyebrow} headline={toolkitSection.headline} />
        <ol className="mt-14 border-t border-ink/80">
          {toolkit.map((row, i) => (
            <Reveal
              as="li"
              key={row.title}
              delay={i * 0.06}
              className="grid gap-5 border-b border-rule py-8 md:grid-cols-[80px_minmax(0,1fr)_minmax(0,1.6fr)] md:items-start md:gap-8"
            >
              <span className="font-mono text-sm text-accent">{row.index}</span>
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">{row.title}</h3>
                <p className="mt-1.5 text-[15px] text-ink-muted">{row.note}</p>
              </div>
              <ul className="flex flex-wrap gap-2">
                {row.tools.map((t) => (
                  <li
                    key={t}
                    className="rounded-full border border-rule-strong bg-paper-card px-3.5 py-2 text-sm font-medium text-ink shadow-[0_1.5px_0_#E5E4DF] transition-[transform,border-color] duration-200 ease-editorial hover:-translate-y-0.5 hover:border-ink/50"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
