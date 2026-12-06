import { cn } from "@/lib/utils";

/** A strip of washi tape. Position it with className (absolute is built in). */
export function Tape({ className, clear = false }: { className?: string; clear?: boolean }) {
  return <span aria-hidden className={cn("tape", clear && "tape-clear", className)} />;
}
