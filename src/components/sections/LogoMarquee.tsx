import Image from "next/image";
import { logos, type Logo } from "@/data/portfolio";
import { cn } from "@/lib/utils";

function Mark({ mark }: { mark: Logo["mark"] }) {
  const c = "size-5 shrink-0";
  switch (mark) {
    case "circle":
      return <span className={cn(c, "rounded-full bg-current")} />;
    case "square":
      return <span className={cn(c, "rounded-[5px] bg-current")} />;
    case "triangle":
      return (
        <svg viewBox="0 0 20 20" className={c} aria-hidden>
          <path d="M10 2 L19 18 H1 Z" fill="currentColor" />
        </svg>
      );
    case "ring":
      return <span className={cn(c, "rounded-full border-[3px] border-current")} />;
    case "slash":
      return (
        <svg viewBox="0 0 20 20" className={c} aria-hidden>
          <path d="M4 18 L12 2 M9 18 L17 2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "bars":
      return (
        <svg viewBox="0 0 20 20" className={c} aria-hidden>
          <rect x="1" y="4" width="18" height="3" rx="1.5" fill="currentColor" />
          <rect x="1" y="9" width="12" height="3" rx="1.5" fill="currentColor" />
          <rect x="1" y="14" width="16" height="3" rx="1.5" fill="currentColor" />
        </svg>
      );
  }
}

function LogoItem({ logo }: { logo: Logo }) {
  return (
    <li className="flex shrink-0 items-center px-8 text-accent opacity-60 grayscale-0 transition-opacity duration-300 hover:opacity-100 sm:px-12">
      {logo.src ? (
        <Image src={logo.src} alt={logo.name} width={120} height={32} className="h-7 w-auto" />
      ) : (
        <span className="flex items-center gap-2.5">
          <Mark mark={logo.mark} />
          <span
            className={cn(
              "whitespace-nowrap text-[22px] leading-none",
              logo.style === "serif" && "font-display font-medium",
              logo.style === "sans" && "font-sans font-bold tracking-[-0.02em]",
              logo.style === "mono" && "font-sans text-lg font-bold uppercase tracking-[0.06em]",
            )}
          >
            {logo.name}
          </span>
        </span>
      )}
    </li>
  );
}

/** Seamless infinite marquee (duplicated track, CSS-only, pauses on mouse hover; taps never pause it). */
export function LogoMarquee() {
  return (
    <section aria-label="Clients" className="relative py-10">
      <p className="text-center font-display text-lg font-medium text-ink-graphite">Brands and teams I&apos;ve worked with</p>
      <div className="group mask-fade-x mt-7 flex overflow-hidden">
        {[0, 1].map((k) => (
          <ul
            key={k}
            aria-hidden={k === 1 || undefined}
            className="marquee-track flex min-w-full shrink-0 animate-marquee items-center justify-around [@media(hover:hover)]:group-hover:[animation-play-state:paused]"
          >
            {logos.map((l) => (
              <LogoItem key={l.name} logo={l} />
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
