import type { Metadata, Viewport } from "next";
import { Caveat, Fraunces, Quicksand } from "next/font/google";
import { site } from "@/data/portfolio";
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
  themeColor: "#F9F8F4",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // the boot script adds intro-* classes before hydration
    <html lang="en" className={`${display.variable} ${body.variable} ${hand.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introBootScript }} />
      </head>
      {/* the public site and /admin each bring their own chrome: see (site)/layout and admin/layout */}
      <body>{children}</body>
    </html>
  );
}
