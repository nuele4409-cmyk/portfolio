import { CalendarDays } from "lucide-react";
import { BOOKING_URL } from "@/config/site";
import { ButtonLink } from "./Button";
import { Annotation } from "./Annotation";
import { cn } from "@/lib/utils";

export const hasBooking = Boolean(BOOKING_URL.trim());

/**
 * "Book a free 30-min call": renders nothing until BOOKING_URL is set in src/config/site.ts.
 * `note` adds the handwritten "start here" with an arrow curving to the button:
 * "right" = beside it (from sm up), "above" = above its left end (from lg up, where the row
 * sits clear of the paragraph above it).
 */
export function BookCallButton({
  size = "lg",
  sketched,
  note,
  className,
}: {
  size?: "md" | "lg";
  sketched?: boolean;
  note?: "right" | "above";
  className?: string;
}) {
  if (!hasBooking) return null;
  const button = (
    <ButtonLink
      href={BOOKING_URL.trim()}
      size={size}
      sketched={sketched}
      // one line always; on narrow phones it steps down to the medium size so it fits the strip
      className={cn("whitespace-nowrap max-[400px]:h-12 max-[400px]:px-4 max-[400px]:text-[17px]", className)}
      aria-label="Book a free 30-minute call (opens in a new tab)"
      icon={<CalendarDays aria-hidden strokeWidth={2} className="size-[18px]" />}
    >
      Book a free 30-min call
    </ButtonLink>
  );
  if (!note) return button;
  return (
    <span className="relative inline-flex">
      {button}
      {note === "right" ? (
        <Annotation text="start here" arrow="left" color="crimson" delay={1.2} className="absolute left-full top-1/2 ml-4 hidden -translate-y-1/2 whitespace-nowrap sm:flex" />
      ) : (
        <Annotation text="start here" arrow="down-right" color="crimson" delay={1.2} className="absolute bottom-[calc(100%-2px)] right-[calc(100%-46px)] hidden whitespace-nowrap lg:flex" />
      )}
    </span>
  );
}
