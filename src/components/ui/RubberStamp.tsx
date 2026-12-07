import { cn } from "@/lib/utils";

/**
 * Red rubber stamp, cut from the same stock as the "Admit one" ticket and ringed like the Nexus Core
 * seal: ticket-paper disc, double crimson ring, dashed inner ring, worn ink. The paper disc keeps the
 * red readable where it crosses dark cloth or a screenshot.
 *
 * Size and position come from `className` (it fills that box). Up to three words, one per line;
 * longer words set a little smaller so they stay inside the inner ring.
 */
export function RubberStamp({ text, className, style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const lines = text.toUpperCase().split(/\s+/).slice(0, 3);
  const longest = Math.max(...lines.map((l) => l.length));
  const fontSize = Math.min(15.5, 84 / (longest * 0.74));
  const spacing = (fontSize / 15.5) * 1.6;
  const lead = fontSize * 0.97;
  const y0 = 60 - ((lines.length - 1) * lead) / 2;
  return (
    <span className={cn("block", className)} style={style}>
      <span className="sr-only">{text}</span>
      <svg aria-hidden viewBox="0 0 120 120" className="size-full drop-shadow-[0_4px_6px_rgba(0,0,0,0.22)]">
        <defs>
          {/* worn ink: speckles of noise knocked out of the red, not the paper */}
          <filter id="stamp-wear" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="11" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -4.2 3.4" result="wear" />
            <feComposite in="SourceGraphic" in2="wear" operator="in" />
          </filter>
        </defs>
        <circle cx="60" cy="60" r="57" className="fill-[#F6F8FC]" />
        <g filter="url(#stamp-wear)" fill="none" className="stroke-crimson">
          <circle cx="60" cy="60" r="53" strokeWidth="3" />
          <circle cx="60" cy="60" r="47.5" strokeWidth="1.2" />
          <circle cx="60" cy="60" r="41" strokeWidth="1" strokeDasharray="3 4" strokeOpacity="0.7" />
          <text
            x="60"
            textAnchor="middle"
            className="fill-crimson"
            stroke="none"
            fontSize={fontSize}
            fontWeight="700"
            letterSpacing={spacing}
            style={{ fontFamily: "var(--font-display)" }}
          >
            {lines.map((l, i) => (
              <tspan key={l + i} x="60" y={y0 + i * lead + fontSize / 3}>
                {l}
              </tspan>
            ))}
          </text>
        </g>
      </svg>
    </span>
  );
}
