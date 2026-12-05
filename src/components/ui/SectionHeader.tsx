import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { SplitEyebrow } from "./SplitEyebrow";

type Props = {
  index: string;
  eyebrow: string;
  headline: React.ReactNode;
  sub?: string;
  align?: "left" | "center";
  className?: string;
  id?: string;
};

export function SectionHeader({ index, eyebrow, headline, sub, align = "left", className, id }: Props) {
  return (
    <header className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <SplitEyebrow index={index} text={eyebrow} className={cn(align === "center" && "justify-center")} />
      <Reveal>
        <h2 id={id} className="mt-5 text-display-lg font-semibold">
          {headline}
        </h2>
      </Reveal>
      {sub && (
        <Reveal delay={0.08}>
          <p className={cn("mt-5 max-w-xl text-lg leading-relaxed text-ink-graphite", align === "center" && "mx-auto")}>
            {sub}
          </p>
        </Reveal>
      )}
    </header>
  );
}

/** Ruled section break — a hairline with a notebook page number:  ─────────────── p. 03 ─ */
export function RuledDivider({ index, className }: { index: string; label?: string; className?: string }) {
  return (
    <div className={cn("container", className)} aria-hidden>
      <div className="flex items-center gap-4">
        <span className="h-px flex-1 bg-rule" />
        <span className="font-mono text-[11px] tracking-[0.14em] text-ink-pencil">p. {index}</span>
        <span className="h-px w-8 bg-rule" />
      </div>
    </div>
  );
}
