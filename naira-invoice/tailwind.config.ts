import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        naira: {
          green: "#008751",
          light: "#00A651",
        },
      },
    },
  },
  plugins: [],
};

export default config;
