import type { Config } from "tailwindcss";

/**
 * Designer's Field Notebook — design tokens.
 * Change the accent in ONE place: `colors.accent` (and the matching
 * CSS variable `--accent` in src/app/globals.css).
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", md: "2rem", lg: "2.5rem" },
      screens: { "2xl": "1240px" },
    },
    extend: {
      colors: {
        paper: {
          DEFAULT: "#FFFBE6", // cream notebook paper
          card: "#FFFEF8", // warm white index card / polaroid
          tint: "#FFF3C4", // hover row tint (pale gold)
          deep: "#F3E7C1", // inset areas
          kraft: "#EFE2BC", // kraft-paper project sheets
        },
        ink: {
          DEFAULT: "#3B1A12", // deep brown-black ink (headlines)
          graphite: "#5A3F36", // body copy
          pencil: "#9A8478", // decorative only
          muted: "#7A5F55", // small labels (AA on cream)
        },
        rule: {
          DEFAULT: "#EADFB8", // ruled lines / hairlines
          strong: "#D9C99A",
        },
        accent: {
          DEFAULT: "#5C1616", // maroon — buttons, links, logo
          soft: "#F9E3A1", // pale gold
          ink: "#451010", // pressed maroon
        },
        crimson: "#A3172F", // red ink for small labels & annotations
        gold: {
          DEFAULT: "#F5C542", // gold text on maroon, underlines
          tape: "rgba(245, 200, 80, 0.72)", // washi tape
        },
        highlighter: "rgba(245, 197, 66, 0.55)",
        margin: "rgba(163, 23, 47, 0.30)", // red notebook margin line
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-serif", "Georgia", "serif"],
        serif: ["var(--font-display)", "ui-serif", "Georgia", "serif"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        // "mono" is used for index numbers & labels — rendered in the serif to keep it human
        mono: ["var(--font-display)", "ui-serif", "Georgia", "serif"],
        ui: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        hand: ["var(--font-hand)", "cursive"],
      },
      fontSize: {
        "display-xl": ["clamp(2.6rem, 5vw, 4.6rem)", { lineHeight: "1.06", letterSpacing: "-0.015em" }],
        "display-lg": ["clamp(2.25rem, 4.4vw, 3.6rem)", { lineHeight: "1.08", letterSpacing: "-0.015em" }],
        "display-md": ["clamp(1.75rem, 3vw, 2.5rem)", { lineHeight: "1.12", letterSpacing: "-0.01em" }],
        label: ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.12em" }],
      },
      boxShadow: {
        paper:
          "0 1px 0 rgba(59,26,18,0.05), 0 1px 2px rgba(59,26,18,0.05), 0 10px 26px -14px rgba(59,26,18,0.18)",
        lift:
          "0 1px 0 rgba(59,26,18,0.05), 0 2px 4px rgba(59,26,18,0.05), 0 26px 50px -22px rgba(59,26,18,0.28)",
        stack:
          "0 1px 2px rgba(20,20,19,0.05), 6px 6px 0 -1px #FFFDF9, 6px 6px 0 0 #E5E4DF, 12px 12px 0 -1px #FFFDF9, 12px 12px 0 0 #E5E4DF",
        press: "inset 0 -2px 0 rgba(0,0,0,0.25)",
      },
      backgroundImage: {
        "dot-grid": "radial-gradient(rgba(24,24,27,0.09) 1px, transparent 1.2px)",
        "graph-grid":
          "linear-gradient(rgba(24,24,27,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(24,24,27,0.045) 1px, transparent 1px)",
        ruled: "repeating-linear-gradient(to bottom, transparent 0, transparent 47px, #E5E4DF 47px, #E5E4DF 48px)",
      },
      backgroundSize: {
        grid: "24px 24px",
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-100%)" },
        },
        pulseDot: {
          "0%": { transform: "scale(1)", opacity: "0.6" },
          "80%, 100%": { transform: "scale(2.6)", opacity: "0" },
        },
      },
      animation: {
        marquee: "marquee 38s linear infinite",
        "pulse-dot": "pulseDot 1.8s cubic-bezier(0.22,1,0.36,1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
