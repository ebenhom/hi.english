import type { Config } from "tailwindcss";

// Bảng màu lấy từ ảnh: Cloud Blue, Powder Sky, Calm Ocean, Dusty Denim, Midnight Blue
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cloud: "#EDF4FA",
        powder: "#CFE3F1",
        ocean: "#8FB6D8",
        denim: "#5F86A6",
        midnight: "#243A5E",
        ok: "#2E8B57",
        bad: "#C0392B",
        warn: "#E0A100",
      },
      fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
