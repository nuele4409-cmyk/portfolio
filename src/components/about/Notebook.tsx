import { cn } from "@/lib/utils";

/** Rule spacing: body copy on the pages uses this line height so it sits on the lines. */
export const LINE = 32;

/**
 * An open, spiral-bound notebook: maroon cloth cover, two ruled pages, rings down the gutter.
 * On small screens the pages stack and the rings move to the top edge (a top-bound notepad).
 */
export function Spread({
  left,
  right,
  pages,
  turn = false,
  className,
  labelledBy,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
  /** page numbers, e.g. [1, 2] */
  pages: [number, number];
  /** right page turns open on load (desktop only, CSS) */
  turn?: boolean;
  className?: string;
  labelledBy?: string;
}) {
  return (
    <article
      aria-labelledby={labelledBy}
      className={cn(
        "cloth relative rounded-[26px] p-2.5 shadow-[0_40px_60px_-34px_rgba(59,26,18,0.7),0_4px_0_rgba(59,26,18,0.25)] after:hidden sm:p-3.5",
        className,
      )}
      style={{ backgroundColor: "#5C1616" }}
    >
      {/* rings across the top on mobile */}
      <Rings className="absolute inset-x-8 -top-3 z-20 flex justify-between lg:hidden" vertical={false} />

      <div className="relative grid lg:grid-cols-2 lg:[perspective:2600px]">
        <Page side="left" number={pages[0]}>
          {left}
        </Page>
        <Page side="right" number={pages[1]} turn={turn}>
          {right}
        </Page>
        {/* rings down the gutter on desktop */}
        <Rings className="absolute inset-y-6 left-1/2 z-20 hidden -translate-x-1/2 flex-col justify-between lg:flex" vertical />
      </div>
    </article>
  );
}

function Page({ side, number, turn, children }: { side: "left" | "right"; number: number; turn?: boolean; children: React.ReactNode }) {
  const left = side === "left";
  return (
    <div
      className={cn(
        "relative min-w-0 bg-[#FFFEF8]",
        left ? "rounded-t-[18px] lg:rounded-l-[18px] lg:rounded-tr-none" : "rounded-b-[18px] lg:rounded-r-[18px] lg:rounded-bl-none",
        !left && "border-t border-[#E4D7AE] lg:border-t-0",
        turn && "page-turn",
      )}
      style={{
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${LINE - 1}px, #EADFB8 ${LINE - 1}px, #EADFB8 ${LINE}px)`,
        backgroundPosition: "0 64px",
        backgroundSize: "100% calc(100% - 64px)",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* gutter shadow, toward the spine */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 hidden w-14 lg:block",
          left ? "right-0 bg-gradient-to-l from-[rgba(59,26,18,0.13)] to-transparent" : "left-0 bg-gradient-to-r from-[rgba(59,26,18,0.13)] to-transparent",
        )}
      />
      {/* red margin line */}
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-[52px] w-px bg-margin sm:left-[72px]" />
      <div className={cn("page-content relative pb-16 pl-[68px] pr-6 pt-10 sm:pl-[96px] sm:pr-12 sm:pt-12", left ? "lg:pr-16" : "lg:pl-[104px]")}>
        {children}
      </div>
      <span aria-hidden className={cn("absolute bottom-4 font-hand text-[22px] text-ink-pencil", left ? "left-6" : "right-6")}>
        {number}
      </span>
    </div>
  );
}

/** Spiral binding: metal coils with punched holes either side. */
function Rings({ className, vertical }: { className?: string; vertical: boolean }) {
  return (
    <div aria-hidden className={className}>
      {Array.from({ length: vertical ? 13 : 7 }, (_, i) => (
        <span
          key={i}
          className={cn(
            "block rounded-full border-[3px] border-[#9A9184] shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_2px_3px_rgba(0,0,0,0.35)]",
            vertical ? "h-[14px] w-[50px]" : "h-[30px] w-[13px]",
          )}
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.35), rgba(0,0,0,0.12))" }}
        />
      ))}
    </div>
  );
}
