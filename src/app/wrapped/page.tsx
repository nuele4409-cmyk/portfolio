import type { Metadata } from "next";
import { VisitTracker } from "@/components/analytics/VisitTracker";
import { WRAPPED } from "@/wrapped/content";
import { Wrapped } from "@/wrapped/Wrapped";

const title = `My ${WRAPPED.year}, wrapped · Big NIFS`;
const description = `The moments, the lessons and the people who made my ${WRAPPED.year}. Are you in it? 👀`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/wrapped" },
  openGraph: { title, description, url: "/wrapped" },
  // kept out of search engines while it's a preview
  robots: WRAPPED.preview ? { index: false, follow: false } : undefined,
};

export default function WrappedPage() {
  return (
    <>
      <Wrapped />
      <VisitTracker />
    </>
  );
}
