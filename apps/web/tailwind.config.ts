import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        editorial: ['"Hahmlet"', "Georgia", "serif"],
        body: [
          '"IBM Plex Sans KR"',
          '"Malgun Gothic"',
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
