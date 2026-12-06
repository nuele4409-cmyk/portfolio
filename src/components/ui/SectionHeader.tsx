import { cn } from "@/lib/utils";
import { DropIn, Reveal, WriteOn } from "./Reveal";
import { ScribbleUnderline } from "./HighlightSwipe";

type Props = {
  /** kept for call-site compatibility; numbers live on project sheets instead */
  index?: string;
  eyebrow: string;
  headline: React.ReactNode;
  sub?: string;
  align?: "left" | "center";
  className?: string;
  id?: string;
  /** "light" for dark surfaces */
  tone?: "ink" | "light";
};

export function SectionHeader({ eyebrow, headline, sub, align = "left", className, id, tone = "ink" }: Props) {
  const light = tone === "light";
  return (
    <header className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <DropIn>
        <h2 id={id} className={cn("relative inline-block text-display-lg font-semibold", light && "text-[#FFF8E6]", align === "center" && "mx-auto")}>
          <WriteOn>{eyebrow}</WriteOn>
          <ScribbleUnderline delay={1.4} className="absolute -bottom-3 left-0 h-3.5 w-[min(100%,260px)] text-gold" />
        </h2>
      </DropIn>
      <Reveal delay={0.5}>
        <p className={cn("mt-8 max-w-xl text-lg font-bold leading-snug sm:text-xl", light ? "text-[#FFF8E6]" : "text-ink", align === "center" && "mx-auto")}>{headline}</p>
      </Reveal>
      {sub && (
        <Reveal delay={0.7}>
          <p className={cn("mt-3 max-w-xl text-[17px] font-medium leading-relaxed", light ? "text-[#FFF3D1]/80" : "text-ink-graphite", align === "center" && "mx-auto")}>{sub}</p>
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
        <span className="font-hand text-xl text-ink-pencil">p. {index}</span>
        <span className="h-px w-8 bg-rule" />
      </div>
    </div>
  );
}
