import { continueRender, delayRender, staticFile } from "remotion";

/** The site's fonts (copied from its build: Fraunces, Quicksand, Caveat + the 𓃵 glyph font) */
const FONTS: [family: string, file: string, weight: string][] = [
  ["Fraunces", "fonts/fraunces.woff2", "100 900"],
  ["Quicksand", "fonts/quicksand.woff2", "300 700"],
  ["Caveat", "fonts/caveat.woff2", "400 700"],
  ["Glyph", "fonts/glyph.woff2", "400"],
];

let started = false;
export function loadFonts() {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("fonts");
  Promise.all(
    FONTS.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, { weight, display: "block" });
      document.fonts.add(face);
      return face.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}
