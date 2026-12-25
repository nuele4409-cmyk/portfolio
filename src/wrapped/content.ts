/**
 * Everything on /wrapped. Edit this file to fill the page: empty spots show a faded
 * "goes here" note in the page, so nothing is ever made up.
 *
 * - people: the ones who carried you. Each gets their own screen in the story, comes first
 *   in the list of names (with a gold star), and gets a card with your note. `aka` = other
 *   names they might search.
 * - wall: everyone else who showed up. They come after, in the same list, and each name can
 *   be tapped for a card too.
 */
export type Doodle = "heart" | "star" | "sun" | "book" | "laptop" | "music" | "coffee" | "trophy" | "flower" | "smile";
/** One of the ones who carried you: they get their own screen in the story, and a card. */
export type Person = {
  name: string;
  aka?: string[];
  /** How they showed up for you: what they did, how they helped, in your own words. */
  showedUp: string;
  /** What you want them to know (also goes on the card they save). */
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
    { name: "Mum", aka: ["Mummy", "Mom", "Mother", "Mama"], showedUp: "In every way possible. Financially, emotionally, spiritually, you were there. Your advice guided me, your support held me up, and you never stopped pushing me to become more.", note: "Mum, I love you more than words can hold. Everything good in my 2026 has your hands on it. I see every sacrifice, every prayer, every push. And I promise you this: I’m going all out for you. You deserve the world, and I’m coming to give it to you ❤️", doodle: "heart" },
    { name: "My sister", aka: ["Sis", "Sister"], showedUp: "", note: "", doodle: "flower" },
    { name: "My brother", aka: ["Bro", "Brother"], showedUp: "", note: "", doodle: "star" },
  ] as Person[],

  /** Everyone else who showed up for you. Empty for now: add their names here. */
  wall: [] as WallName[],
};

export const PAGE_URL = "bignifs.vercel.app/wrapped";
