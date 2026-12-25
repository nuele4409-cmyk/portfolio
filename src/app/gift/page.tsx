import type { Metadata } from "next";
import { GiftClient } from "./GiftClient";

const title = "Big NIFS left a gift for you 🎁";
const description = "Merry Christmas! Tap the present to unwrap it: a Christmas wallpaper for your phone.";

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
  return <GiftClient from={name} />;
}
