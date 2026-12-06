/** Writes src/assets.json: which optional audio files exist (music.mp3, voiceover.mp3), so the
 *  composition knows what to play. Run automatically by preview / render / stills. */
import { existsSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const has = (f) => existsSync(join(root, "public", f));
const assets = { music: has("audio/music.mp3"), voiceover: has("audio/voiceover.mp3") };
writeFileSync(join(root, "src", "assets.json"), JSON.stringify(assets, null, 2) + "\n");
console.log("· assets:", JSON.stringify(assets));
