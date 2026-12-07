import type { Metadata } from "next";

/** The private post studio: no site chrome, no intro, never indexed (see also robots.ts and next.config). */
export const metadata: Metadata = {
  title: "Post studio",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <div className="relative z-10 min-h-screen">{children}</div>;
}
