import { cn } from "@/lib/utils";

/**
 * Device frames. Screens inside are sized with container-query units:
 * the screen root sets `font-size` in cqw, and everything inside uses `em`,
 * so the UI scales perfectly with the frame at any breakpoint.
 */

export function PhoneFrame({
  children,
  className,
  bg = "#fff",
  dark = false,
  bare = false,
}: {
  children: React.ReactNode;
  className?: string;
  bg?: string;
  dark?: boolean;
  /** For a real screenshot: it brings its own status bar, so the drawn one (and the island and home bar) step aside */
  bare?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[9/19.5] rounded-[14%/6.5%] bg-[#1b1b1a] p-[3.2%] shadow-[0_0_0_1px_rgba(0,0,0,0.5),0_1px_0_1px_rgba(255,255,255,0.08)_inset,0_30px_60px_-24px_rgba(20,20,19,0.45),0_12px_24px_-12px_rgba(20,20,19,0.3)]",
        className,
      )}
    >
      {/* side buttons */}
      <span aria-hidden className="absolute -left-[1.5%] top-[18%] h-[6%] w-[1.5%] rounded-l bg-[#2a2a28]" />
      <span aria-hidden className="absolute -left-[1.5%] top-[27%] h-[9%] w-[1.5%] rounded-l bg-[#2a2a28]" />
      <span aria-hidden className="absolute -right-[1.5%] top-[24%] h-[12%] w-[1.5%] rounded-r bg-[#2a2a28]" />
      <div
        className="relative h-full w-full overflow-hidden rounded-[11.5%/5.3%] font-ui [container-type:inline-size]"
        style={{ background: bg }}
      >
        {/* status bar */}
        {!bare && (
        <div
          className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-[8%] pt-[4.2%] font-sans text-[3.6cqw] font-semibold"
          style={{ color: dark ? "#f5f5f2" : "#141413" }}
          aria-hidden
        >
          <span>9:41</span>
          <span className="flex items-center gap-[1.5cqw]">
            <span className="flex items-end gap-[0.6cqw]">
              {[35, 55, 75, 100].map((h) => (
                <span key={h} className="w-[0.9cqw] rounded-[0.3cqw] bg-current" style={{ height: `${h * 0.028}cqw` }} />
              ))}
            </span>
            <span className="h-[2.8cqw] w-[5.6cqw] rounded-[0.8cqw] border-[0.35cqw] border-current p-[0.35cqw]">
              <span className="block h-full w-3/4 rounded-[0.3cqw] bg-current" />
            </span>
          </span>
        </div>
        )}
        {/* dynamic island */}
        {!bare && <div aria-hidden className="absolute left-1/2 top-[1.6%] z-20 h-[3.4%] w-[31%] -translate-x-1/2 rounded-full bg-black" />}
        <div className="h-full w-full">{children}</div>
        {/* home indicator */}
        {!bare && (
        <div
          aria-hidden
          className="absolute bottom-[1.2%] left-1/2 z-20 h-[0.55%] w-[36%] -translate-x-1/2 rounded-full"
          style={{ background: dark ? "#f5f5f2" : "#141413" }}
        />
        )}
      </div>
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
