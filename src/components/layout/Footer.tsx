import Link from "next/link";
import { Scissors } from "lucide-react";
import { site, type nav as Nav } from "@/data/portfolio";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Squiggle } from "@/components/ui/Squiggle";
import { waHref } from "@/lib/contact";
import type { Contact } from "@/lib/content";
import { HiddenFlake } from "@/holiday/HiddenFlake"; // Holiday Drop

/**
 * The last page of the notebook: no slab of colour, just ink on the same ruled paper as
 * the rest of the site. Name and role, the page links, a scribbled "let's connect" pointing
 * at the socials, and a tear-off line above the small print.
 */
export function Footer({ contact, nav }: { contact: Contact; nav: typeof Nav }) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 pb-10 pt-6 sm:pt-10">
      <div className="container">
        <div className="flex flex-col items-start gap-10 lg:flex-row lg:items-end lg:justify-between">
          {/* signature */}
          <div>
            <p className="font-display text-[24px] font-semibold leading-tight text-accent">{site.nickname}</p>
            <p className="relative mt-1 inline-block font-hand text-[26px] font-semibold leading-none text-crimson">
              {site.role}
              <Squiggle className="absolute -bottom-2.5 left-0 h-2.5 w-full" />
            </p>
          </div>

          {/* page links */}
          <nav aria-label="Footer">
            <ul className="flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-9">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="group relative inline-block text-[16px] font-bold text-accent">
                    {n.label}
                    <Squiggle className="absolute -bottom-2 left-[-8%] h-2 w-[116%] origin-left scale-x-0 transition-transform duration-500 ease-editorial group-hover:scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* socials, with a scribbled note pointing at them (hidden until links are added in the admin) */}
          {contact.socials.length > 0 && <div className="relative">
            <p aria-hidden className="pointer-events-none absolute -top-[74px] right-[46%] hidden whitespace-nowrap font-hand text-[22px] font-semibold text-crimson lg:block">
              <span className="inline-block -rotate-[8deg]">Let&apos;s connect</span>
              <svg viewBox="0 0 70 50" fill="none" className="absolute -right-[66px] top-4 h-[46px] w-[64px] text-crimson">
                <path d="M4 8 C 30 2, 54 12, 60 40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M51 33 L 60 41 L 65 30" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </p>
            <ul aria-label="Social links" className="-mx-3 flex items-center gap-2">
              {contact.socials.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="grid size-11 place-items-center rounded-full text-ink transition-[color,transform] duration-300 ease-editorial hover:-translate-y-0.5 hover:-rotate-6 hover:text-accent"
                  >
                    <BrandIcon name={s.key} className="size-6" />
                  </a>
                </li>
              ))}
            </ul>
          </div>}
        </div>

        {/* tear-off line */}
        <div aria-hidden className="relative mt-14 flex items-center gap-3 text-ink-pencil">
          <Scissors className="size-4 -scale-x-100" strokeWidth={1.75} />
          <span className="h-0 flex-1 border-t-2 border-dashed border-ink-pencil/50" />
        </div>

        <div className="mt-5 flex flex-col gap-2 text-[14px] font-semibold text-ink-muted lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {year} {site.name} · {site.company.name} ({site.company.rc})
          </p>
          <p>
            Built in Ile-Ife
            <HiddenFlake id="footer" className="mx-0.5 -translate-y-px" />
            {contact.email && (
              <>
                {" · "}
                <a href={`mailto:${contact.email}`} className="text-accent underline decoration-gold decoration-2 underline-offset-4 hover:decoration-accent">
                  {contact.email}
                </a>
              </>
            )}
            {contact.whatsapp && (
              <>
                {" · "}
                <a href={waHref(contact.whatsapp)} className="text-accent underline decoration-gold decoration-2 underline-offset-4 hover:decoration-accent">
                  WhatsApp
                </a>
              </>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
