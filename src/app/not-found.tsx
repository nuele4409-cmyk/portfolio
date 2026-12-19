import { ButtonLink } from "@/components/ui/Button";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ContactProvider } from "@/components/layout/ContactContext";
import { Providers } from "@/components/layout/Providers";
import { getContact, getNav } from "@/lib/content";

/** Rendered for unknown URLs (outside the site layout), so it brings its own navbar and footer. */
export default async function NotFound() {
  const [contact, links] = await Promise.all([getContact(), getNav()]);
  return (
    <ContactProvider value={contact}>
      <Providers>
        <Navbar nav={links} />
        <main id="main" className="relative z-10">
          <section className="container flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
            <p className="label-mono">[ 404 // page torn out ]</p>
            <h1 className="mt-6 text-display-lg font-semibold">
              This page is <span className="highlight-mark">missing</span> from the notebook.
            </h1>
            <p className="mt-4 max-w-md text-lg text-ink-graphite">This page has moved, or it was never here.</p>
            <div className="mt-8">
              <ButtonLink href="/">Back to home</ButtonLink>
            </div>
          </section>
        </main>
        <Footer contact={contact} nav={links} />
      </Providers>
    </ContactProvider>
  );
}
