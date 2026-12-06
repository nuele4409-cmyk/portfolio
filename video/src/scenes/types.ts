export type Sfx = "whoosh" | "click" | "rustle" | "pencil" | "pencil-tick" | "thud" | "tick";
/** a sound effect at a scene-local frame */
export type Cue = { f: number; sfx: Sfx; vol?: number };
