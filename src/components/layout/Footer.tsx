import Link from "next/link";
import { nav, site } from "@/data/portfolio";
import { BrandIcon } from "@/components/ui/BrandIcon";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 bg-accent text-paper">
      <div className="container grid gap-10 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:gap-8">
        <div>
          <p className="font-display text-3xl font-semibold text-gold">{site.name}</p>
          <p className="mt-2 text-[17px] font-semibold text-paper/80">{site.role}</p>
          <p className="mt-6 font-hand text-2xl text-paper/70">{site.location}</p>
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-gold">Pages</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[16px] font-semibold">
            {nav.map((n) => (
              <li key={n.href}>
                <Link className="text-paper/80 transition-colors hover:text-gold" href={n.href}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-gold">Say hello</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="grid size-11 place-items-center rounded-full border border-paper/25 text-paper/85 transition-[color,border-color,transform] duration-200 ease-editorial hover:-translate-y-0.5 hover:border-gold hover:text-gold"
                >
                  <BrandIcon name={s.icon} />
                </a>
              </li>
            ))}
          </ul>
          <a href={`mailto:${site.email}`} className="mt-5 inline-block text-[16px] font-semibold text-paper/85 underline-offset-4 hover:text-gold hover:underline">
            {site.email}
          </a>
        </div>
      </div>
      <div className="container flex flex-col gap-2 border-t border-paper/15 py-6 text-[15px] font-medium text-paper/70 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {site.name}. All rights reserved.
        </p>
        <p>Designed &amp; built by hand.</p>
      </div>
    </footer>
  );
}
