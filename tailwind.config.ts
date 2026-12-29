import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        heading: ["var(--font-heading)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        poster: ["var(--font-heading)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        bangla: ["var(--font-bangla)", "system-ui", "sans-serif"],
      },
      colors: {
        aefc: {
          navy: "#0f1b3d",
          green: "#064e3b",
          yellow: "#eab308",
          sky: "#0284c7",
          red: "#dc2626",
          purple: "#7c3aed",
          pink: "#db2777",
          brown: "#78350f",
        },
      },
      animation: {
        marquee: "marquee 26s linear infinite",
        "shimmer-slide": "shimmer-slide 3s linear infinite",
        float: "float 4s ease-in-out infinite",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "shimmer-slide": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
