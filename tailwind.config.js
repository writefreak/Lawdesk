/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Cormorant Garamond'", "serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        ink: "#0f0f0f",
        parchment: "#f5f0e8",
        "parchment-dark": "#ece4d0",
        gold: "#b8973a",
        "gold-light": "#d4af5a",
        slate: "#2c3e50",
        "slate-mid": "#4a5568",
        "slate-light": "#718096",
        cream: "#faf7f2",
      },
      boxShadow: {
        "law": "0 1px 3px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.06)",
        "law-hover": "0 4px 12px rgba(0,0,0,0.12), 0 8px 32px rgba(0,0,0,0.08)",
      },
    },
  },
  plugins: [],
};
