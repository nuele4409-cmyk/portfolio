import { CalendarDays } from "lucide-react";
import { BOOKING_URL } from "@/config/site";
import { ButtonLink } from "./Button";
import { cn } from "@/lib/utils";

export const hasBooking = Boolean(BOOKING_URL.trim());

/** "Book a free 30-min call": renders nothing until BOOKING_URL is set in src/config/site.ts. */
export function BookCallButton({ size = "lg", taped, className }: { size?: "md" | "lg"; taped?: boolean; className?: string }) {
  if (!hasBooking) return null;
  return (
    <ButtonLink
      href={BOOKING_URL.trim()}
      size={size}
      taped={taped}
      // one line always; on narrow phones it steps down to the medium size so it fits the strip
      className={cn("whitespace-nowrap max-[400px]:h-12 max-[400px]:px-4 max-[400px]:text-[17px]", className)}
      aria-label="Book a free 30-minute call (opens in a new tab)"
      icon={<CalendarDays aria-hidden strokeWidth={2} className="size-[18px]" />}
    >
      Book a free 30-min call
    </ButtonLink>
  );
}
