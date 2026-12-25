import type { Metadata } from "next";
import { CARD_SIZES, XmasCard, type CardSize } from "@/components/christmas/XmasCard";

export const metadata: Metadata = { title: "Christmas card", robots: { index: false, follow: false } };

/** The Christmas card at full size, one per ?size=, for saving as an image. */
export default async function CardPage({ searchParams }: { searchParams: Promise<{ size?: string }> }) {
  const { size } = await searchParams;
  const s: CardSize = size && size in CARD_SIZES ? (size as CardSize) : "portrait";
  return (
    <div data-card style={{ width: CARD_SIZES[s].w, height: CARD_SIZES[s].h }}>
      <XmasCard size={s} />
    </div>
  );
}
