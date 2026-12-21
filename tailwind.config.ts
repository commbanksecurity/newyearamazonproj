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
        ozzy: {
          primary: "#0F5132",       // Deep Australian Eucalyptus Green
          "primary-hover": "#0B3D26",
          "primary-soft": "#ECFDF5",
          accent: "#D97706",        // Warm Outback Amber/Ochre
          "accent-hover": "#B45309",
          deal: "#BE123C",          // Refined Rose-Crimson for deals
          canvas: "#F7F8FA",        // Airy light canvas
          surface: "#FFFFFF",       // Crisp pure white
          ink: "#0F172A",           // Deep slate ink
          muted: "#64748B",         // Muted slate
        },
      },
    },
  },
  plugins: [],
};

export default config;
