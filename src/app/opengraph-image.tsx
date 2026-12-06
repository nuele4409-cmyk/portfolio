import { ImageResponse } from "next/og";
import { site, hero } from "@/data/portfolio";

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  const split = (str: string, hl = false) => str.split(/\s+/).filter(Boolean).map((t) => ({ t, hl }));
  const words = [...split(hero.lead), { t: hero.highlight, hl: true }, ...split(hero.tail)];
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
          background: "#F9F8F4",
          backgroundImage: "linear-gradient(to bottom, transparent 47px, #DCE4F0 47px)",
          backgroundSize: "100% 48px",
          color: "#1B2333",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 14,
              background: "#1F3A8A",
              color: "#FFFEFC",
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
            <div style={{ fontSize: 20, color: "#B8322A", letterSpacing: 3, textTransform: "uppercase" }}>{site.role}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", columnGap: 18, fontSize: 72, fontWeight: 700, lineHeight: 1.12, letterSpacing: -2, maxWidth: 1000 }}>
          {words.map((w, i) => (
            <span
              key={i}
              style={w.hl ? { background: "rgba(255,210,51,0.6)", padding: "0 8px", borderRadius: 8 } : {}}
            >
              {w.t}
            </span>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#3A4356" }}>
          <span>{site.url.replace(/^https?:\/\//, "")}</span>
          <span style={{ color: "#1F3A8A", fontWeight: 700 }}>Selected work & case studies</span>
        </div>
      </div>
    ),
    size,
  );
}
