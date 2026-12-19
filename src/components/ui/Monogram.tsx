import { cn } from "@/lib/utils";

/** "Mr Olamide Ayoola" → "OA"; "Zikkish (Oluwagbami M. Isaac)" → "Z". Titles are skipped. */
export function initials(name: string) {
  const words = name
    .replace(/\(.*?\)/g, "")
    .split(/\s+/)
    .filter((w) => w && !/^(mr|mrs|ms|miss|dr|prof|engr|hon)\.?$/i.test(w));
  return words
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/** Navy disc with yellow initials: the stand-in until a real photo is set. */
export function Monogram({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center rounded-full bg-accent font-display font-semibold tracking-[0.02em] text-gold", className)}
    >
      {initials(name)}
    </span>
  );
}
