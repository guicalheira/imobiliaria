import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eef2ff",
          100: "#e0e7ff",
          500: "#1e2a78",
          600: "#1a2468",
          700: "#161e58",
          900: "#0a1042",
        },
        accent: {
          400: "#f5b800",
          500: "#e0a800",
        },
      },
    },
  },
  plugins: [],
};

export default config;
