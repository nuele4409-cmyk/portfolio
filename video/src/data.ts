import manifest from "../public/captures/manifest.json";
import assets from "./assets.json";
import { useFmt } from "./components/common";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Shot = { file: string; x: number; y: number; w: number; h: number; at?: Rect; box?: Rect };
export type Rect = { x: number; y: number; w: number; h: number };

/** what the capture script found on the live site, for the viewport this format uses */
export function useM(): any {
  const { v } = useFmt();
  return v ? (manifest as any).mobile : (manifest as any).desktop;
}
export const desktopM: any = (manifest as any).desktop;
export const mobileM: any = (manifest as any).mobile;
export const ASSETS = assets as { music: boolean; voiceover: boolean };

/** live text helpers */
export const proofParts = (item: string) => {
  // "9,000+ students on my CBT platform" → ["9,000+", "students on my CBT platform"]
  const rc = item.match(/^(.*?)(RC \d+)$/);
  if (rc) return [rc[2], rc[1].trim()];
  const m = item.match(/^([\d.,]+[kKmM]?\+?)\s+(.*)$/);
  return m ? [m[1], m[2]] : [item, ""];
};
export const stripStatus = (s: string) => s.replace(/^Status:\s*/i, "");
