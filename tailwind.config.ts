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
        amazon: {
          navy: "#131921",
          "navy-light": "#232F3E",
          orange: "#FF9900",
          "orange-hover": "#F3A847",
          yellow: "#FFD814",
          "yellow-hover": "#F7CA00",
          amber: "#FFA41C",
          "amber-hover": "#FA8900",
          teal: "#007185",
          "teal-hover": "#C7511F",
          bg: "#EAEDED",
          deal: "#CC0C39",
        },
      },
    },
  },
  plugins: [],
};

export default config;
