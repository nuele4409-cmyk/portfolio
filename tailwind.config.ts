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
          DEFAULT: "#FAF9F6", // page canvas
          card: "#FFFDF9", // elevated ivory index card
          tint: "#F4F2EA", // hover row tint
          deep: "#EFEDE5", // inset mats
        },
        ink: {
          DEFAULT: "#141413", // primary ink
          graphite: "#575652", // body copy
          pencil: "#8E8D86", // metadata / captions (decorative only)
          muted: "#6B6A64", // accessible small-label gray (AA on paper)
        },
        rule: {
          DEFAULT: "#E5E4DF", // hairlines
          strong: "#D6D4CC",
        },
        accent: {
          DEFAULT: "#2563EB", // Blueprint Cobalt — signature accent ink
          soft: "#DBE6FD",
          ink: "#1D4ED8",
        },
        highlighter: "rgba(254, 240, 138, 0.7)", // #FEF08A @ 70%
        margin: "rgba(225, 77, 42, 0.28)", // pale-rose notebook margin line
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "ui-serif", "Georgia", "serif"],
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
        hand: ["var(--font-hand)", "cursive"],
      },
      fontSize: {
        "display-xl": ["clamp(2.6rem, 4.7vw, 4.4rem)", { lineHeight: "1.04", letterSpacing: "-0.035em" }],
        "display-lg": ["clamp(2.25rem, 4.6vw, 3.75rem)", { lineHeight: "1.08", letterSpacing: "-0.03em" }],
        "display-md": ["clamp(1.75rem, 3vw, 2.5rem)", { lineHeight: "1.1", letterSpacing: "-0.03em" }],
        label: ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.14em" }],
      },
      boxShadow: {
        paper:
          "0 1px 0 rgba(20,20,19,0.04), 0 1px 2px rgba(20,20,19,0.04), 0 8px 24px -12px rgba(20,20,19,0.10)",
        lift:
          "0 1px 0 rgba(20,20,19,0.04), 0 2px 4px rgba(20,20,19,0.04), 0 24px 48px -20px rgba(20,20,19,0.18)",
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
