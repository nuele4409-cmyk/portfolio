import { cn } from "@/lib/utils";

/**
 * Device frames. Screens inside are sized with container-query units:
 * the screen root sets `font-size` in cqw, and everything inside uses `em`,
 * so the UI scales perfectly with the frame at any breakpoint.
 */

/*
 * iPhone 17 Pro Max, to scale: a 440 × 956 pt screen inside a 78 × 163.4 mm aluminium body.
 * Bezel, corner radii, Dynamic Island and buttons are all taken from those numbers, as
 * percentages of the width, so the frame stays true at any size.
 */
const METAL = "linear-gradient(135deg,#4a5366 0%,#2c3342 22%,#3d4558 50%,#262c38 78%,#454e61 100%)";

export function PhoneFrame({
  children,
  className,
  bg = "#fff",
  dark = false,
  bare = false,
  frameless = false,
}: {
  children: React.ReactNode;
  className?: string;
  bg?: string;
  dark?: boolean;
  /**
   * For a real screenshot taken without its status bar. The frame draws a clean iOS status bar
   * (9:41, full signal and battery) and the screenshot sits directly under it, at its own shape,
   * so nothing is cropped or stretched.
   */
  bare?: boolean;
  /** Only the screen, with no metal or glass around it (design boards) */
  frameless?: boolean;
}) {
  const ink = dark ? "#f5f5f2" : "#141413";
  // just the screen, as on a design board: rounded, status bar on top, no metal or glass around it
  if (frameless)
    return (
      <PhoneScreen bg={bg} ink={ink} bare={bare} island={false} className={cn("shadow-[0_18px_40px_-18px_rgba(20,20,19,0.35),0_2px_6px_rgba(20,20,19,0.08)]", className)}>
        {children}
      </PhoneScreen>
    );
  return (
    <div
      className={cn(
        "relative rounded-[14.5%/6.75%] p-[0.9%] shadow-[0_30px_60px_-24px_rgba(20,20,19,0.45),0_12px_24px_-12px_rgba(20,20,19,0.3)]",
        className,
      )}
      style={{ background: METAL }}
    >
      {/* left: Action button, volume up, volume down. right: side button, Camera Control */}
      {[
        ["left", "17.5%", "3.6%"],
        ["left", "24.5%", "7%"],
        ["left", "33.2%", "7%"],
        ["right", "26.5%", "10.5%"],
      ].map(([side, top, h]) => (
        <span
          key={side + top}
          aria-hidden
          className={cn("absolute w-[1.3%]", side === "left" ? "-left-[1.1%] rounded-l-[2px]" : "-right-[1.1%] rounded-r-[2px]")}
          style={{ top, height: h, background: METAL }}
        />
      ))}
      <span aria-hidden className="absolute -right-[0.6%] top-[55%] h-[6.5%] w-[0.8%] rounded-r-[2px] bg-[#151922]" />

      {/* black glass border around the display */}
      <div className="rounded-[13.6%/6.3%] bg-black p-[2.35%] shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset]">
        <PhoneScreen bg={bg} ink={ink} bare={bare}>
          {children}
        </PhoneScreen>
      </div>
    </div>
  );
}

/** The display itself: status bar, the content, home indicator. */
function PhoneScreen({ children, bg, ink, bare, island = true, className }: { children: React.ReactNode; bg: string; ink: string; bare: boolean; island?: boolean; className?: string }) {
  return (
    <div
      className={cn("relative aspect-[440/956] w-full overflow-hidden rounded-[12.5%/5.75%] font-ui [container-type:inline-size]", className)}
      style={{ background: bg }}
    >
      {/* status bar: time centred in the left ear, signal, Wi-Fi and battery in the right */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 z-20 flex h-[6.2%] items-center font-sans text-[3.9cqw] font-semibold tracking-[-0.01em]"
        style={{ color: ink }}
      >
        <span className="flex w-[35.7%] justify-center pl-[3%]">9:41</span>
        <span className="ml-auto flex w-[35.7%] items-center justify-center gap-[1.4cqw] pr-[3%]">
          <span className="flex items-end gap-[0.55cqw]">
            {[38, 56, 76, 100].map((h) => (
              <span key={h} className="w-[0.95cqw] rounded-[0.3cqw] bg-current" style={{ height: `${h * 0.026}cqw` }} />
            ))}
          </span>
          <svg viewBox="0 0 16 12" className="h-[2.55cqw] w-auto fill-current">
            <path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .4 10.4 10.4 0 0 0 .8 3.3L2 4.6a8.6 8.6 0 0 1 6-2.4Z" />
            <path d="M8 5.6c1.4 0 2.6.5 3.6 1.4l1.2-1.3A7 7 0 0 0 8 3.8a7 7 0 0 0-4.8 1.9L4.4 7A5.2 5.2 0 0 1 8 5.6Z" />
            <path d="M8 9c.5 0 .9.2 1.2.5L8 11.6 6.8 9.5c.3-.3.7-.5 1.2-.5Z" />
          </svg>
          <span className="flex items-center gap-[0.3cqw]">
            <span className="h-[2.75cqw] w-[6cqw] rounded-[0.9cqw] border-[0.3cqw] border-current p-[0.35cqw] opacity-90">
              <span className="block h-full w-full rounded-[0.45cqw] bg-current" />
            </span>
            <span className="h-[1cqw] w-[0.4cqw] rounded-r-full bg-current opacity-50" />
          </span>
        </span>
      </div>
      {/* Dynamic Island: 126 × 37 pt, 11 pt from the top */}
      {island && <div aria-hidden className="absolute left-1/2 top-[1.15%] z-20 h-[3.87%] w-[28.6%] -translate-x-1/2 rounded-full bg-black" />}
      {bare ? <div className="absolute inset-x-0 bottom-0 top-[5.96%]">{children}</div> : <div className="h-full w-full">{children}</div>}
      {/* home indicator */}
      <div aria-hidden className="absolute bottom-[0.85%] left-1/2 z-20 h-[0.52%] w-[32%] -translate-x-1/2 rounded-full" style={{ background: ink }} />
    </div>
  );
}

export function BrowserFrame({
  children,
  className,
  url = "example.com",
  bg = "#fff",
}: {
  children: React.ReactNode;
  className?: string;
  url?: string;
  bg?: string;
}) {
  return (
    <div className={cn("font-ui [container-type:inline-size]", className)}>
    <div className="overflow-hidden rounded-[1.2cqw] border border-black/10 bg-[#F2F1EC] shadow-[0_30px_60px_-28px_rgba(20,20,19,0.4),0_12px_24px_-14px_rgba(20,20,19,0.25)]">
      <div className="flex h-[4.6cqw] items-center gap-[2cqw] border-b border-black/[0.07] px-[1.8cqw]" aria-hidden>
        <span className="flex gap-[0.8cqw]">
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <span key={c} className="size-[1.2cqw] rounded-full" style={{ background: c }} />
          ))}
        </span>
        <span className="mx-auto flex h-[2.6cqw] w-[38%] items-center justify-center rounded-[0.7cqw] bg-white/80 font-mono text-[1.2cqw] text-ink-muted">
          {url || "\u00a0"}
        </span>
        <span className="w-[4.4cqw]" />
      </div>
      <div className="relative aspect-[16/10] w-full overflow-hidden" style={{ background: bg }}>
        {children}
      </div>
    </div>
    </div>
  );
}
