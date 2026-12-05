import { cn } from "@/lib/utils";

/** Static hand-drawn gold underline (for nav active state, small titles). */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 80 12" fill="none" preserveAspectRatio="none" className={cn("text-gold", className)}>
      <path d="M3 5.5 C 22 3, 50 3, 77 4.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M10 9 C 30 7, 52 7, 70 8.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
