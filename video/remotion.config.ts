import { Config } from "@remotion/cli/config";
import { existsSync } from "node:fs";

// Use the Chromium headless shell already on this machine when there is one; otherwise Remotion downloads its own.
const shell = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (existsSync(shell)) Config.setBrowserExecutable(shell);

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("angle");
