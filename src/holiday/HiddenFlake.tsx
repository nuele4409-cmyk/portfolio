"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import { HOLIDAY_DROP_ENABLED, type FlakeId } from "./config";
import { boostTicket, findFlake, track, useHoliday } from "./store";

const SAY = ["", "Snowflake 1/3 found — keep exploring", "Snowflake 2/3 found — one left", "Snowflake 3/3 unlocked! Your Ticket gets a 2x Wildcard stamp."];

/**
 * One of the 3 hidden snowflakes. A fixed 22px box whether found or not, so nothing ever
 * shifts. Found ones stay as a small gold mark.
 */
export function HiddenFlake({ id, className }: { id: FlakeId; className?: string }) {
  const { flakes, ticket } = useHoliday();
  const { show } = useToast();
  const [pop, setPop] = useState(false);
  if (!HOLIDAY_DROP_ENABLED) return null;
  const found = flakes.includes(id);

  const click = () => {
    const n = findFlake(id);
    if (!n) return;
    setPop(true);
    show(SAY[n]);
    track("snowflake_found", { count: n });
    if (n === 3 && ticket) void boostTicket(ticket, 3);
  };

  return (
    <span className={cn("relative inline-grid size-[22px] shrink-0 place-items-center align-middle", className)}>
      <style>{CSS}</style>
      <button
        type="button"
        onClick={click}
        disabled={found}
        aria-label={found ? "Snowflake found" : "A hidden snowflake"}
        title={found ? "Found" : undefined}
        className={cn("hd-flake grid size-[22px] place-items-center rounded-full transition-colors focus-visible:outline-offset-2", found ? "text-gold" : "text-accent/45 hover:text-accent", pop && "hd-flake-pop")}
      >
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M12 2l-2.4 2.4M12 2l2.4 2.4M12 22l-2.4-2.4M12 22l2.4-2.4" />
        </svg>
      </button>
      {pop && (
        <span aria-hidden className="pointer-events-none absolute inset-0">
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} className="hd-spark" style={{ "--a": `${i * 45}deg` } as React.CSSProperties} />
          ))}
        </span>
      )}
    </span>
  );
}

const CSS = `
@keyframes hd-pop { 0% { transform: scale(1); } 35% { transform: scale(1.7) rotate(40deg); } 100% { transform: scale(1) rotate(60deg); } }
@keyframes hd-spark { 0% { opacity: 1; transform: rotate(var(--a)) translateY(0) scale(1); } 100% { opacity: 0; transform: rotate(var(--a)) translateY(-20px) scale(.3); } }
.hd-flake-pop { animation: hd-pop .55s cubic-bezier(.2,.9,.3,1.3) both; }
.hd-spark { position: absolute; left: 50%; top: 50%; width: 4px; height: 4px; margin: -2px; border-radius: 9px; background: #FFD233; box-shadow: 0 0 6px #FFD233; animation: hd-spark .6s ease-out forwards; }
@media (prefers-reduced-motion: reduce) { .hd-flake-pop, .hd-spark { animation: none; } .hd-spark { display: none; } }
`;
