import { ImageResponse } from "next/og";
import { site, hero } from "@/data/portfolio";

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#FAF9F6",
          backgroundImage: "radial-gradient(rgba(24,24,27,0.12) 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
          color: "#141413",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 14,
              background: "#141413",
              color: "#FAF9F6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            {site.monogram}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 30, fontWeight: 700 }}>{site.name}</div>
            <div style={{ fontSize: 20, color: "#6B6A64", letterSpacing: 3, textTransform: "uppercase" }}>{site.role}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", fontSize: 72, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2, maxWidth: 1000 }}>
          {hero.lead}&nbsp;
          <span style={{ background: "rgba(254,240,138,0.9)", padding: "0 10px", fontStyle: "italic" }}>{hero.highlight}</span>
          &nbsp;{hero.tail}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#575652" }}>
          <span>{site.url.replace(/^https?:\/\//, "")}</span>
          <span style={{ color: "#2563EB" }}>[ 01 // PORTFOLIO ]</span>
        </div>
      </div>
    ),
    size,
  );
}
