/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef7ff",
          100: "#d9ecff",
          200: "#bcdfff",
          300: "#8ecbff",
          400: "#58aeff",
          500: "#2e8fff",
          600: "#1773f4",
          700: "#125ce0",
          800: "#154cb5",
          900: "#16438f",
          950: "#0d2a5c",
        },
        ink: {
          50: "#f6f7f9",
          100: "#eceef2",
          200: "#d5d9e0",
          300: "#b0b7c4",
          400: "#838ea2",
          500: "#636f86",
          600: "#4e596d",
          700: "#404959",
          800: "#383f4d",
          900: "#1e2330",
          950: "#0e131c",
        },
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,23,42,0.04), 0 2px 8px rgba(15,23,42,0.06)",
      },
    },
  },
  plugins: [],
};
