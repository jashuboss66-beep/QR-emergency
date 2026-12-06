import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#EEF4FA",
          100: "#D5E3F2",
          600: "#173F66",
          700: "#103254",
          800: "#0A2540",
          900: "#06182B",
        },
        emergency: {
          50: "#FEF2F2",
          100: "#FEE2E2",
          600: "#DC2626",
          700: "#B91C1C",
        },
        safe: {
          50: "#ECFDF5",
          100: "#D1FAE5",
          600: "#16A34A",
          700: "#15803D",
        },
      },
    },
  },
  plugins: [],
};

export default config;
