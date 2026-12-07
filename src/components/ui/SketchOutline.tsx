import { cn } from "@/lib/utils";

/** FNV-1a: a stable number from any string, so a button draws the same outline on every render. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32: tiny seeded random generator, 0..1 */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/**
 * One wobbly pencil stroke along an edge. Each edge is its own SVG stretched only along its length
 * (the wobble is across it), so the outline keeps the same pencil weight on any button size.
 */
function Edge({ side, seed }: { side: "top" | "bottom" | "left" | "right"; seed: string }) {
  // its own generator, made here, so a second render (React strict mode) draws the same line
  const rand = rng(hash(`${seed}:${side}`));
  const across = () => r1(4 + (rand() - 0.5) * 2.6); // stays within the 8px band
  const [a, b, c, d] = [across(), across(), across(), across()];
  const horizontal = side === "top" || side === "bottom";
  // a second, lighter pass on some edges: the pencil went over it twice
  const twice = rand() > 0.45;
  const [e, f] = [across(), across()];
  const width = r1(1.2 + rand() * 0.7);
  const path = horizontal ? `M0 ${a} C 30 ${b}, 70 ${c}, 100 ${d}` : `M${a} 0 C ${b} 30, ${c} 70, ${d} 100`;
  const path2 = horizontal ? `M${r1(rand() * 8)} ${e} C 40 ${f}, 60 ${b}, ${r1(92 + rand() * 8)} ${c}` : `M${e} ${r1(rand() * 8)} C ${f} 40, ${b} 60, ${c} ${r1(92 + rand() * 8)}`;
  return (
    <svg
      viewBox={horizontal ? "0 0 100 8" : "0 0 8 100"}
      preserveAspectRatio="none"
      fill="none"
      className={cn(
        "absolute overflow-visible",
        // an <svg> doesn't stretch between left/right (or top/bottom) on its own: size it explicitly
        side === "top" && "-left-px top-0 h-2 w-[calc(100%+2px)]",
        side === "bottom" && "-left-px bottom-0 h-2 w-[calc(100%+2px)]",
        side === "left" && "-top-px left-0 h-[calc(100%+2px)] w-2",
        side === "right" && "-top-px right-0 h-[calc(100%+2px)] w-2",
      )}
    >
      <path d={path} stroke="currentColor" strokeWidth={width} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {twice && <path d={path2} stroke="currentColor" strokeOpacity={0.55} strokeWidth={0.9} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}

/**
 * Hand-drawn pencil rectangle sitting just outside a button (about 5px out), a touch crooked.
 * Put it inside a `relative group` element; it fills that element and scales with it.
 * `seed` keeps the wobble the same every render. On hover it nudges 1.5px (not with reduced motion).
 */
export function SketchOutline({ seed, tone = "ink", className }: { seed: string; tone?: "ink" | "light"; className?: string }) {
  const rand = rng(hash(seed));
  const tilt = r1((rand() - 0.5) * 2); // -1..1deg
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none absolute -inset-[9px]", tone === "light" ? "text-[#F1F4FA] opacity-50" : "text-ink opacity-40", className)}
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      <span className="absolute inset-0 transition-transform duration-300 ease-editorial group-hover:-translate-y-[1.5px] group-hover:translate-x-[1.5px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0">
        <Edge side="top" seed={seed} />
        <Edge side="right" seed={seed} />
        <Edge side="bottom" seed={seed} />
        <Edge side="left" seed={seed} />
      </span>
    </span>
  );
}
