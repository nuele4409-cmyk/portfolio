import type { Metadata, Viewport } from "next";
import { Caveat, Fraunces, Quicksand } from "next/font/google";
import { site } from "@/data/portfolio";
import { Providers } from "@/components/layout/Providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { NotebookIntro } from "@/components/layout/NotebookIntro";
import { introBootScript } from "@/lib/intro-boot";
import "./globals.css";

/** Warm, soft serif for headlines (SOFT axis rounds the terminals) */
const display = Fraunces({ subsets: ["latin"], variable: "--font-display", display: "swap", axes: ["SOFT", "WONK", "opsz"] });
/** Rounded, friendly sans for body copy and UI */
const body = Quicksand({ subsets: ["latin"], variable: "--font-body", display: "swap" });
/** Handwriting: the intro signature and margin notes */
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand", display: "swap", weight: ["500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.role}`, template: `%s — ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title: `${site.name} — ${site.role}`,
    description: site.description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: `${site.name} — ${site.role}`, description: site.description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#FFFBE6",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // the boot script adds intro-* classes before hydration
    <html lang="en" className={`${display.variable} ${body.variable} ${hand.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introBootScript }} />
      </head>
      <body>
        <NotebookIntro name={site.name} kicker={`Field notes \u00b7 Vol. ${new Date().getFullYear()}`} sub={site.role} />
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-accent px-4 py-2 text-gold focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Providers>
          <Navbar />
          {/* Clip sideways overflow here, not just on <body>: iOS Safari lets you pan the
              viewport sideways if anything pokes out mid-animation, which reads as a shake. */}
          <div className="overflow-x-clip">
            <main id="main" className="relative z-10">
              {children}
            </main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
