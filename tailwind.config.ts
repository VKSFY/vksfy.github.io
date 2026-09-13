import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#14161c",
        "bg-raised": "#191c23",
        text: {
          DEFAULT: "#e8e6e1",
          muted: "#8b92a0",
          dim: "#565d6b",
        },
        accent: {
          DEFAULT: "#5b8dbe",
          hover: "#6f9cca",
          dim: "rgba(91, 141, 190, 0.35)",
          faint: "rgba(91, 141, 190, 0.12)",
        },
        line: "rgba(232, 230, 225, 0.08)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", "Space Grotesk", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "JetBrains Mono", "ui-monospace", "monospace"],
      },
      keyframes: {
        "dash-flow": {
          to: { strokeDashoffset: "-24" },
        },
      },
      animation: {
        "dash-flow": "dash-flow 3.5s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
