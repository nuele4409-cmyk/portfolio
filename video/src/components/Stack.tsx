import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { SceneOffset, tween, wob } from "./common";
import { SNAP } from "../theme";
import TL from "../timeline.json";

export type Transition = "slide" | "turn";
export const T = TL.transition; // every transition is 0.4s

export type Part = { id: string; dur: number; transition?: Transition; render: () => React.ReactNode };

/** a torn left edge for a sheet of paper, as a CSS polygon */
function tornLeft(seed: number) {
  const pts: string[] = [];
  const n = 36;
  for (let i = 0; i <= n; i++) {
    const y = (i / n) * 100;
    const x = 4 + wob(seed * 31 + i) * 10; // px into the sheet
    pts.push(`${x}px ${y}%`);
  }
  return `polygon(${pts.join(", ")}, 100% 100%, 100% 0%)`;
}

/** Wraps an incoming part: during its first T frames it slides (or turns) in over the one below. */
function Incoming({ type, seed, children }: { type: Transition; seed: number; children: React.ReactNode }) {
  const f = useCurrentFrame(); // 0..T is the transition
  if (f >= T) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = interpolate(f, [0, T], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: SNAP });
  if (type === "turn") {
    // a page turning down onto the stack from the left edge
    const ang = (1 - p) * -96;
    return (
      <AbsoluteFill style={{ perspective: 2600, perspectiveOrigin: "0% 50%" }}>
        <AbsoluteFill style={{ transform: `rotateY(${ang}deg)`, transformOrigin: "0% 50%", boxShadow: `-40px 0 60px rgba(27,35,51,${0.3 * (1 - p)})` }}>
          {children}
          <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(27,35,51,${0.28 * (1 - p)}), rgba(27,35,51,0) 70%)` }} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  // a fresh sheet slides in from the right; its leading edge is torn
  return (
    <AbsoluteFill style={{ transform: `translateX(${(1 - p) * 102}%) rotate(${(1 - p) * 1.2}deg)`, filter: `drop-shadow(-24px 0 26px rgba(27,35,51,${0.35 * (1 - p) + 0.05}))` }}>
      <AbsoluteFill style={{ clipPath: tornLeft(seed) }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
}

export function starts(parts: Part[]) {
  let at = 0;
  return parts.map((p) => {
    const s = at;
    at += p.dur;
    return s;
  });
}

/**
 * Parts in sequence; each one after the first starts T frames before its slot and slides in over the
 * previous one. A part's own clock (useT) reads 0 at its slot start, negative while it slides in.
 */
export function Stack({ parts, seed = 1, lead = 0 }: { parts: Part[]; seed?: number; lead?: number }) {
  // `lead`: frames this Stack starts before its own frame 0 (a Stack nested in a scene that is itself sliding in)
  const s = starts(parts);
  return (
    <>
      {parts.map((p, i) => {
        const from = i === 0 ? 0 : lead + s[i] - T;
        const off = i === 0 ? lead : T;
        return (
          <Sequence key={p.id} from={from} durationInFrames={p.dur + off} name={p.id}>
            <SceneOffset.Provider value={off}>
              {i === 0 ? <AbsoluteFill>{p.render()}</AbsoluteFill> : <Incoming type={p.transition ?? "slide"} seed={seed + i}>{p.render()}</Incoming>}
            </SceneOffset.Provider>
          </Sequence>
        );
      })}
    </>
  );
}

/** for parts nested inside a scene: their clock continues the scene's clock */
export const usePartTween = tween;
