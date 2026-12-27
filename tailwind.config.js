/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#edfdf3",
          100: "#d4f8e2",
          200: "#acefc9",
          300: "#76e0aa",
          400: "#3cc985",
          500: "#19ad69",
          600: "#0e8c54",
          700: "#0c7046",
          800: "#0d593a",
          900: "#0c4931",
          950: "#06291c",
        },
        ink: "#10251d",
        cream: "#f5f6f2",
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        display: ["Manrope", "sans-serif"],
      },
      boxShadow: {
        soft: "0 14px 40px -20px rgba(16, 37, 29, 0.18)",
        card: "0 2px 4px rgba(16, 37, 29, 0.02), 0 16px 40px -28px rgba(16, 37, 29, 0.25)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "modal-in": {
          "0%": { opacity: "0", transform: "translateY(16px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.45s ease-out both",
        "modal-in": "modal-in 0.2s ease-out both",
      },
    },
  },
  darkMode: "class",
  plugins: [],
};
