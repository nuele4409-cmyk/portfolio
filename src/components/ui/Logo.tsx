import { site } from "@/data/portfolio";
import { cn } from "@/lib/utils";

/**
 * Name set in white serif on a rough blue brush-stroke, like a marker label stuck on the page.
 * `tone="gold"`: highlighter-yellow stroke with navy type, for dark cloth (used by the post studio).
 */
export function Logo({ className, style, tone = "blue" }: { className?: string; style?: React.CSSProperties; tone?: "blue" | "gold" }) {
  const gold = tone === "gold";
  return (
    <span className={cn("relative inline-flex items-center px-5 py-2.5", className)} style={style}>
      <svg aria-hidden viewBox="0 0 200 60" preserveAspectRatio="none" className="absolute inset-0 h-full w-full -rotate-[1.5deg]">
        <path
          d="M6 14 C 4 8, 12 4, 22 6 C 50 2, 90 7, 120 3 C 150 1, 176 6, 192 4 C 198 6, 197 14, 195 22 C 199 32, 196 42, 197 50 C 196 57, 186 56, 176 57 C 140 59, 110 54, 80 58 C 56 60, 30 55, 12 58 C 4 58, 3 50, 5 42 C 2 34, 6 26, 4 20 Z"
          fill={gold ? "#FFD233" : "#1F3A8A"}
        />
        <path d="M14 10 C 60 8, 120 9, 186 8" stroke={gold ? "#FFE37A" : "#2A4BA8"} strokeWidth="3" fill="none" opacity="0.6" />
        <path d="M12 51 C 70 53, 130 50, 188 52" stroke={gold ? "#D6A90F" : "#16296A"} strokeWidth="3" fill="none" opacity="0.6" />
      </svg>
      <span className={`relative whitespace-nowrap font-display text-[17px] font-bold tracking-[-0.005em] ${gold ? "text-accent-ink" : "text-paper-card"}`}>{site.nickname}</span>
    </span>
  );
}
