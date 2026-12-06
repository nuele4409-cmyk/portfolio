import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site, hero } from "@/data/portfolio";
import { getMedia } from "@/lib/content";

export const alt = `${site.nickname} (${site.name}), ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

/**
 * The portrait as a data URL, or null. Fetched here (not left to the renderer) so a photo in a
 * format the card can't draw (WebP, SVG) just leaves the photo out instead of breaking the card.
 */
async function portraitData(src: string): Promise<string | null> {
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

/** The card people see when the site's link is shared on WhatsApp, LinkedIn, X and the rest. */
export default async function OG() {
  const [media, glyph] = await Promise.all([getMedia(), readFile(join(process.cwd(), "src/assets/og-glyph.ttf"))]);
  const photo = await portraitData(media.portrait.src);

  const split = (str: string, hl = false) => str.split(/\s+/).filter(Boolean).map((t) => ({ t, hl }));
  const words = [...split(hero.lead), { t: hero.highlight, hl: true }, ...split(hero.tail)];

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
              {site.nickname}
            </div>
            <div style={{ display: "flex", marginTop: 20, fontSize: 26, fontWeight: 700 }}>{site.name}</div>
            <div style={{ display: "flex", marginTop: 4, fontSize: 18, color: "#B8322A", letterSpacing: 3, textTransform: "uppercase" }}>{site.role}</div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", columnGap: 14, fontSize: photo ? 58 : 72, fontWeight: 700, lineHeight: 1.14, letterSpacing: -2, maxWidth: photo ? 720 : 1000 }}>
            {words.map((w, i) => (
              <span key={i} style={w.hl ? { background: "rgba(255,210,51,0.6)", padding: "0 8px", borderRadius: 8 } : {}}>
                {w.t}
              </span>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 21, color: "#3A4356", maxWidth: photo ? 720 : 1056 }}>
            <span>{site.url.replace(/^https?:\/\//, "")}</span>
            <span style={{ color: "#1F3A8A", fontWeight: 700 }}>Web · Mobile · AI</span>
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
      ...size,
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
