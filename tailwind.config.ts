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
          DEFAULT: "#F9F8F4", // off-white exercise-book paper
          card: "#FFFEFC", // white index card / polaroid
          tint: "#FFF4C2", // hover row tint (pale highlighter)
          deep: "#EEF0F4", // inset areas
          kraft: "#E7EBF2", // cool card-stock project sheets
        },
        ink: {
          DEFAULT: "#1B2333", // blue-black ink (headlines)
          graphite: "#3A4356", // body copy
          pencil: "#8C93A1", // decorative only
          muted: "#5B6475", // small labels (AA on paper)
        },
        rule: {
          DEFAULT: "#DCE4F0", // pale-blue ruled lines / hairlines
          strong: "#C3CFE2",
        },
        accent: {
          DEFAULT: "#1F3A8A", // fountain-pen blue — buttons, links, logo
          soft: "#DCE5F7", // pale blue wash
          ink: "#14275E", // pressed blue
        },
        crimson: "#B8322A", // red margin pen for small labels & annotations
        gold: {
          DEFAULT: "#FFD233", // highlighter yellow: scribbles, underlines, text on dark
          tape: "rgba(255, 214, 64, 0.72)", // washi tape
        },
        highlighter: "rgba(255, 210, 51, 0.55)",
        margin: "rgba(184, 50, 42, 0.30)", // red notebook margin line
      },
      fontFamily: {
        display: ["var(--font-display)", "Glyph", "ui-serif", "Georgia", "serif"],
        serif: ["var(--font-display)", "Glyph", "ui-serif", "Georgia", "serif"],
        sans: ["var(--font-body)", "Glyph", "ui-sans-serif", "system-ui", "sans-serif"],
        // "mono" is used for index numbers & labels — rendered in the serif to keep it human
        mono: ["var(--font-display)", "Glyph", "ui-serif", "Georgia", "serif"],
        ui: ["ui-sans-serif", "system-ui", "Glyph", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        hand: ["var(--font-hand)", "Glyph", "cursive"],
      },
      fontSize: {
        "display-xl": ["clamp(2.6rem, 5vw, 4.6rem)", { lineHeight: "1.06", letterSpacing: "-0.015em" }],
        "display-lg": ["clamp(2.25rem, 4.4vw, 3.6rem)", { lineHeight: "1.08", letterSpacing: "-0.015em" }],
        "display-md": ["clamp(1.75rem, 3vw, 2.5rem)", { lineHeight: "1.12", letterSpacing: "-0.01em" }],
        label: ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.12em" }],
      },
      boxShadow: {
        paper:
          "0 1px 0 rgba(27,35,51,0.05), 0 1px 2px rgba(27,35,51,0.05), 0 10px 26px -14px rgba(27,35,51,0.18)",
        lift:
          "0 1px 0 rgba(27,35,51,0.05), 0 2px 4px rgba(27,35,51,0.05), 0 26px 50px -22px rgba(27,35,51,0.28)",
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
