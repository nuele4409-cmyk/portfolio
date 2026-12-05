import Link from "next/link";
import { nav, site } from "@/data/portfolio";
import { BrandIcon } from "@/components/ui/BrandIcon";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 border-t border-rule bg-paper/80">
      <div className="container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:gap-8">
        <div>
          <p className="font-display text-xl font-semibold tracking-tight">{site.name}</p>
          <p className="mt-1 text-ink-graphite">{site.role}</p>
          <p className="label-mono mt-6">{site.location}</p>
        </div>
        <div>
          <p className="label-mono">Index</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[15px]">
            {nav.map((n) => (
              <li key={n.href}>
                <Link className="text-ink-graphite transition-colors hover:text-ink" href={n.href}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label-mono">Elsewhere</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="grid size-11 place-items-center rounded-full border border-rule bg-paper-card text-ink-graphite transition-[color,border-color,transform] duration-200 ease-editorial hover:-translate-y-0.5 hover:border-ink/40 hover:text-ink"
                >
                  <BrandIcon name={s.icon} />
                </a>
              </li>
            ))}
          </ul>
          <a href={`mailto:${site.email}`} className="mt-5 inline-block font-mono text-sm text-ink-graphite underline-offset-4 hover:text-ink hover:underline">
            {site.email}
          </a>
        </div>
      </div>
      <div className="container flex flex-col gap-2 border-t border-rule py-6 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {year} {site.name}. All rights reserved.</p>
        <p className="font-mono text-xs uppercase tracking-[0.14em]">Designed & built by hand — page {String(year).slice(-2)}/∞</p>
      </div>
    </footer>
  );
}
