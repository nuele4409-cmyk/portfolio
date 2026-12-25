/**
 * Everything on /wrapped. Edit this file to fill the page: empty spots show a faded
 * "goes here" note in the page, so nothing is ever made up.
 *
 * - people: the ones who carried you. Each gets a screen in the story and a card. `aka` = other names they might search.
 * - wall: everyone else who showed up. Each name can be tapped for a small card.
 */
export type Doodle = "heart" | "star" | "sun" | "book" | "laptop" | "music" | "coffee" | "trophy" | "flower" | "smile";
/** One of the ones who carried you: they get their own screen in the story, and a card. */
export type Person = {
  name: string;
  aka?: string[];
  /** How they helped you. */
  helped: string;
  /** What they did that stood out. */
  did: string;
  /** Your note to them (also on the card they save). */
  note: string;
  doodle?: Doodle;
};
export type WallName = { name: string; aka?: string[] };

export const WRAPPED = {
  year: 2026,
  /** While true, the page shows a small "Preview" strip and isn't indexed by search engines. */
  preview: true,

  /** 2026 in one word. */
  word: "",

  /** Your big moments, about three months per screen. */
  months: [
    { label: "January to March", moments: [] as string[] },
    { label: "April to June", moments: [] as string[] },
    { label: "July to September", moments: [] as string[] },
    { label: "October to December", moments: [] as string[] },
  ],
  wins: [] as string[],
  hard: [] as string[],
  lessons: [] as string[],
  next: [] as string[],

  /** The ones who carried you through 2026. Swap in their real names. */
  people: [
    { name: "Mum", aka: ["Mummy", "Mom", "Mother", "Mama"], helped: "", did: "", note: "", doodle: "heart" },
    { name: "My sister", aka: ["Sis", "Sister"], helped: "", did: "", note: "", doodle: "flower" },
    { name: "My brother", aka: ["Bro", "Brother"], helped: "", did: "", note: "", doodle: "star" },
  ] as Person[],

  /** Everyone who showed up. For this preview it holds the same three, so you can try tapping a name. */
  wall: [{ name: "Mum" }, { name: "My sister" }, { name: "My brother" }] as WallName[],
};

export const PAGE_URL = "bignifs.vercel.app/wrapped";
