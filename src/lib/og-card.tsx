import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/data/portfolio";

/** Every social card is 1200 × 630 (WhatsApp, LinkedIn, X and the rest crop to this). */
export const ogSize = { width: 1200, height: 630 };

/** `br`: the headline starts a new line after this word */
export type OgWord = { t: string; hl?: boolean; br?: boolean };

/** Split a sentence into words so it wraps; with `hl` the whole phrase gets one highlighter swipe. */
export const words = (str: string, hl = false): OgWord[] =>
  hl
    ? [{ t: str.trim(), hl: true }]
    : str
        .split(/\s+/)
        .filter(Boolean)
        .map((t) => ({ t }));

/**
 * The portrait as a data URL, or null. Fetched here (not left to the renderer) so a photo in a
 * format the card can't draw (WebP, SVG) just leaves the photo out instead of breaking the card.
 */
export async function portraitData(src: string): Promise<string | null> {
  if (!/^https?:\/\//.test(src)) return null;
  try {
    const res = await fetch(src);
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(jpeg|png)/.test(type)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${type.split(";")[0]};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

/**
 * The notebook-page social card, shared by every route so they all look like one site:
 * a taped label, the name and role, a big highlighted headline, a footer line, and the pinned photo.
 */
export async function ogCard({
  tag,
  headline,
  sub,
  path = "",
  right = "Web · Mobile · AI · Design",
  photo,
}: {
  /** The taped label at the top left (nickname, "My work", a project type…) */
  tag: string;
  headline: OgWord[];
  /** Optional line under the headline */
  sub?: string;
  /** Page path shown after the domain, e.g. "/work" */
  path?: string;
  right?: string;
  /** data: URL from portraitData(), or null for a words-only card */
  photo?: string | null;
}) {
  const glyph = await readFile(join(process.cwd(), "src/assets/og-glyph.ttf"));
  const long = headline.length > 9;
  const size = photo ? (long ? 50 : 58) : long ? 62 : 72;

  const card = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: "64px 72px",
          background: "#F9F8F4",
          backgroundImage: "linear-gradient(to bottom, transparent 47px, #DCE4F0 47px)",
          backgroundSize: "100% 48px",
          color: "#1B2333",
          fontFamily: "sans-serif",
        }}
      >
        {/* ── words ── */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "#1F3A8A",
                color: "#FFFEFC",
                fontSize: 34,
                fontWeight: 700,
                padding: "8px 20px",
                borderRadius: 12,
                transform: "rotate(-1.5deg)",
              }}
            >
              {tag}
            </div>
            <div style={{ display: "flex", marginTop: 20, fontSize: 26, fontWeight: 700 }}>{site.name}</div>
            <div style={{ display: "flex", flexWrap: "wrap", columnGap: 12, marginTop: 4, fontSize: 18, color: "#B8322A", letterSpacing: 3, textTransform: "uppercase" }}>
              {/* wraps between roles, never in the middle of one; the dot stays at the end of a line */}
              {site.role.split(" · ").map((r, i, all) => (
                <span key={r} style={{ whiteSpace: "nowrap" }}>
                  {i < all.length - 1 ? `${r}\u00a0·` : r}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", flexWrap: "wrap", columnGap: 14, fontSize: size, fontWeight: 700, lineHeight: 1.14, letterSpacing: -2, maxWidth: photo ? 720 : 1000 }}>
              {headline.flatMap((w, i) => [
                <span key={i} style={w.hl ? { background: "rgba(255,210,51,0.6)", padding: "0 8px", borderRadius: 8 } : {}}>
                  {w.t}
                </span>,
                // a full-width, zero-height item pushes the next word onto a new line
                ...(w.br ? [<div key={`br${i}`} style={{ flexBasis: "100%", height: 0 }} />] : []),
              ])}
            </div>
            {sub && <div style={{ display: "flex", marginTop: 14, fontSize: 26, color: "#3A4356", maxWidth: photo ? 720 : 1000, lineHeight: 1.3 }}>{sub}</div>}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 21, color: "#3A4356", maxWidth: photo ? 720 : 1056 }}>
            <span>{site.url.replace(/^https?:\/\//, "") + path}</span>
            <span style={{ color: "#1F3A8A", fontWeight: 700 }}>{right}</span>
          </div>
        </div>

        {/* ── the portrait, pinned like the one in the hero ── */}
        {photo && (
          <div style={{ display: "flex", alignItems: "center", marginLeft: 36 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                position: "relative",
                background: "#FFFEFC",
                padding: "16px 16px 54px",
                borderRadius: 8,
                boxShadow: "0 18px 40px rgba(27,35,51,0.22)",
                transform: "rotate(2deg)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -14,
                  left: 96,
                  width: 120,
                  height: 30,
                  background: "rgba(255,210,51,0.75)",
                  transform: "rotate(-4deg)",
                }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} width={300} height={375} style={{ objectFit: "cover", borderRadius: 3 }} alt="" />
            </div>
          </div>
        )}
      </div>
    ),
    {
      ...ogSize,
      fonts: [{ name: "Glyph", data: glyph, style: "normal", weight: 400 }],
    },
  );

  // A photo makes the PNG ~430 KB; WhatsApp skips previews much over ~300 KB, so send a JPEG.
  const png = Buffer.from(await card.arrayBuffer());
  try {
    const sharp = (await import("sharp")).default;
    const jpg = await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
    return new Response(new Uint8Array(jpg), { headers: { "Content-Type": "image/jpeg" } });
  } catch {
    return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
  }
}
