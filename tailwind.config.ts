import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", sm: "2rem", lg: "2.5rem" },
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        bg: "#080B16",
        surface: "#101729",
        card: "#151E32",
        elevated: "#1A2440",
        primary: {
          DEFAULT: "#7C5CFC",
          soft: "#9B82FF",
          deep: "#5B3FE0",
          foreground: "#F5F7FF",
        },
        accent: {
          DEFAULT: "#00D4FF",
          soft: "#6BE6FF",
          deep: "#00A3C4",
        },
        success: "#00D68F",
        warning: "#FFB547",
        danger: "#FF4D6D",
        ink: "#F5F7FF",
        muted: "#929CB5",
        line: "rgba(255,255,255,0.08)",
        "line-strong": "rgba(255,255,255,0.14)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", "var(--font-inter)", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      fontSize: {
        "display-xl": ["4.5rem", { lineHeight: "1.02", letterSpacing: "-0.035em" }],
        "display-lg": ["3.5rem", { lineHeight: "1.06", letterSpacing: "-0.03em" }],
        "display-md": ["2.5rem", { lineHeight: "1.12", letterSpacing: "-0.025em" }],
        "display-sm": ["1.875rem", { lineHeight: "1.2", letterSpacing: "-0.02em" }],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(4,7,16,0.4), 0 12px 32px -12px rgba(4,7,16,0.65)",
        card: "0 1px 0 rgba(255,255,255,0.04) inset, 0 18px 40px -24px rgba(0,0,0,0.9)",
        glow: "0 0 0 1px rgba(124,92,252,0.35), 0 18px 48px -16px rgba(124,92,252,0.45)",
        "glow-accent": "0 0 0 1px rgba(0,212,255,0.3), 0 18px 48px -18px rgba(0,212,255,0.4)",
        ring: "0 0 0 4px rgba(124,92,252,0.18)",
      },
      backgroundImage: {
        "gradient-brand": "linear-gradient(135deg, #7C5CFC 0%, #5B3FE0 45%, #00D4FF 100%)",
        "gradient-brand-soft": "linear-gradient(135deg, rgba(124,92,252,0.18), rgba(0,212,255,0.14))",
        "gradient-panel": "linear-gradient(180deg, rgba(21,30,50,0.9) 0%, rgba(16,23,41,0.9) 100%)",
        "grid-fade":
          "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(124,92,252,0.16), transparent 70%)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.85)", opacity: "0.6" },
          "70%": { transform: "scale(1.35)", opacity: "0" },
          "100%": { transform: "scale(1.35)", opacity: "0" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "scan-line": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(400%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fade-in 0.5s ease-out both",
        float: "float 7s ease-in-out infinite",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(0.4,0,0.6,1) infinite",
        shimmer: "shimmer 2.4s linear infinite",
        "scan-line": "scan-line 4.5s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
