/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Sora", "Inter", "sans-serif"],
      },
      colors: {
        ink: {
          950: "#07080f",
          900: "#0b0d18",
          850: "#101322",
          800: "#151a2d",
          700: "#1d2340",
          600: "#2a3157",
        },
        brand: {
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
        },
        mint: "#34d399",
        amber: "#fbbf24",
        rose: "#fb7185",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(129,140,248,0.18), 0 18px 50px -18px rgba(99,102,241,0.55)",
      },
      keyframes: {
        floaty: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        fadeUp: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        floaty: "floaty 7s ease-in-out infinite",
        fadeUp: "fadeUp 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};
