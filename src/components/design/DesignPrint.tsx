import Image from "next/image";
import { designKinds, type DesignPiece } from "@/data/portfolio";
import { Tape } from "@/components/ui/Tape";
import { cn } from "@/lib/utils";

/** The same small number for the same piece on every render (never Math.random in render). */
export function seeded(id: string) {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

export const kindLabel = (d: DesignPiece) => designKinds.find((k) => k.id === d.kind)?.label ?? "Design";

/** What a screen reader hears for the picture: the piece, what kind it is, and who it was for. */
export const designAlt = (d: DesignPiece) => `${d.title || kindLabel(d)}: ${kindLabel(d).toLowerCase()}${d.client ? ` for ${d.client}` : ""}`;

/** Who and when, on one line: "OTA FEST · 2025". */
export const designMeta = (d: DesignPiece) => [d.client, d.year].filter(Boolean).join(" · ");

/**
 * One design, printed and taped into the scrapbook: a white-bordered print, tilted a little
 * (seeded from its id, under 1°), with the title written underneath by hand.
 */
export function DesignPrint({ piece, onOpen, sizes }: { piece: DesignPiece; onOpen: () => void; sizes: string }) {
  const r = seeded(piece.id);
  const tilt = (r - 0.5) * 1.6;
  const meta = designMeta(piece);
  return (
    <figure className="group relative rounded-[6px] bg-paper-card p-2 pb-3 shadow-paper transition-[transform,box-shadow] duration-500 ease-editorial hover:shadow-lift sm:p-2.5 sm:pb-4" style={{ rotate: `${tilt}deg` }}>
      <Tape
        clear={r > 0.55}
        className={cn("-top-3 z-10 h-6 w-16 sm:h-7 sm:w-20", r > 0.5 ? "right-5 rotate-[5deg]" : "left-5 -rotate-[4deg]")}
      />
      <button
        type="button"
        onClick={onOpen}
        aria-label={`See ${piece.title || kindLabel(piece)} up close`}
        className="block w-full cursor-zoom-in overflow-hidden rounded-[3px] bg-paper-deep focus-visible:outline-offset-2"
      >
        <Image
          src={piece.src}
          alt={designAlt(piece)}
          width={piece.w}
          height={piece.h}
          sizes={sizes}
          className="h-auto w-full transition-transform duration-700 ease-editorial group-hover:scale-[1.02]"
        />
      </button>
      {(piece.title || meta) && (
        <figcaption className="px-1 pt-2.5">
          {piece.title && <span className="block font-hand text-[21px] font-semibold leading-6 text-ink sm:text-[23px]">{piece.title}</span>}
          {/* what kind of piece it is, in its own words ("Election countdown post") */}
          {piece.caption && <span className="mt-0.5 block text-[13px] font-semibold leading-snug text-ink-graphite">{piece.caption}</span>}
          {meta && <span className="mt-1 block text-[12px] font-bold uppercase leading-4 tracking-[0.12em] text-ink-muted">{meta}</span>}
        </figcaption>
      )}
    </figure>
  );
}
