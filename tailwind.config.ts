import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        "bg-deep": "var(--bg-deep)",
        surface: "var(--surface)",
        border: "var(--border)",
        accent: "var(--accent)",
        "accent-text": "var(--accent-text)",
        text: "var(--text)",
        secondary: "var(--text-secondary)",
        muted: "var(--text-muted)",
        correct: "var(--correct)",
        wrong: "var(--wrong)",
        "progress-empty": "var(--progress-empty)",
        "accent-label": "var(--accent-label)",
        "rank-silver": "var(--rank-silver)",
        "rank-bronze": "var(--rank-bronze)",
      },
    },
  },
  plugins: [],
};

export default config;
