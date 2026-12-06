import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from "remotion";
import { FormatCtx, type Format } from "./components/common";
import { Stack, T, starts, type Part, type Transition } from "./components/Stack";
import { ASSETS } from "./data";
import { loadFonts } from "./fonts";
import { BRANDS, Brands, HERO, HOOK, Hero, Hook, brandsCues, heroCues, hookCues } from "./scenes/Opening";
import { CASE, CaseStudy, WORK, WORKPAGE, Work, WorkPage, caseCues, workCues, workPageCues } from "./scenes/Work";
import {
  BOOK, Book, END, End, MOBILE, Mobile, NOTES, Notes, PRICING, Pricing, RULES, Rules, TESTI, Testimonials,
  bookCues, endCues, mobileCues, notesCues, pricingCues, rulesCues, testiCues,
} from "./scenes/Sections";
import type { Cue } from "./scenes/types";

loadFonts();

type SceneDef = { id: string; dur: number; cues: Cue[]; C: React.FC; transition: Transition };

/** the script, in order (durations in frames at 30 fps) */
export const SCENES: SceneDef[] = [
  { id: "01-hook", dur: HOOK, cues: hookCues, C: Hook, transition: "slide" },
  { id: "02-hero", dur: HERO, cues: heroCues, C: Hero, transition: "turn" },
  { id: "03-brands", dur: BRANDS, cues: brandsCues, C: Brands, transition: "slide" },
  { id: "04-work", dur: WORK, cues: workCues, C: Work, transition: "turn" },
  { id: "05-case-study", dur: CASE, cues: caseCues, C: CaseStudy, transition: "slide" },
  { id: "06-work-page", dur: WORKPAGE, cues: workPageCues, C: WorkPage, transition: "slide" },
  { id: "07-margin-notes", dur: NOTES, cues: notesCues, C: Notes, transition: "turn" },
  { id: "08-pricing", dur: PRICING, cues: pricingCues, C: Pricing, transition: "slide" },
  { id: "09-book-a-call", dur: BOOK, cues: bookCues, C: Book, transition: "turn" },
  { id: "10-testimonials", dur: TESTI, cues: testiCues, C: Testimonials, transition: "slide" },
  { id: "11-house-rules", dur: RULES, cues: rulesCues, C: Rules, transition: "turn" },
  { id: "12-mobile", dur: MOBILE, cues: mobileCues, C: Mobile, transition: "slide" },
  { id: "13-end-card", dur: END, cues: endCues, C: End, transition: "turn" },
];
export const SCENE_STARTS = starts(SCENES.map((s) => ({ id: s.id, dur: s.dur, render: () => null })));
export const TOTAL = SCENES.reduce((n, s) => n + s.dur, 0);

/** every sound effect on the absolute timeline */
export const CUES: Cue[] = SCENES.flatMap((s, i) => [
  ...(i > 0 ? [{ f: SCENE_STARTS[i] - T, sfx: s.transition === "turn" ? ("rustle" as const) : ("whoosh" as const), vol: s.transition === "turn" ? 0.55 : 0.35 }] : []),
  ...s.cues.map((c) => ({ ...c, f: c.f + SCENE_STARTS[i] })),
]).filter((c) => c.f >= 0 && c.f < TOTAL);

/** music sits lower wherever sound effects cluster (and under a voiceover, if there is one) */
function musicVolume(frame: number) {
  const fadeIn = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [TOTAL - END, TOTAL - 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  let busy = 0;
  for (const c of CUES) {
    const d = frame - c.f;
    if (d > -8 && d < 20) busy += (c.vol ?? 1) * (1 - Math.abs(d - 4) / 18);
  }
  const duck = 1 - Math.min(0.45, busy * 0.3);
  return 0.6 * fadeIn * fadeOut * duck * (ASSETS.voiceover ? 0.4 : 1);
}

export function Tour({ format }: { format: Format }) {
  const parts: Part[] = SCENES.map((s) => ({ id: s.id, dur: s.dur, transition: s.transition, render: () => <s.C /> }));
  return (
    <FormatCtx.Provider value={format}>
      <AbsoluteFill style={{ backgroundColor: "#F9F8F4" }}>
        <Stack parts={parts} seed={7} />
      </AbsoluteFill>
      {CUES.map((c, i) => (
        <Sequence key={i} from={c.f} durationInFrames={30} name={`sfx ${c.sfx}`} layout="none">
          <Audio src={staticFile(`audio/sfx/${c.sfx}.wav`)} volume={c.vol ?? 1} />
        </Sequence>
      ))}
      {ASSETS.music && <Audio src={staticFile("audio/music.mp3")} volume={musicVolume} loop />}
      {ASSETS.voiceover && <Audio src={staticFile("audio/voiceover.mp3")} volume={1} />}
    </FormatCtx.Provider>
  );
}
