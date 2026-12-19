import { SHOW_TODOS } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * A visible "[TODO: …]" marker for content still waiting on real facts. Renders only on dev and
 * preview builds (SHOW_TODOS); on the live site it renders nothing.
 */
export function Todo({ children, className }: { children: React.ReactNode; className?: string }) {
  if (!SHOW_TODOS) return null;
  return (
    <span className={cn("inline-block rounded-[4px] border border-dashed border-crimson bg-crimson/5 px-1.5 py-0.5 font-mono text-[12px] font-bold leading-tight text-crimson", className)}>
      [TODO: {children}]
    </span>
  );
}
