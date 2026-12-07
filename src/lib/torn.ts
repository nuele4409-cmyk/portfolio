/**
 * Deterministic torn-paper edge as a CSS clip-path polygon (top and bottom edges), the same on every
 * render. Used by the Margin notes board and the post studio.
 */
export function tornEdge(points = 72, depth = 13, seed = 11) {
  let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= points; i++) {
    const x = ((i / points) * 100).toFixed(2);
    const spike = rnd() > 0.86 ? 1.6 : 1;
    top.push(`${x}% ${(rnd() * depth * spike).toFixed(1)}px`);
  }
  for (let i = points; i >= 0; i--) {
    const x = ((i / points) * 100).toFixed(2);
    const spike = rnd() > 0.86 ? 1.6 : 1;
    bottom.push(`${x}% calc(100% - ${(rnd() * depth * spike).toFixed(1)}px)`);
  }
  return `polygon(${[...top, ...bottom].join(", ")})`;
}
