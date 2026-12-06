import { useId } from "react";
import { cn } from "@/lib/utils";

export type AvatarKind = "man" | "woman";

/**
 * Small illustrated avatar in the same style as the portrait placeholder
 * (blue figure, yellow sun, notebook-blue paper). Used where we don't have a photo.
 */
export function MiniAvatar({ kind, className }: { kind: AvatarKind; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={cn("shrink-0 rounded-full", className)}>
      <defs>
        <clipPath id={`c${id}`}>
          <circle cx="24" cy="24" r="24" />
        </clipPath>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A4BA8" />
          <stop offset="1" stopColor="#16296A" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#c${id})`}>
        <rect width="48" height="48" fill="#DCE4F0" />
        <circle cx="33" cy="15" r="10.5" fill="#FFD233" />
        {kind === "woman" && (
          // hair that falls behind the shoulders
          <path d="M14.2 23c-.6-8 3.9-12.3 9.8-12.3S34.4 15 33.8 23l.7 9.6c-3.4 2.2-17.6 2.2-21 0z" fill="#1B2333" />
        )}
        <path d="M5 50c0-10.5 8.4-16.6 19-16.6S43 39.5 43 50z" fill={`url(#b${id})`} />
        <rect x="21" y="26" width="6" height="8.5" rx="2" fill="#24439A" />
        <circle cx="24" cy="20.5" r="7.6" fill="#2A4BA8" />
        {kind === "man" ? (
          <>
            <path d="M16.3 20.2c-.4-6 3.2-8.9 7.9-8.9 4.8 0 8 2.6 7.6 8-2.9-2.6-9.6-2.2-15.5.9z" fill="#1B2333" />
            <path d="M20.2 33.8 24 38.6l3.8-4.8" fill="none" stroke="#E8EDF6" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : (
          <>
            <path d="M16.6 19.6c.8-4.8 3.9-7.3 7.6-7.3 3.8 0 6.8 2.4 7.3 6.6-4.4-2.8-10.1-2.6-14.9.7z" fill="#1B2333" />
            <circle cx="16.9" cy="23.4" r="1" fill="#FFD233" />
            <path d="M19.6 34.2c1.1 2.2 2.6 3.2 4.4 3.2s3.3-1 4.4-3.2" fill="none" stroke="#E8EDF6" strokeWidth="1.3" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
}
