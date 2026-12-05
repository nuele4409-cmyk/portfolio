import { cn } from "@/lib/utils";

/** A strip of washi tape. Position it with className (absolute is built in). */
export function Tape({ className, clear = false }: { className?: string; clear?: boolean }) {
  return <span aria-hidden className={cn("tape", clear && "tape-clear", className)} />;
}

/** Two tape strips on opposite corners — used on key buttons, like a note taped to the page. */
export function CornerTape({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      <span className="tape -left-3 -top-2.5 h-4 w-9 -rotate-[38deg]" />
      <span className="tape -bottom-2.5 -right-3 h-4 w-9 -rotate-[38deg]" />
    </span>
  );
}
