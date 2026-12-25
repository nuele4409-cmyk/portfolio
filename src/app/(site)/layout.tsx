import { site } from "@/data/portfolio";
import { Providers } from "@/components/layout/Providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { NotebookIntro } from "@/components/layout/NotebookIntro";
import { VisitTracker } from "@/components/analytics/VisitTracker";
import { ContactProvider } from "@/components/layout/ContactContext";
import { getContact, getNav } from "@/lib/content";
import { HolidayDrop } from "@/holiday/HolidayDrop"; // Holiday Drop

/** The public notebook: cover intro, navbar, footer, smooth scrolling and the visit counter. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [contact, links] = await Promise.all([getContact(), getNav()]);
  return (
    <>
      <NotebookIntro name={site.nickname} kicker={`Field notes · Vol. ${new Date().getFullYear()}`} sub={site.role} />
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-accent px-4 py-2 text-paper-card focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Providers>
        <ContactProvider value={contact}>
        <Navbar nav={links} />
        {/* Clip sideways overflow here, not just on <body>: iOS Safari lets you pan the
            viewport sideways if anything pokes out mid-animation, which reads as a shake. */}
        <div className="overflow-x-clip">
          <main id="main" className="relative z-10">
            {children}
          </main>
          <Footer contact={contact} nav={links} />
        </div>
        <HolidayDrop />
        </ContactProvider>
      </Providers>
      <VisitTracker />
    </>
  );
}
