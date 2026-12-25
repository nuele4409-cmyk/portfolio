import type { Metadata } from "next";
import { VisitTracker } from "@/components/analytics/VisitTracker";
import { GiftClient } from "./GiftClient";

const title = "Big NIFS left a gift for you 🎁";
const description = "Merry Christmas! Tap the gift to open it: a Christmas card to send, a 2027 calendar, and a chance to win a free app or website.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/gift" },
  openGraph: { title, description, url: "/gift", images: [{ url: "/gift/og.jpg", width: 1200, height: 630, alt: "Merry Christmas from Big NIFS: a wrapped present under fairy lights" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/gift/og.jpg"] },
};

export default async function GiftPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  const name = (typeof from === "string" ? from : "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 22);
  // counted in the portfolio's visitors too (/admin), like every other page
  return (
    <>
      <GiftClient from={name} />
      <VisitTracker />
    </>
  );
}
