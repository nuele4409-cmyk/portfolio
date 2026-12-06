import { bundle } from "@remotion/bundler";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { ROOT } from "./timeline.mjs";

export const BROWSER = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";

export async function makeBundle() {
  execFileSync("node", [join(ROOT, "scripts", "scan-assets.mjs")], { stdio: "inherit" });
  return bundle({ entryPoint: join(ROOT, "src", "index.ts"), publicDir: join(ROOT, "public"), onProgress: () => {} });
}
