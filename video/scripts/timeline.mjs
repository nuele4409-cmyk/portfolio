/** scene starts from src/timeline.json (same arithmetic as src/Tour.tsx) */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
export const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
export const TL = JSON.parse(readFileSync(join(ROOT, "src", "timeline.json"), "utf8"));
export const SCENES = [
  ["01 Hook", TL.hook],
  ["02 Hero", TL.hero],
  ["03 Brands", TL.brands],
  ["04 Selected work", TL.project * TL.projects],
  ["05 Case study", TL.case],
  ["06 Work page", TL.workpage],
  ["07 Margin notes", TL.notes],
  ["08 Pricing", TL.pricing],
  ["09 Book a call", TL.book],
  ["10 Testimonials", TL.testimonialSlot * TL.testimonials + 14],
  ["11 House rules", TL.rules],
  ["12 Mobile", TL.mobile],
  ["13 End card", TL.end],
];
export const START = {};
let at = 0;
for (const [name, dur] of SCENES) {
  START[name.slice(0, 2)] = at;
  at += dur;
}
export const TOTAL = at;
