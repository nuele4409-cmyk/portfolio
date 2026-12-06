import { cn } from "@/lib/utils";

/** Minimal 1.5px-stroke brand marks (Lucide no longer ships brand icons). */
export function BrandIcon({ name, className }: { name: string; className?: string }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: cn("size-[18px]", className),
    "aria-hidden": true,
  };
  switch (name) {
    case "linkedin":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M8 10.5V16M8 7.75v.01M12 16v-3.25a2.25 2.25 0 0 1 4.5 0V16M12 10.5V16" />
        </svg>
      );
    case "x":
      return (
        <svg {...common}>
          <path d="M4 4l16 16M20 4L4 20" />
        </svg>
      );
    case "github":
      return (
        <svg {...common}>
          <path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <path d="M17.2 6.8v.01" />
        </svg>
      );
    case "dribbble":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 3.7c3.5 4.4 5.7 10 6.6 16.3M3.1 10.6c5.2.4 10-.8 14.6-4.6M5.3 18.2c3.7-4.4 8.5-5.6 15.6-3.7" />
        </svg>
      );
    case "appstore":
      return (
        <svg viewBox="0 0 24 24" className={cn("size-5", className)} aria-hidden fill="currentColor">
          <path d="M16.37 12.53c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.18-1.54 2.66-.39 6.6 1.1 8.76.73 1.06 1.6 2.24 2.73 2.2 1.1-.05 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.41 1.2-2.47-.03-.01-2.3-.88-2.32-3.5zM14.2 6.07c.6-.74 1.01-1.75.9-2.77-.87.04-1.93.58-2.55 1.31-.56.65-1.05 1.69-.92 2.68.97.08 1.96-.49 2.57-1.22z" />
        </svg>
      );
    case "playstore":
      return (
        <svg viewBox="0 0 24 24" className={cn("size-5", className)} aria-hidden>
          <path d="M4.2 2.9l9.6 9.1-9.6 9.1c-.3-.2-.5-.6-.5-1.1V4c0-.5.2-.9.5-1.1z" fill="#2563EB" />
          <path d="M16.9 9.1l-3.1 2.9 3.1 2.9 3.4-1.9c1-.6 1-1.5 0-2.1z" fill="#F59E0B" />
          <path d="M4.2 2.9c.3-.2.8-.2 1.3.1l11.4 6.1-3.1 2.9z" fill="#16A34A" />
          <path d="M4.2 21.1l9.6-9.1 3.1 2.9-11.4 6.1c-.5.3-1 .3-1.3.1z" fill="#E14D2A" />
        </svg>
      );
    default:
      return null;
  }
}
