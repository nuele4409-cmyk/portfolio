import React from "react";
import { Composition } from "remotion";
import { Tour, TOTAL } from "./Tour";
import { FPS } from "./theme";

export function Root() {
  return (
    <>
      <Composition id="Tour16x9" component={Tour} defaultProps={{ format: "16x9" as const }} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
      <Composition id="Tour9x16" component={Tour} defaultProps={{ format: "9x16" as const }} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    </>
  );
}
